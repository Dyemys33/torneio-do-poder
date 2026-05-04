import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ywnysemaqsvktaanshqb.supabase.co';
const supabaseKey = 'sb_publishable_hK-wgcGJoeb3b2wfxahPjg_Ta6IPEOJ';

export const supabase = createClient(supabaseUrl, supabaseKey);

export type Database = {
  tournaments: Tournament[];
  teams: Team[];
  players: Player[];
  tournament_participants: TournamentParticipant[];
  matches: Match[];
  classifications: Classification[];
};

export interface Tournament {
  id: string;
  name: string;
  description: string;
  type: 'team' | 'solo';
  status: 'pending' | 'active' | 'finished';
  max_participants: number;
  start_date: string;
  end_date: string | null;
  winner_id: string | null;
  created_at: string;
  prize: string | null;
  rules: string | null;
}

export interface Team {
  id: string;
  name: string;
  username: string;
  password: string;
  description: string | null;
  points: number;
  wins: number;
  losses: number;
  created_at: string;
  logo_url: string | null;
}

export interface Player {
  id: string;
  username: string;
  password: string;
  display_name: string;
  team_id: string | null;
  points: number;
  wins: number;
  losses: number;
  created_at: string;
}

export interface TournamentParticipant {
  id: string;
  tournament_id: string;
  team_id: string | null;
  player_id: string | null;
  points: number;
  position: number | null;
  created_at: string;
}

export interface Match {
  id: string;
  tournament_id: string;
  participant1_id: string;
  participant2_id: string;
  winner_id: string | null;
  score1: number;
  score2: number;
  status: 'pending' | 'active' | 'finished';
  round: number;
  created_at: string;
}

export interface Classification {
  id: string;
  tournament_id: string;
  participant_id: string;
  participant_type: 'team' | 'player';
  position: number;
  points: number;
  wins: number;
  losses: number;
  updated_at: string;
}
