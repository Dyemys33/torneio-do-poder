// Database setup using Supabase Management API
// This creates the required tables if they don't exist

export const SQL_SETUP = `
-- Tabela de equipes
CREATE TABLE IF NOT EXISTS teams (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  description TEXT,
  points INTEGER DEFAULT 0,
  wins INTEGER DEFAULT 0,
  losses INTEGER DEFAULT 0,
  logo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de jogadores
CREATE TABLE IF NOT EXISTS players (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  display_name TEXT NOT NULL,
  team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
  points INTEGER DEFAULT 0,
  wins INTEGER DEFAULT 0,
  losses INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de torneios
CREATE TABLE IF NOT EXISTS tournaments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  type TEXT CHECK (type IN ('team', 'solo')) NOT NULL,
  status TEXT CHECK (status IN ('pending', 'active', 'finished')) DEFAULT 'pending',
  max_participants INTEGER NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE,
  winner_id UUID,
  prize TEXT,
  rules TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de participantes do torneio
CREATE TABLE IF NOT EXISTS tournament_participants (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tournament_id UUID REFERENCES tournaments(id) ON DELETE CASCADE NOT NULL,
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  player_id UUID REFERENCES players(id) ON DELETE CASCADE,
  points INTEGER DEFAULT 0,
  position INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(tournament_id, team_id),
  UNIQUE(tournament_id, player_id)
);

-- Tabela de partidas
CREATE TABLE IF NOT EXISTS matches (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tournament_id UUID REFERENCES tournaments(id) ON DELETE CASCADE NOT NULL,
  participant1_id UUID REFERENCES tournament_participants(id) ON DELETE CASCADE NOT NULL,
  participant2_id UUID REFERENCES tournament_participants(id) ON DELETE CASCADE NOT NULL,
  winner_id UUID REFERENCES tournament_participants(id) ON DELETE SET NULL,
  score1 INTEGER DEFAULT 0,
  score2 INTEGER DEFAULT 0,
  status TEXT CHECK (status IN ('pending', 'active', 'finished')) DEFAULT 'pending',
  round INTEGER DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de classificações
CREATE TABLE IF NOT EXISTS classifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tournament_id UUID REFERENCES tournaments(id) ON DELETE CASCADE NOT NULL,
  participant_id UUID NOT NULL,
  participant_type TEXT CHECK (participant_type IN ('team', 'player')) NOT NULL,
  position INTEGER NOT NULL,
  points INTEGER DEFAULT 0,
  wins INTEGER DEFAULT 0,
  losses INTEGER DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(tournament_id, participant_id)
);

-- Desabilitar RLS para tabelas (acesso público para este projeto)
ALTER TABLE teams DISABLE ROW LEVEL SECURITY;
ALTER TABLE players DISABLE ROW LEVEL SECURITY;
ALTER TABLE tournaments DISABLE ROW LEVEL SECURITY;
ALTER TABLE tournament_participants DISABLE ROW LEVEL SECURITY;
ALTER TABLE matches DISABLE ROW LEVEL SECURITY;
ALTER TABLE classifications DISABLE ROW LEVEL SECURITY;
`;

export const SETUP_INSTRUCTIONS = `
Para configurar o banco de dados, execute o SQL acima no Editor SQL do Supabase:
1. Acesse https://supabase.com/dashboard/project/ywnysemaqsvktaanshqb
2. Clique em "SQL Editor"
3. Cole o SQL e execute
`;
