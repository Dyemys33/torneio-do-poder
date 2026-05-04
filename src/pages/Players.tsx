import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getPlayers, getTeams, deletePlayer } from '../lib/db';

interface PlayersProps {
  isAdmin: boolean;
  onOpenCreatePlayer?: () => void;
}

export default function Players({ isAdmin, onOpenCreatePlayer }: PlayersProps) {
  const [players, setPlayers] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [p, t] = await Promise.all([getPlayers(), getTeams()]);
      setPlayers(p);
      setTeams(t);
    } catch {}
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Excluir este jogador?')) return;
    try {
      await deletePlayer(id);
      setPlayers(prev => prev.filter(p => p.id !== id));
      if (selected?.id === id) setSelected(null);
    } catch (e: any) {
      alert('Erro: ' + e?.message);
    }
  };

  const getTeamName = (teamId: string | null) => {
    if (!teamId) return 'Sem equipe';
    const team = teams.find(t => t.id === teamId);
    return team?.name || 'Equipe desconhecida';
  };

  const filtered = players.filter(p =>
    p.display_name.toLowerCase().includes(search.toLowerCase()) ||
    p.username.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-black text-white">JOGADORES</h1>
            <div className="w-12 h-0.5 bg-red-600 mt-2 rounded-full" />
          </div>
          {isAdmin && (
            <button
              onClick={onOpenCreatePlayer}
              className="px-6 py-3 rounded-xl font-black text-sm tracking-wider text-white transition-all duration-300 hover:scale-105 relative overflow-hidden group"
              style={{ background: 'linear-gradient(135deg, #7f0000 0%, #cc0000 100%)' }}
            >
              <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              + REGISTRAR JOGADOR
            </button>
          )}
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Buscar jogadores..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full max-w-md pl-11 pr-4 py-3 rounded-xl bg-black/40 border border-red-900/30 text-white placeholder-gray-600 focus:outline-none focus:border-red-700 transition-all duration-300"
          />
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-red-900 border-t-red-500 rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-gray-700 text-6xl mb-4">👤</div>
            <p className="text-gray-600 font-semibold">
              {search ? 'Nenhum jogador encontrado' : 'Nenhum jogador registrado'}
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((player, i) => (
              <motion.div
                key={player.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => setSelected(player)}
                className="rounded-2xl overflow-hidden border border-red-900/30 cursor-pointer group hover:border-red-700/50 hover:shadow-lg hover:shadow-red-900/20 transition-all duration-500 p-4"
                style={{ background: 'linear-gradient(135deg, #080000 0%, #120000 100%)' }}
              >
                {/* Avatar placeholder */}
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3 border border-red-900/30"
                  style={{ background: 'linear-gradient(135deg, #1a0000, #330000)' }}>
                  <span className="text-red-500 font-black text-lg">{player.display_name[0]?.toUpperCase()}</span>
                </div>

                <h3 className="text-white font-black text-sm mb-0.5 group-hover:text-red-400 transition-colors">{player.display_name}</h3>
                <p className="text-gray-600 text-xs mb-3">@{player.username}</p>

                <div className="flex items-center justify-between">
                  <div className="flex gap-2">
                    <div className="text-center">
                      <div className="text-red-400 font-black text-sm">{player.points || 0}</div>
                      <div className="text-gray-700 text-xs">pts</div>
                    </div>
                    <div className="text-center">
                      <div className="text-green-400 font-black text-sm">{player.wins || 0}</div>
                      <div className="text-gray-700 text-xs">W</div>
                    </div>
                    <div className="text-center">
                      <div className="text-red-700 font-black text-sm">{player.losses || 0}</div>
                      <div className="text-gray-700 text-xs">L</div>
                    </div>
                  </div>
                </div>
                <div className="mt-2 text-xs text-gray-600 truncate">{getTeamName(player.team_id)}</div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Player Detail Modal */}
      <AnimatePresence>
        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setSelected(null)} />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-md rounded-2xl border border-red-900/50 overflow-hidden"
              style={{ background: 'linear-gradient(135deg, #080000 0%, #150000 100%)' }}
            >
              {/* Header */}
              <div className="relative p-6 pb-4 border-b border-red-900/30"
                style={{ background: 'linear-gradient(135deg, #0a0000, #1a0000)' }}>
                <button onClick={() => setSelected(null)} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center text-gray-400 hover:text-white transition-colors">✕</button>
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 border-2 border-red-900/50"
                  style={{ background: 'linear-gradient(135deg, #1a0000, #330000)' }}>
                  <span className="text-red-400 font-black text-2xl">{selected.display_name[0]?.toUpperCase()}</span>
                </div>
                <h2 className="text-white font-black text-xl">{selected.display_name}</h2>
                <p className="text-gray-500 text-sm">@{selected.username}</p>
              </div>

              <div className="p-5 space-y-4">
                {/* Stats */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Pontos', value: selected.points || 0, color: 'text-red-400' },
                    { label: 'Vitórias', value: selected.wins || 0, color: 'text-green-400' },
                    { label: 'Derrotas', value: selected.losses || 0, color: 'text-red-700' },
                  ].map(s => (
                    <div key={s.label} className="p-3 rounded-xl border border-red-900/30 bg-black/30 text-center">
                      <div className={`font-black text-2xl ${s.color}`}>{s.value}</div>
                      <div className="text-gray-600 text-xs">{s.label}</div>
                    </div>
                  ))}
                </div>

                {/* Team */}
                <div className="p-3 rounded-xl border border-red-900/30 bg-black/30">
                  <div className="text-gray-600 text-xs mb-0.5">Equipe</div>
                  <div className="text-white font-semibold text-sm">{getTeamName(selected.team_id)}</div>
                </div>

                {/* Credentials (admin only) */}
                {isAdmin && (
                  <div className="p-3 rounded-xl border border-red-900/30 bg-black/30">
                    <div className="text-red-500/70 text-xs font-semibold uppercase tracking-wider mb-2">Credenciais</div>
                    <div className="space-y-1 text-sm">
                      <div><span className="text-gray-600">Login: </span><span className="text-white font-mono">{selected.username}</span></div>
                      <div><span className="text-gray-600">Senha: </span><span className="text-white font-mono">{selected.password}</span></div>
                    </div>
                  </div>
                )}

                {/* Registered */}
                <div className="text-gray-700 text-xs text-center">
                  Registrado em {new Date(selected.created_at).toLocaleDateString('pt-BR')}
                </div>

                {isAdmin && (
                  <button
                    onClick={() => handleDelete(selected.id)}
                    className="w-full py-2.5 rounded-xl border border-red-900/50 text-red-600 text-sm font-bold hover:bg-red-950/30 hover:text-red-400 transition-all duration-300"
                  >
                    Excluir Jogador
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
