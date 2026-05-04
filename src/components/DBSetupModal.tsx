import { useState } from 'react';
import { motion } from 'framer-motion';

interface DBSetupModalProps {
  onClose: () => void;
}

const SQL = `-- Execute este SQL no Editor SQL do Supabase
-- https://supabase.com/dashboard/project/ywnysemaqsvktaanshqb/editor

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

CREATE TABLE IF NOT EXISTS tournament_participants (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tournament_id UUID REFERENCES tournaments(id) ON DELETE CASCADE NOT NULL,
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  player_id UUID REFERENCES players(id) ON DELETE CASCADE,
  points INTEGER DEFAULT 0,
  position INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS matches (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tournament_id UUID REFERENCES tournaments(id) ON DELETE CASCADE NOT NULL,
  participant1_id UUID NOT NULL,
  participant2_id UUID NOT NULL,
  winner_id UUID,
  score1 INTEGER DEFAULT 0,
  score2 INTEGER DEFAULT 0,
  status TEXT DEFAULT 'pending',
  round INTEGER DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS classifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tournament_id UUID REFERENCES tournaments(id) ON DELETE CASCADE NOT NULL,
  participant_id UUID NOT NULL,
  participant_type TEXT CHECK (participant_type IN ('team', 'player')) NOT NULL,
  position INTEGER NOT NULL,
  points INTEGER DEFAULT 0,
  wins INTEGER DEFAULT 0,
  losses INTEGER DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);`;

export default function DBSetupModal({ onClose }: DBSetupModalProps) {
  const [copied, setCopied] = useState(false);

  const copySQL = () => {
    navigator.clipboard.writeText(SQL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-2xl max-h-[80vh] overflow-hidden rounded-2xl border border-red-900/50 flex flex-col"
        style={{ background: 'linear-gradient(135deg, #080000 0%, #150000 100%)' }}
      >
        <div className="p-5 border-b border-red-900/30 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-white font-black text-lg">Configurar Banco de Dados</h2>
            <p className="text-gray-600 text-xs mt-0.5">Execute este SQL no Supabase para criar as tabelas</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-black/50 flex items-center justify-center text-gray-400 hover:text-white transition-colors">✕</button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="relative">
            <pre className="text-xs text-gray-400 p-4 rounded-xl bg-black/50 border border-red-900/20 overflow-x-auto font-mono leading-relaxed whitespace-pre-wrap">
              {SQL}
            </pre>
          </div>
        </div>

        <div className="p-5 border-t border-red-900/30 flex gap-3 shrink-0">
          <button onClick={copySQL}
            className={`flex-1 py-3 rounded-xl font-black text-sm tracking-wider transition-all duration-300 ${copied ? 'bg-green-900/50 text-green-400 border border-green-800/50' : 'text-white'}`}
            style={!copied ? { background: 'linear-gradient(135deg, #7f0000, #cc0000)' } : {}}>
            {copied ? 'SQL Copiado!' : 'Copiar SQL'}
          </button>
          <a
            href="https://supabase.com/dashboard/project/ywnysemaqsvktaanshqb/editor"
            target="_blank" rel="noopener noreferrer"
            className="flex-1 py-3 rounded-xl font-black text-sm tracking-wider text-red-400 border border-red-800/50 hover:bg-red-950/30 transition-all duration-300 text-center"
          >
            Abrir Supabase
          </a>
        </div>
      </motion.div>
    </div>
  );
}
