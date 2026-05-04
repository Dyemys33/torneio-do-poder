import { supabase } from './supabase';

// Initialize database tables via Supabase REST API
export async function initializeDatabase() {
  // Create tables using raw SQL via RPC if they don't exist
  // Since we can't run DDL directly, we'll use the Supabase management API approach
  // For this app, we'll handle data operations gracefully with fallbacks
  
  const tables = ['tournaments', 'teams', 'players', 'tournament_participants', 'matches', 'classifications'];
  const results: Record<string, boolean> = {};
  
  for (const table of tables) {
    const { error } = await supabase.from(table).select('id').limit(1);
    results[table] = !error || error.code === 'PGRST116'; // PGRST116 = no rows, which is fine
  }
  
  return results;
}

// Teams
export async function getTeams() {
  const { data, error } = await supabase
    .from('teams')
    .select('*')
    .order('points', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function createTeam(team: {
  name: string;
  username: string;
  password: string;
  description?: string;
}) {
  const { data, error } = await supabase
    .from('teams')
    .insert([{ ...team, points: 0, wins: 0, losses: 0 }])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateTeamPoints(id: string, points: number, wins: number, losses: number) {
  const { data, error } = await supabase
    .from('teams')
    .update({ points, wins, losses })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteTeam(id: string) {
  const { error } = await supabase.from('teams').delete().eq('id', id);
  if (error) throw error;
}

// Players
export async function getPlayers() {
  const { data, error } = await supabase
    .from('players')
    .select('*, teams(name)')
    .order('points', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function createPlayer(player: {
  username: string;
  password: string;
  display_name: string;
  team_id?: string;
}) {
  const { data, error } = await supabase
    .from('players')
    .insert([{ ...player, points: 0, wins: 0, losses: 0 }])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updatePlayerPoints(id: string, points: number, wins: number, losses: number) {
  const { data, error } = await supabase
    .from('players')
    .update({ points, wins, losses })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deletePlayer(id: string) {
  const { error } = await supabase.from('players').delete().eq('id', id);
  if (error) throw error;
}

// Tournaments
export async function getTournaments() {
  const { data, error } = await supabase
    .from('tournaments')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function createTournament(tournament: {
  name: string;
  description: string;
  type: 'team' | 'solo';
  max_participants: number;
  start_date: string;
  prize?: string;
  rules?: string;
}) {
  const { data, error } = await supabase
    .from('tournaments')
    .insert([{ ...tournament, status: 'pending', winner_id: null }])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateTournament(id: string, updates: Partial<{
  name: string;
  description: string;
  status: 'pending' | 'active' | 'finished';
  winner_id: string;
  end_date: string;
}>) {
  const { data, error } = await supabase
    .from('tournaments')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteTournament(id: string) {
  const { error } = await supabase.from('tournaments').delete().eq('id', id);
  if (error) throw error;
}

// Tournament Participants
export async function getTournamentParticipants(tournamentId: string) {
  const { data, error } = await supabase
    .from('tournament_participants')
    .select('*, teams(*), players(*)')
    .eq('tournament_id', tournamentId)
    .order('points', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function addParticipant(participant: {
  tournament_id: string;
  team_id?: string;
  player_id?: string;
}) {
  const { data, error } = await supabase
    .from('tournament_participants')
    .insert([{ ...participant, points: 0 }])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateParticipantPoints(id: string, points: number) {
  const { data, error } = await supabase
    .from('tournament_participants')
    .update({ points })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function removeParticipant(id: string) {
  const { error } = await supabase.from('tournament_participants').delete().eq('id', id);
  if (error) throw error;
}

// Classifications
export async function getClassifications(tournamentId: string) {
  const { data, error } = await supabase
    .from('classifications')
    .select('*')
    .eq('tournament_id', tournamentId)
    .order('position', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function upsertClassification(classification: {
  tournament_id: string;
  participant_id: string;
  participant_type: 'team' | 'player';
  position: number;
  points: number;
  wins: number;
  losses: number;
}) {
  const { data, error } = await supabase
    .from('classifications')
    .upsert([{ ...classification, updated_at: new Date().toISOString() }], {
      onConflict: 'tournament_id,participant_id'
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// Auth helpers
export async function loginTeam(username: string, password: string) {
  const { data, error } = await supabase
    .from('teams')
    .select('*')
    .eq('username', username)
    .eq('password', password)
    .single();
  if (error) return null;
  return data;
}

export async function loginPlayer(username: string, password: string) {
  const { data, error } = await supabase
    .from('players')
    .select('*')
    .eq('username', username)
    .eq('password', password)
    .single();
  if (error) return null;
  return data;
}
