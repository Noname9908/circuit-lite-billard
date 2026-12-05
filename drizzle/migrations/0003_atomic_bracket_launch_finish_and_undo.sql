ALTER TABLE public.match_results ADD COLUMN rewards_before jsonb;
CREATE OR REPLACE FUNCTION public.insert_ready_matches(_tournament uuid,_ready jsonb) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE item jsonb; a public.players; b public.players; t public.tournaments;
BEGIN
SELECT * INTO t FROM public.tournaments WHERE id=_tournament;
FOR item IN SELECT value FROM jsonb_array_elements(_ready) LOOP
 SELECT * INTO a FROM public.players WHERE id=(item->>'player1_id')::uuid; SELECT * INTO b FROM public.players WHERE id=(item->>'player2_id')::uuid;
 INSERT INTO public.matches(tournament_id,bracket_match_id,table_number,round_name,is_final,player1_id,player2_id,player1_class_at_match,player2_class_at_match,race_target,player1_target,player2_target)
 VALUES(t.id,(item->>'bracket_match_id')::integer,(item->>'table_number')::integer,item->>'round_name',(item->>'is_final')::boolean,a.id,b.id,a.grade,b.grade,t.race_to,(item->>'player1_target')::integer,(item->>'player2_target')::integer) ON CONFLICT(tournament_id,bracket_match_id) WHERE bracket_match_id IS NOT NULL DO NOTHING;
END LOOP;
END $$;
REVOKE EXECUTE ON FUNCTION public.insert_ready_matches(uuid,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.insert_ready_matches(uuid,jsonb) TO service_role;
CREATE OR REPLACE FUNCTION public.launch_bracket(_tournament uuid,_state jsonb,_ready jsonb,_players uuid[]) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE t public.tournaments; ids uuid[]; p uuid;
BEGIN
SELECT * INTO t FROM public.tournaments WHERE id=_tournament FOR UPDATE;
IF t.status<>'Inscriptions' OR t.bracket_state IS NOT NULL THEN RAISE EXCEPTION 'Tournoi déjà lancé'; END IF;
SELECT array_agg(player_id ORDER BY player_id) INTO ids FROM public.tournament_registrations WHERE tournament_id=t.id AND is_paid_cash AND NOT is_waitlist;
IF coalesce(cardinality(ids),0)<2 OR (SELECT array_agg(x ORDER BY x) FROM unnest(_players) x)<>ids THEN RAISE EXCEPTION 'La liste des joueurs payés a changé'; END IF;
UPDATE public.tournaments SET bracket_state=_state,bracket_version=bracket_version+1,status='En cours' WHERE id=t.id;
FOREACH p IN ARRAY ids LOOP UPDATE public.players SET tournaments_played_season=tournaments_played_season+1 WHERE id=p; PERFORM public.award_badges(p); END LOOP;
PERFORM public.insert_ready_matches(t.id,_ready);
END $$;
REVOKE EXECUTE ON FUNCTION public.launch_bracket(uuid,jsonb,jsonb,uuid[]) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.launch_bracket(uuid,jsonb,jsonb,uuid[]) TO service_role;
CREATE OR REPLACE FUNCTION public.finish_match_atomic(_match uuid,_token uuid,_version integer,_score1 integer,_score2 integer,_state jsonb,_ready jsonb,_standings jsonb DEFAULT '[]') RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE m public.matches; t public.tournaments; r jsonb; p uuid; place integer; rewards jsonb:='[]';
BEGIN
IF NOT public.valid_scoring_access(_match,_token) THEN RAISE EXCEPTION 'Accès au pointage expiré'; END IF;
-- Lock tournament before match, always the same order.
SELECT * INTO m FROM public.matches WHERE id=_match;
IF m.tournament_id IS NOT NULL THEN SELECT * INTO t FROM public.tournaments WHERE id=m.tournament_id FOR UPDATE; IF t.bracket_version<>_version THEN RAISE EXCEPTION 'Tableau mis à jour : veuillez réessayer'; END IF; END IF;
SELECT * INTO m FROM public.matches WHERE id=_match FOR UPDATE;
IF m.status<>'En cours' THEN RAISE EXCEPTION 'Match déjà terminé'; END IF;
IF m.player1_score<>_score1 OR m.player2_score<>_score2 THEN RAISE EXCEPTION 'Le score a changé : vérifiez avant de confirmer'; END IF;
UPDATE public.matches SET status='Terminé' WHERE id=_match RETURNING * INTO m;
IF m.tournament_id IS NOT NULL AND m.bracket_match_id IS NOT NULL THEN
 UPDATE public.tournaments SET bracket_state=_state,bracket_version=bracket_version+1 WHERE id=t.id;
 PERFORM public.insert_ready_matches(t.id,_ready);
 IF jsonb_array_length(_standings)>0 THEN
  FOR r IN SELECT value FROM jsonb_array_elements(_standings) LOOP
   p:=(r->>'id')::uuid; place:=(r->>'rank')::integer;
   rewards:=rewards||jsonb_build_array((SELECT to_jsonb(pl) FROM public.players pl WHERE id=p));
   UPDATE public.players SET tournaments_won=tournaments_won+(place=1)::integer,season_tournaments_won=season_tournaments_won+(place=1)::integer,podiums_count=podiums_count+(place<=3)::integer WHERE id=p;
   PERFORM public.award_badges(p);
  END LOOP;
  UPDATE public.tournaments SET status='Terminé' WHERE id=t.id;
  UPDATE public.match_results SET rewards_before=rewards WHERE match_id=m.id;
 END IF;
END IF;
UPDATE public.match_results SET after1=(SELECT to_jsonb(p1) FROM public.players p1 WHERE id=m.player1_id),after2=(SELECT to_jsonb(p2) FROM public.players p2 WHERE id=m.player2_id) WHERE match_id=m.id;
RETURN to_jsonb(m);
END $$;
REVOKE EXECUTE ON FUNCTION public.finish_match_atomic(uuid,uuid,integer,integer,integer,jsonb,jsonb,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.finish_match_atomic(uuid,uuid,integer,integer,integer,jsonb,jsonb,jsonb) TO service_role;
CREATE OR REPLACE FUNCTION public.restore_player_stats(_before jsonb) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE p public.players;
BEGIN
p:=jsonb_populate_record(NULL::public.players,_before);
UPDATE public.players SET rating=p.rating,grade=p.grade,highest_class=p.highest_class,games_played=p.games_played,matches_won=p.matches_won,matches_lost=p.matches_lost,games_won=p.games_won,games_lost=p.games_lost,win_streak=p.win_streak,best_win_streak=p.best_win_streak,shutouts_count=p.shutouts_count,tournaments_played_season=p.tournaments_played_season,tournaments_won=p.tournaments_won,season_tournaments_won=p.season_tournaments_won,podiums_count=p.podiums_count,badges=p.badges WHERE id=p.id;
END $$;
REVOKE EXECUTE ON FUNCTION public.restore_player_stats(jsonb) FROM PUBLIC,anon,authenticated;
CREATE OR REPLACE FUNCTION public.undo_match(_match uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE m public.matches; audit public.match_results; r jsonb; current1 jsonb; current2 jsonb;
BEGIN
IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrateur requis'; END IF;
SELECT * INTO m FROM public.matches WHERE id=_match;
IF m.tournament_id IS NOT NULL THEN PERFORM id FROM public.tournaments WHERE id=m.tournament_id FOR UPDATE; END IF;
SELECT * INTO m FROM public.matches WHERE id=_match FOR UPDATE;
SELECT * INTO audit FROM public.match_results WHERE match_id=m.id AND NOT reversed;
IF NOT FOUND OR m.status<>'Terminé' THEN RAISE EXCEPTION 'Match non annulable'; END IF;
PERFORM id FROM public.players WHERE id IN(m.player1_id,m.player2_id) ORDER BY id FOR UPDATE;
SELECT to_jsonb(p) INTO current1 FROM public.players p WHERE id=m.player1_id; SELECT to_jsonb(p) INTO current2 FROM public.players p WHERE id=m.player2_id;
IF current1<>audit.after1 OR current2<>audit.after2 OR EXISTS(SELECT 1 FROM public.matches WHERE tournament_id=m.tournament_id AND status='Terminé' AND completed_at>m.completed_at) THEN RAISE EXCEPTION 'Annulez d’abord les résultats ultérieurs ou rétablissez les modifications manuelles : remboursement exact protégé'; END IF;
FOR r IN SELECT value FROM jsonb_array_elements(coalesce(audit.rewards_before,'[]')) LOOP PERFORM public.restore_player_stats(r); END LOOP;
PERFORM public.restore_player_stats(audit.before1); PERFORM public.restore_player_stats(audit.before2);
IF audit.bracket_before IS NOT NULL THEN
 DELETE FROM public.score_events WHERE match_id IN(SELECT id FROM public.matches WHERE tournament_id=m.tournament_id AND status='En cours' AND bracket_match_id IS NOT NULL AND bracket_match_id NOT IN(SELECT (value->>'id')::integer FROM jsonb_array_elements(audit.bracket_before->'match') WHERE (value->>'status')::integer>=2));
 DELETE FROM public.matches WHERE tournament_id=m.tournament_id AND status='En cours' AND bracket_match_id IS NOT NULL AND bracket_match_id NOT IN(SELECT (value->>'id')::integer FROM jsonb_array_elements(audit.bracket_before->'match') WHERE (value->>'status')::integer>=2);
 UPDATE public.tournaments SET bracket_state=audit.bracket_before,bracket_version=bracket_version+1,status='En cours' WHERE id=m.tournament_id;
END IF;
UPDATE public.match_results SET reversed=true WHERE match_id=m.id;
DELETE FROM public.score_events WHERE match_id=m.id;
UPDATE public.matches SET status='En cours',player1_score=0,player2_score=0,player1_rating_change=0,player2_rating_change=0,completed_at=NULL WHERE id=m.id;
END $$;
REVOKE EXECUTE ON FUNCTION public.undo_match(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.undo_match(uuid) TO authenticated,service_role;
