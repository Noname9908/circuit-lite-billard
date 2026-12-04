-- 1. Roles & admin security helper
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read their own roles"
  ON public.user_roles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- 2. Table players with sequence starting at 1001
CREATE SEQUENCE public.players_player_number_seq
  AS integer
  START WITH 1001
  INCREMENT BY 1
  NO MINVALUE
  NO MAXVALUE
  CACHE 1;

CREATE TABLE public.players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_number integer NOT NULL UNIQUE DEFAULT nextval('public.players_player_number_seq'),
  full_name text NOT NULL,
  city text NOT NULL DEFAULT 'Sherbrooke',
  grade text NOT NULL DEFAULT 'C',
  rating integer NOT NULL DEFAULT 600,
  games_played integer NOT NULL DEFAULT 0,
  matches_won integer NOT NULL DEFAULT 0,
  matches_lost integer NOT NULL DEFAULT 0,
  games_won integer NOT NULL DEFAULT 0,
  games_lost integer NOT NULL DEFAULT 0,
  win_streak integer NOT NULL DEFAULT 0,
  shutouts_count integer NOT NULL DEFAULT 0,
  tournaments_played_season integer NOT NULL DEFAULT 0,
  tournaments_won integer NOT NULL DEFAULT 0,
  podiums_count integer NOT NULL DEFAULT 0,
  highest_class text NOT NULL DEFAULT 'C',
  is_manual_calibrated boolean NOT NULL DEFAULT false,
  badges jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT players_full_name_not_empty CHECK (char_length(trim(full_name)) > 0),
  CONSTRAINT players_grade_valid CHECK (grade IN ('C', 'B', 'A', 'S', 'SS', 'Semi-Pro', 'Pro')),
  CONSTRAINT players_highest_class_valid CHECK (highest_class IN ('C', 'B', 'A', 'S', 'SS', 'Semi-Pro', 'Pro')),
  CONSTRAINT players_rating_non_negative CHECK (rating >= 0),
  CONSTRAINT players_games_played_non_negative CHECK (games_played >= 0)
);

ALTER SEQUENCE public.players_player_number_seq OWNED BY public.players.player_number;

GRANT USAGE, SELECT ON SEQUENCE public.players_player_number_seq TO authenticated, service_role;
GRANT SELECT ON public.players TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.players TO authenticated;
GRANT ALL ON public.players TO service_role;

ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view players"
  ON public.players
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can insert players"
  ON public.players
  FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update players"
  ON public.players
  FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete players"
  ON public.players
  FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE INDEX players_rating_desc_idx ON public.players (rating DESC, player_number ASC);
CREATE INDEX players_grade_idx ON public.players (grade);

-- 3. Table tournaments
CREATE TABLE public.tournaments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  date date NOT NULL,
  entry_fee integer NOT NULL DEFAULT 0,
  max_players integer NOT NULL DEFAULT 32,
  mode text NOT NULL,
  target_grade text,
  race_to integer NOT NULL DEFAULT 5,
  is_grand_final boolean NOT NULL DEFAULT false,
  min_tournaments_required integer NOT NULL DEFAULT 0,
  payout_distribution jsonb NOT NULL DEFAULT '{"1": 50, "2": 30, "3": 20}'::jsonb,
  status text NOT NULL DEFAULT 'Inscriptions',
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.tournaments TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.tournaments TO authenticated;
GRANT ALL ON public.tournaments TO service_role;

ALTER TABLE public.tournaments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view tournaments"
  ON public.tournaments
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can insert tournaments"
  ON public.tournaments
  FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update tournaments"
  ON public.tournaments
  FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete tournaments"
  ON public.tournaments
  FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- 4. Table tournament_registrations
CREATE TABLE public.tournament_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid NOT NULL REFERENCES public.tournaments(id) ON DELETE CASCADE,
  player_id uuid NOT NULL REFERENCES public.players(id) ON DELETE CASCADE,
  is_paid_cash boolean NOT NULL DEFAULT false,
  is_waitlist boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (tournament_id, player_id)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.tournament_registrations TO authenticated;
GRANT ALL ON public.tournament_registrations TO service_role;

ALTER TABLE public.tournament_registrations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view tournament registrations"
  ON public.tournament_registrations
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert tournament registrations"
  ON public.tournament_registrations
  FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update tournament registrations"
  ON public.tournament_registrations
  FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete tournament registrations"
  ON public.tournament_registrations
  FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE INDEX tournament_registrations_tournament_idx ON public.tournament_registrations (tournament_id);
CREATE INDEX tournament_registrations_player_idx ON public.tournament_registrations (player_id);

-- 5. Table matches
CREATE TABLE public.matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id uuid REFERENCES public.tournaments(id) ON DELETE SET NULL,
  table_number integer,
  round_name text NOT NULL,
  is_final boolean NOT NULL DEFAULT false,
  player1_id uuid NOT NULL REFERENCES public.players(id) ON DELETE RESTRICT,
  player2_id uuid NOT NULL REFERENCES public.players(id) ON DELETE RESTRICT,
  player1_class_at_match text NOT NULL,
  player2_class_at_match text NOT NULL,
  player1_score integer NOT NULL DEFAULT 0,
  player2_score integer NOT NULL DEFAULT 0,
  race_target integer NOT NULL DEFAULT 5,
  status text NOT NULL DEFAULT 'En cours',
  player1_rating_change integer NOT NULL DEFAULT 0,
  player2_rating_change integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.matches TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.matches TO authenticated;
GRANT ALL ON public.matches TO service_role;

ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view matches"
  ON public.matches
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can insert matches"
  ON public.matches
  FOR INSERT
  TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update matches"
  ON public.matches
  FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete matches"
  ON public.matches
  FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE INDEX matches_player1_idx ON public.matches (player1_id);
CREATE INDEX matches_player2_idx ON public.matches (player2_id);
CREATE INDEX matches_tournament_idx ON public.matches (tournament_id);