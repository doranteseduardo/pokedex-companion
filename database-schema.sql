-- PokéDex Application Database Schema
-- PostgreSQL Database Dump (Schema Only)
-- Generated: January 2026

--
-- Sessions table (for authentication)
--
CREATE TABLE IF NOT EXISTS public.sessions (
    sid varchar NOT NULL COLLATE "default",
    sess json NOT NULL,
    expire timestamp(6) NOT NULL,
    CONSTRAINT sessions_pkey PRIMARY KEY (sid)
);
CREATE INDEX IF NOT EXISTS IDX_session_expire ON public.sessions (expire);

--
-- Users table
--
CREATE TABLE public.users (
    id integer NOT NULL,
    username text NOT NULL,
    password text NOT NULL,
    first_name text,
    last_name text,
    profile_image_url text,
    updated_at timestamp without time zone DEFAULT now()
);

CREATE SEQUENCE public.users_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;
ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);
ALTER TABLE ONLY public.users ADD CONSTRAINT users_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.users ADD CONSTRAINT users_username_unique UNIQUE (username);

--
-- Favorites table
--
CREATE TABLE public.favorites (
    id integer NOT NULL,
    user_id integer,
    pokemon_id integer NOT NULL,
    name text NOT NULL,
    sprite text NOT NULL
);

CREATE SEQUENCE public.favorites_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.favorites_id_seq OWNED BY public.favorites.id;
ALTER TABLE ONLY public.favorites ALTER COLUMN id SET DEFAULT nextval('public.favorites_id_seq'::regclass);
ALTER TABLE ONLY public.favorites ADD CONSTRAINT favorites_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.favorites ADD CONSTRAINT favorites_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);

--
-- Favorite categories table
--
CREATE TABLE public.favorite_categories (
    id integer NOT NULL,
    user_id integer,
    name text NOT NULL,
    color text DEFAULT '#ef4444'::text NOT NULL
);

CREATE SEQUENCE public.favorite_categories_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.favorite_categories_id_seq OWNED BY public.favorite_categories.id;
ALTER TABLE ONLY public.favorite_categories ALTER COLUMN id SET DEFAULT nextval('public.favorite_categories_id_seq'::regclass);
ALTER TABLE ONLY public.favorite_categories ADD CONSTRAINT favorite_categories_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.favorite_categories ADD CONSTRAINT favorite_categories_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);

--
-- Favorite category assignments table
--
CREATE TABLE public.favorite_category_assignments (
    id integer NOT NULL,
    favorite_id integer,
    category_id integer
);

CREATE SEQUENCE public.favorite_category_assignments_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.favorite_category_assignments_id_seq OWNED BY public.favorite_category_assignments.id;
ALTER TABLE ONLY public.favorite_category_assignments ALTER COLUMN id SET DEFAULT nextval('public.favorite_category_assignments_id_seq'::regclass);
ALTER TABLE ONLY public.favorite_category_assignments ADD CONSTRAINT favorite_category_assignments_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.favorite_category_assignments ADD CONSTRAINT fca_favorite_id_favorites_id_fk FOREIGN KEY (favorite_id) REFERENCES public.favorites(id);
ALTER TABLE ONLY public.favorite_category_assignments ADD CONSTRAINT fca_category_id_favorite_categories_id_fk FOREIGN KEY (category_id) REFERENCES public.favorite_categories(id);

--
-- Teams table
--
CREATE TABLE public.teams (
    id integer NOT NULL,
    user_id integer,
    name text NOT NULL,
    description text,
    share_code text,
    is_public integer DEFAULT 0 NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);

CREATE SEQUENCE public.teams_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.teams_id_seq OWNED BY public.teams.id;
ALTER TABLE ONLY public.teams ALTER COLUMN id SET DEFAULT nextval('public.teams_id_seq'::regclass);
ALTER TABLE ONLY public.teams ADD CONSTRAINT teams_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.teams ADD CONSTRAINT teams_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);

--
-- Team members table
--
CREATE TABLE public.team_members (
    id integer NOT NULL,
    team_id integer NOT NULL,
    pokemon_id integer NOT NULL,
    name text NOT NULL,
    sprite text NOT NULL,
    slot integer NOT NULL
);

CREATE SEQUENCE public.team_members_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.team_members_id_seq OWNED BY public.team_members.id;
ALTER TABLE ONLY public.team_members ALTER COLUMN id SET DEFAULT nextval('public.team_members_id_seq'::regclass);
ALTER TABLE ONLY public.team_members ADD CONSTRAINT team_members_pkey PRIMARY KEY (id);

--
-- Game rooms table (Guess Who multiplayer)
--
CREATE TABLE public.game_rooms (
    id integer NOT NULL,
    code text NOT NULL,
    status text DEFAULT 'waiting'::text NOT NULL,
    target_pokemon_id integer,
    winner_id integer,
    current_turn_player_id integer,
    turn_started_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now()
);

CREATE SEQUENCE public.game_rooms_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.game_rooms_id_seq OWNED BY public.game_rooms.id;
ALTER TABLE ONLY public.game_rooms ALTER COLUMN id SET DEFAULT nextval('public.game_rooms_id_seq'::regclass);
ALTER TABLE ONLY public.game_rooms ADD CONSTRAINT game_rooms_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.game_rooms ADD CONSTRAINT game_rooms_code_unique UNIQUE (code);

--
-- Game players table
--
CREATE TABLE public.game_players (
    id integer NOT NULL,
    room_id integer NOT NULL,
    name text NOT NULL,
    pokemon_id integer,
    is_host integer DEFAULT 0 NOT NULL,
    score integer DEFAULT 0 NOT NULL,
    eliminated integer DEFAULT 0 NOT NULL
);

CREATE SEQUENCE public.game_players_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.game_players_id_seq OWNED BY public.game_players.id;
ALTER TABLE ONLY public.game_players ALTER COLUMN id SET DEFAULT nextval('public.game_players_id_seq'::regclass);
ALTER TABLE ONLY public.game_players ADD CONSTRAINT game_players_pkey PRIMARY KEY (id);

--
-- Game messages table (chat/questions)
--
CREATE TABLE public.game_messages (
    id integer NOT NULL,
    room_id integer NOT NULL,
    player_id integer NOT NULL,
    content text NOT NULL,
    type text DEFAULT 'question'::text NOT NULL,
    answer text,
    created_at timestamp without time zone DEFAULT now()
);

CREATE SEQUENCE public.game_messages_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.game_messages_id_seq OWNED BY public.game_messages.id;
ALTER TABLE ONLY public.game_messages ALTER COLUMN id SET DEFAULT nextval('public.game_messages_id_seq'::regclass);
ALTER TABLE ONLY public.game_messages ADD CONSTRAINT game_messages_pkey PRIMARY KEY (id);

--
-- Leaderboard entries table
--
CREATE TABLE public.leaderboard_entries (
    id integer NOT NULL,
    user_id integer,
    game_type text NOT NULL,
    score integer NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);

CREATE SEQUENCE public.leaderboard_entries_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.leaderboard_entries_id_seq OWNED BY public.leaderboard_entries.id;
ALTER TABLE ONLY public.leaderboard_entries ALTER COLUMN id SET DEFAULT nextval('public.leaderboard_entries_id_seq'::regclass);
ALTER TABLE ONLY public.leaderboard_entries ADD CONSTRAINT leaderboard_entries_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.leaderboard_entries ADD CONSTRAINT leaderboard_entries_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);

--
-- Daily challenges table
--
CREATE TABLE public.daily_challenges (
    id integer NOT NULL,
    user_id integer,
    challenge_type text NOT NULL,
    challenge_date date NOT NULL,
    completed integer DEFAULT 0 NOT NULL,
    score integer
);

CREATE SEQUENCE public.daily_challenges_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.daily_challenges_id_seq OWNED BY public.daily_challenges.id;
ALTER TABLE ONLY public.daily_challenges ALTER COLUMN id SET DEFAULT nextval('public.daily_challenges_id_seq'::regclass);
ALTER TABLE ONLY public.daily_challenges ADD CONSTRAINT daily_challenges_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.daily_challenges ADD CONSTRAINT daily_challenges_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);

--
-- Search history table
--
CREATE TABLE public.search_history (
    id integer NOT NULL,
    user_id integer,
    query text NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);

CREATE SEQUENCE public.search_history_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.search_history_id_seq OWNED BY public.search_history.id;
ALTER TABLE ONLY public.search_history ALTER COLUMN id SET DEFAULT nextval('public.search_history_id_seq'::regclass);
ALTER TABLE ONLY public.search_history ADD CONSTRAINT search_history_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.search_history ADD CONSTRAINT search_history_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);

--
-- Pokemon notes table
--
CREATE TABLE public.pokemon_notes (
    id integer NOT NULL,
    user_id integer,
    pokemon_id integer NOT NULL,
    note text NOT NULL,
    updated_at timestamp without time zone DEFAULT now()
);

CREATE SEQUENCE public.pokemon_notes_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.pokemon_notes_id_seq OWNED BY public.pokemon_notes.id;
ALTER TABLE ONLY public.pokemon_notes ALTER COLUMN id SET DEFAULT nextval('public.pokemon_notes_id_seq'::regclass);
ALTER TABLE ONLY public.pokemon_notes ADD CONSTRAINT pokemon_notes_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.pokemon_notes ADD CONSTRAINT pokemon_notes_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);

--
-- User achievements table
--
CREATE TABLE public.user_achievements (
    id integer NOT NULL,
    user_id integer,
    achievement_key text NOT NULL,
    unlocked_at timestamp without time zone DEFAULT now()
);

CREATE SEQUENCE public.user_achievements_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.user_achievements_id_seq OWNED BY public.user_achievements.id;
ALTER TABLE ONLY public.user_achievements ALTER COLUMN id SET DEFAULT nextval('public.user_achievements_id_seq'::regclass);
ALTER TABLE ONLY public.user_achievements ADD CONSTRAINT user_achievements_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.user_achievements ADD CONSTRAINT user_achievements_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);

--
-- Friendships table
--
CREATE TABLE public.friendships (
    id integer NOT NULL,
    user_id integer,
    friend_id integer,
    status text DEFAULT 'pending'::text NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);

CREATE SEQUENCE public.friendships_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.friendships_id_seq OWNED BY public.friendships.id;
ALTER TABLE ONLY public.friendships ALTER COLUMN id SET DEFAULT nextval('public.friendships_id_seq'::regclass);
ALTER TABLE ONLY public.friendships ADD CONSTRAINT friendships_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.friendships ADD CONSTRAINT friendships_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);
ALTER TABLE ONLY public.friendships ADD CONSTRAINT friendships_friend_id_users_id_fk FOREIGN KEY (friend_id) REFERENCES public.users(id);

--
-- Activity feed table
--
CREATE TABLE public.activity_feed (
    id integer NOT NULL,
    user_id integer,
    activity_type text NOT NULL,
    entity_id integer,
    entity_name text,
    created_at timestamp without time zone DEFAULT now()
);

CREATE SEQUENCE public.activity_feed_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.activity_feed_id_seq OWNED BY public.activity_feed.id;
ALTER TABLE ONLY public.activity_feed ALTER COLUMN id SET DEFAULT nextval('public.activity_feed_id_seq'::regclass);
ALTER TABLE ONLY public.activity_feed ADD CONSTRAINT activity_feed_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.activity_feed ADD CONSTRAINT activity_feed_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);

--
-- Tournament entries table
--
CREATE TABLE public.tournament_entries (
    id integer NOT NULL,
    user_id integer,
    tournament_date date NOT NULL,
    game_type text NOT NULL,
    score integer NOT NULL,
    created_at timestamp without time zone DEFAULT now()
);

CREATE SEQUENCE public.tournament_entries_id_seq AS integer START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.tournament_entries_id_seq OWNED BY public.tournament_entries.id;
ALTER TABLE ONLY public.tournament_entries ALTER COLUMN id SET DEFAULT nextval('public.tournament_entries_id_seq'::regclass);
ALTER TABLE ONLY public.tournament_entries ADD CONSTRAINT tournament_entries_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.tournament_entries ADD CONSTRAINT tournament_entries_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id);
