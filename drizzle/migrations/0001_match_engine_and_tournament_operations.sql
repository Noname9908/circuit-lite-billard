ALTER TABLE public.players ADD COLUMN best_win_streak integer NOT NULL DEFAULT 0, ADD COLUMN season_tournaments_won integer NOT NULL DEFAULT 0;
ALTER TABLE public.matches ADD COLUMN player1_target integer, ADD COLUMN player2_target integer, ADD COLUMN bracket_match_id integer, ADD COLUMN completed_at timestamptz;
ALTER TABLE public.tournaments ADD COLUMN bracket_state jsonb, ADD COLUMN bracket_version integer NOT NULL DEFAULT 0;
CREATE UNIQUE INDEX matches_bracket_unique ON public.matches(tournament_id,bracket_match_id) WHERE bracket_match_id IS NOT NULL;
CREATE TABLE public.score_events(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),match_id uuid NOT NULL REFERENCES public.matches(id),score1 integer NOT NULL,score2 integer NOT NULL,created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.score_events TO authenticated; GRANT ALL ON public.score_events TO service_role;
ALTER TABLE public.score_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin score history" ON public.score_events FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin'));
CREATE TABLE public.scoring_access(token uuid PRIMARY KEY DEFAULT gen_random_uuid(),match_id uuid NOT NULL REFERENCES public.matches(id),expires_at timestamptz NOT NULL DEFAULT now()+interval '4 hours');
GRANT ALL ON public.scoring_access TO service_role;
ALTER TABLE public.scoring_access ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.match_results(match_id uuid PRIMARY KEY REFERENCES public.matches(id),before1 jsonb NOT NULL,before2 jsonb NOT NULL,after1 jsonb,after2 jsonb,bracket_before jsonb,applied_at timestamptz NOT NULL DEFAULT now(),reversed boolean NOT NULL DEFAULT false);
GRANT SELECT ON public.match_results TO authenticated; GRANT ALL ON public.match_results TO service_role;
ALTER TABLE public.match_results ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin result audit" ON public.match_results FOR SELECT TO authenticated USING(public.has_role(auth.uid(),'admin'));
CREATE OR REPLACE FUNCTION public.grade_index(g text) RETURNS integer LANGUAGE sql IMMUTABLE SET search_path=public AS $$ SELECT coalesce(array_position(ARRAY['C','B','A','S','SS','Semi-Pro','Pro'],g),1) $$;
CREATE OR REPLACE FUNCTION public.promoted_grade(r integer,n integer) RETURNS text LANGUAGE sql IMMUTABLE SET search_path=public AS $$ SELECT CASE WHEN r>=1900 AND n>=200 THEN 'Pro' WHEN r>=1600 AND n>=200 THEN 'Semi-Pro' WHEN r>=1350 AND n>=100 THEN 'SS' WHEN r>=1150 AND n>=100 THEN 'S' WHEN r>=950 THEN 'A' WHEN r>=800 THEN 'B' ELSE 'C' END $$;
CREATE OR REPLACE FUNCTION public.mmr_k(r integer) RETURNS numeric LANGUAGE sql IMMUTABLE AS $$ SELECT CASE WHEN r<950 THEN 10 WHEN r<1350 THEN 8 ELSE 6 END $$;
CREATE OR REPLACE FUNCTION public.mmr_multiplier(n integer) RETURNS numeric LANGUAGE sql IMMUTABLE AS $$ SELECT CASE WHEN n<=50 THEN 4 WHEN n<=100 THEN 3 WHEN n<=150 THEN 2 WHEN n<300 THEN 1.5 ELSE 1 END $$;
CREATE OR REPLACE FUNCTION public.award_badges(p_id uuid,extra text[] DEFAULT '{}') RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE p public.players; ids jsonb;
BEGIN
SELECT * INTO p FROM public.players WHERE id=p_id FOR UPDATE;
SELECT coalesce(jsonb_agg(DISTINCT badge),'[]'::jsonb) INTO ids FROM (
 SELECT value AS badge FROM jsonb_array_elements_text(p.badges)
 UNION ALL SELECT unnest(extra)
 UNION ALL SELECT name FROM (VALUES
 ('premiere-casse',p.matches_won+p.matches_lost>=1),('recrue',p.games_played>=50),('habitue',p.games_played>=150),('calibre',p.games_played>=300),('veteran',p.games_played>=1000),('pilier-saison',p.tournaments_played_season>=5),
 ('en-feu',p.best_win_streak>=3),('inarretable',p.best_win_streak>=5),('domination',p.best_win_streak>=10),('blanchissage',p.shutouts_count>=1),('grand-nettoyage',p.shutouts_count>=5),
 ('club-1000-mmr',p.rating>=1000),('elite-regionale',public.grade_index(p.highest_class)>=4),('legende',public.grade_index(p.highest_class)>=6),
 ('premier-sacre',p.tournaments_won>=1),('double-couronne',p.season_tournaments_won>=2),('dans-argent',p.podiums_count>=3),('ticket-or',p.tournaments_played_season>=4)
 ) b(name,ok) WHERE ok
) all_ids;
UPDATE public.players SET badges=ids WHERE id=p_id;
END $$;
REVOKE EXECUTE ON FUNCTION public.award_badges(uuid,text[]) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.award_badges(uuid,text[]) TO service_role;
CREATE OR REPLACE FUNCTION public.apply_match_result() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE a public.players; b public.players; prob numeric; d1 integer; d2 integer; win1 boolean; g1 text; g2 text; extras text[]; s1 integer; s2 integer; target1 integer; target2 integer;
BEGIN
IF NEW.status<>'Terminé' OR OLD.status='Terminé' THEN RETURN NEW; END IF;
IF EXISTS(SELECT 1 FROM public.match_results WHERE match_id=NEW.id AND NOT reversed) THEN RAISE EXCEPTION 'Ce match a déjà été comptabilisé'; END IF;
target1:=coalesce(NEW.player1_target,NEW.race_target); target2:=coalesce(NEW.player2_target,NEW.race_target);
IF NEW.player1_score<0 OR NEW.player2_score<0 OR NEW.player1_score>target1 OR NEW.player2_score>target2 OR (NEW.player1_score=target1)=(NEW.player2_score=target2) THEN RAISE EXCEPTION 'Score final invalide'; END IF;
PERFORM id FROM public.players WHERE id IN(NEW.player1_id,NEW.player2_id) ORDER BY id FOR UPDATE;
SELECT * INTO a FROM public.players WHERE id=NEW.player1_id; SELECT * INTO b FROM public.players WHERE id=NEW.player2_id;
INSERT INTO public.match_results(match_id,before1,before2,bracket_before) VALUES(NEW.id,to_jsonb(a),to_jsonb(b),(SELECT bracket_state FROM public.tournaments WHERE id=NEW.tournament_id)) ON CONFLICT(match_id) DO UPDATE SET before1=excluded.before1,before2=excluded.before2,bracket_before=excluded.bracket_before,reversed=false,applied_at=now();
prob:=1/(1+power(10::numeric,(b.rating-a.rating)::numeric/300));
d1:=round(public.mmr_multiplier(a.games_played)*public.mmr_k(a.rating)*(NEW.player1_score*(1-prob)-NEW.player2_score*prob));
d2:=round(public.mmr_multiplier(b.games_played)*public.mmr_k(b.rating)*(NEW.player2_score*prob-NEW.player1_score*(1-prob)));
win1:=NEW.player1_score=target1;
IF win1 THEN d2:=d2-1; ELSE d1:=d1-1; END IF;
-- Stored deltas are exact and symmetric neither in placement nor at differing K.
NEW.player1_rating_change:=d1; NEW.player2_rating_change:=d2; NEW.completed_at:=now();
g1:=public.promoted_grade(a.rating+d1,a.games_played+NEW.player1_score+NEW.player2_score); g2:=public.promoted_grade(b.rating+d2,b.games_played+NEW.player1_score+NEW.player2_score);
IF public.grade_index(g1)<public.grade_index(a.highest_class) THEN g1:=a.highest_class; END IF;
IF public.grade_index(g2)<public.grade_index(b.highest_class) THEN g2:=b.highest_class; END IF;
UPDATE public.players SET rating=rating+d1,games_played=games_played+NEW.player1_score+NEW.player2_score,matches_won=matches_won+win1::integer,matches_lost=matches_lost+(NOT win1)::integer,games_won=games_won+NEW.player1_score,games_lost=games_lost+NEW.player2_score,win_streak=CASE WHEN win1 THEN win_streak+1 ELSE 0 END,best_win_streak=greatest(best_win_streak,CASE WHEN win1 THEN win_streak+1 ELSE 0 END),shutouts_count=shutouts_count+(win1 AND NEW.player2_score=0)::integer,grade=g1,highest_class=g1 WHERE id=a.id;
UPDATE public.players SET rating=rating+d2,games_played=games_played+NEW.player1_score+NEW.player2_score,matches_won=matches_won+(NOT win1)::integer,matches_lost=matches_lost+win1::integer,games_won=games_won+NEW.player2_score,games_lost=games_lost+NEW.player1_score,win_streak=CASE WHEN NOT win1 THEN win_streak+1 ELSE 0 END,best_win_streak=greatest(best_win_streak,CASE WHEN NOT win1 THEN win_streak+1 ELSE 0 END),shutouts_count=shutouts_count+(NOT win1 AND NEW.player1_score=0)::integer,grade=g2,highest_class=g2 WHERE id=b.id;
FOR s1 IN 1..2 LOOP
extras:='{}';
IF (s1=1 AND win1) OR (s1=2 AND NOT win1) THEN
 IF NEW.is_final THEN extras:=array_append(extras,'requin-finale'); IF abs(NEW.player1_score-NEW.player2_score)=1 THEN extras:=array_append(extras,'nerfs-acier'); END IF; END IF;
 IF (s1=1 AND public.grade_index(NEW.player2_class_at_match)-public.grade_index(NEW.player1_class_at_match)>=1) OR (s1=2 AND public.grade_index(NEW.player1_class_at_match)-public.grade_index(NEW.player2_class_at_match)>=1) THEN extras:=array_append(extras,'tueur-geants'); END IF;
 IF (s1=1 AND public.grade_index(NEW.player2_class_at_match)-public.grade_index(NEW.player1_class_at_match)>=2) OR (s1=2 AND public.grade_index(NEW.player1_class_at_match)-public.grade_index(NEW.player2_class_at_match)>=2) THEN extras:=array_append(extras,'chasseur-dragons'); END IF;
 IF EXISTS(SELECT 1 FROM public.score_events WHERE match_id=NEW.id AND CASE WHEN s1=1 THEN score2-score1>=3 ELSE score1-score2>=3 END) THEN extras:=array_append(extras,'remontada'); END IF;
END IF;
IF (s1=1 AND public.grade_index(g1)>public.grade_index(a.highest_class)) OR (s1=2 AND public.grade_index(g2)>public.grade_index(b.highest_class)) THEN extras:=array_append(extras,'ascension'); END IF;
PERFORM public.award_badges(CASE WHEN s1=1 THEN a.id ELSE b.id END,extras);
END LOOP;
UPDATE public.match_results SET after1=(SELECT to_jsonb(p) FROM public.players p WHERE id=a.id),after2=(SELECT to_jsonb(p) FROM public.players p WHERE id=b.id) WHERE match_id=NEW.id;
RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.apply_match_result() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER finalize_match BEFORE UPDATE OF status ON public.matches FOR EACH ROW EXECUTE FUNCTION public.apply_match_result();
-- Negative ratings remain mathematically possible; the requested formula is not clipped.
ALTER TABLE public.players DROP CONSTRAINT players_rating_non_negative;
CREATE OR REPLACE FUNCTION public.unlock_match(_match uuid,_number integer) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE token_out uuid;
BEGIN
IF NOT EXISTS(SELECT 1 FROM public.matches m JOIN public.players p ON p.id IN(m.player1_id,m.player2_id) WHERE m.id=_match AND m.status='En cours' AND p.player_number=_number) THEN RAISE EXCEPTION 'Numéro non autorisé pour ce match'; END IF;
INSERT INTO public.scoring_access(match_id) VALUES(_match) RETURNING token INTO token_out; RETURN token_out;
END $$;
CREATE OR REPLACE FUNCTION public.valid_scoring_access(_match uuid,_token uuid) RETURNS boolean LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$ SELECT EXISTS(SELECT 1 FROM public.scoring_access WHERE token=_token AND match_id=_match AND expires_at>now()) $$;
CREATE OR REPLACE FUNCTION public.point_match(_match uuid,_token uuid,_side integer,_delta integer) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE m public.matches; next_score integer;
BEGIN
IF NOT public.valid_scoring_access(_match,_token) THEN RAISE EXCEPTION 'Accès au pointage expiré'; END IF;
IF _side NOT IN(1,2) OR _delta NOT IN(-1,1) THEN RAISE EXCEPTION 'Modification invalide'; END IF;
SELECT * INTO m FROM public.matches WHERE id=_match FOR UPDATE;
IF m.status<>'En cours' THEN RAISE EXCEPTION 'Match déjà terminé'; END IF;
IF _delta=1 AND (m.player1_score>=coalesce(m.player1_target,m.race_target) OR m.player2_score>=coalesce(m.player2_target,m.race_target)) THEN RAISE EXCEPTION 'Confirmez le score final ou corrigez-le'; END IF;
next_score:=CASE WHEN _side=1 THEN m.player1_score ELSE m.player2_score END+_delta;
IF next_score<0 THEN RAISE EXCEPTION 'Le score ne peut pas être négatif'; END IF;
UPDATE public.matches SET player1_score=CASE WHEN _side=1 THEN next_score ELSE player1_score END,player2_score=CASE WHEN _side=2 THEN next_score ELSE player2_score END WHERE id=_match RETURNING * INTO m;
INSERT INTO public.score_events(match_id,score1,score2) VALUES(_match,m.player1_score,m.player2_score);
RETURN to_jsonb(m);
END $$;
CREATE OR REPLACE FUNCTION public.register_player(_tournament uuid,_number integer) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE t public.tournaments; p public.players; wait boolean; r public.tournament_registrations;
BEGIN
SELECT * INTO t FROM public.tournaments WHERE id=_tournament FOR UPDATE;
IF NOT FOUND OR t.status<>'Inscriptions' THEN RAISE EXCEPTION 'Les inscriptions sont fermées'; END IF;
SELECT * INTO p FROM public.players WHERE player_number=_number;
IF NOT FOUND THEN RAISE EXCEPTION 'Numéro de joueur introuvable'; END IF;
IF t.mode='Par Grade' AND public.grade_index(p.grade)>public.grade_index(t.target_grade) THEN RAISE EXCEPTION 'Votre grade dépasse le grade autorisé'; END IF;
IF t.is_grand_final AND p.tournaments_played_season<t.min_tournaments_required THEN RAISE EXCEPTION 'Nombre de tournois insuffisant pour la Grande Finale'; END IF;
IF EXISTS(SELECT 1 FROM public.tournament_registrations WHERE tournament_id=t.id AND player_id=p.id) THEN RAISE EXCEPTION 'Vous êtes déjà inscrit'; END IF;
SELECT count(*)>=t.max_players INTO wait FROM public.tournament_registrations WHERE tournament_id=t.id AND NOT is_waitlist;
INSERT INTO public.tournament_registrations(tournament_id,player_id,is_waitlist) VALUES(t.id,p.id,wait) RETURNING * INTO r;
RETURN jsonb_build_object('waitlist',r.is_waitlist,'number',p.player_number);
END $$;
CREATE OR REPLACE FUNCTION public.tournament_public_totals(_tournament uuid) RETURNS jsonb LANGUAGE sql SECURITY DEFINER SET search_path=public AS $$ SELECT jsonb_build_object('registered',count(*) FILTER(WHERE NOT is_waitlist),'waiting',count(*) FILTER(WHERE is_waitlist),'paid',count(*) FILTER(WHERE is_paid_cash AND NOT is_waitlist)) FROM public.tournament_registrations WHERE tournament_id=_tournament $$;
CREATE OR REPLACE FUNCTION public.promote_registration(_registration uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE r public.tournament_registrations; t public.tournaments;
BEGIN
IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrateur requis'; END IF;
SELECT * INTO r FROM public.tournament_registrations WHERE id=_registration;
SELECT * INTO t FROM public.tournaments WHERE id=r.tournament_id FOR UPDATE;
IF t.status<>'Inscriptions' THEN RAISE EXCEPTION 'Tournoi déjà lancé'; END IF;
IF (SELECT count(*) FROM public.tournament_registrations WHERE tournament_id=t.id AND NOT is_waitlist)>=t.max_players THEN RAISE EXCEPTION 'Aucune place disponible'; END IF;
UPDATE public.tournament_registrations SET is_waitlist=false WHERE id=r.id;
END $$;
REVOKE EXECUTE ON FUNCTION public.unlock_match(uuid,integer),public.valid_scoring_access(uuid,uuid),public.point_match(uuid,uuid,integer,integer),public.register_player(uuid,integer),public.tournament_public_totals(uuid),public.promote_registration(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.unlock_match(uuid,integer),public.valid_scoring_access(uuid,uuid),public.point_match(uuid,uuid,integer,integer),public.register_player(uuid,integer),public.tournament_public_totals(uuid) TO anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.promote_registration(uuid) TO authenticated,service_role;
ALTER PUBLICATION supabase_realtime ADD TABLE public.matches;
