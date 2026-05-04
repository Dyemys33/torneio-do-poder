import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getTeams, getPlayers, deleteTeam } from '../lib/db';

interface TeamsProps {
  isAdmin: boolean;
  onOpenCreateTeam?: () => void;
}

export default function Teams({ isAdmin, onOpenCreateTeam }: TeamsProps) {
  const [teams, setTeams] = useState<any[]>([]);
  const [players, setPlayers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [t, p] = await Promise.all([getTeams(), getPlayers()]);
      setTeams(t);
      setPlayers(p);
    } catch {}
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Excluir esta equipe?')) return;
    try {
      await deleteTeam(id);
      setTeams(prev => prev.filter(t => t.id !== id));
      if (selected?.id === id) setSelected(null);
    } catch (e: any) {
      alert('Erro: ' + e?.message);
    }
  };

  const getTeamPlayers = (teamId: string) => players.filter(p => p.team_id === teamId);

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-black text-white">EQUIPES</h1>
            <div className="w-12 h-0.5 bg-red-600 mt-2 rounded-full" />
          </div>
          {isAdmin && (
            <button
              onClick={onOpenCreateTeam}
              className="px-6 py-3 rounded-xl font-black text-sm tracking-wider text-white transition-all duration-300 hover:scale-105 relative overflow-hidden group"
              style={{ background: 'linear-gradient(135deg, #7f0000 0%, #cc0000 100%)' }}
            >
              <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              + CRIAR EQUIPE
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-red-900 border-t-red-500 rounded-full animate-spin" />
          </div>
        ) : teams.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-gray-700 text-6xl mb-4">🛡</div>
            <p className="text-gray-600 font-semibold">Nenhuma equipe registrada</p>
            {isAdmin && <p className="text-gray-700 text-sm mt-2">Clique em "Criar Equipe" para começar</p>}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {teams.map((team, i) => {
              const teamPlayers = getTeamPlayers(team.id);
              return (
                <motion.div
                  key={team.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => setSelected(team)}
                  className="rounded-2xl overflow-hidden border border-red-900/30 cursor-pointer group hover:border-red-700/50 hover:shadow-xl hover:shadow-red-900/20 transition-all duration-500"
                  style={{ background: 'linear-gradient(135deg, #080000 0%, #120000 100%)' }}
                >
                  <div className="relative h-28 overflow-hidden">
                    <img src="/images/team-card.jpg" alt={team.name} className="w-full h-full object-cover opacity-50 transition-transform duration-700 group-hover:scale-110" />
                    <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, transparent, rgba(5,0,0,0.9))' }} />
                    <div className="absolute top-3 right-3">
                      <div className="px-2 py-0.5 rounded-full text-xs font-black text-red-400 border border-red-800/50 bg-red-950/50">
                        #{teams.indexOf(team) + 1}
                      </div>
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="text-white font-black text-base mb-1 group-hover:text-red-400 transition-colors">{team.name}</h3>
                    <p className="text-gray-600 text-xs mb-3 line-clamp-1">{team.description || 'Sem descrição'}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex gap-3">
                        <div className="text-center">
                          <div className="text-red-400 font-black text-sm">{team.points || 0}</div>
                          <div className="text-gray-700 text-xs">Pontos</div>
                        </div>
                        <div className="text-center">
                          <div className="text-green-400 font-black text-sm">{team.wins || 0}</div>
                          <div className="text-gray-700 text-xs">Vitórias</div>
                        </div>
                        <div className="text-center">
                          <div className="text-red-700 font-black text-sm">{team.losses || 0}</div>
                          <div className="text-gray-700 text-xs">Derrotas</div>
                        </div>
                      </div>
                      <div className="text-gray-600 text-xs">{teamPlayers.length} jogadores</div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Team Detail Modal */}
      <AnimatePresence>
        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setSelected(null)} />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-2xl border border-red-900/50"
              style={{ background: 'linear-gradient(135deg, #080000 0%, #150000 100%)' }}
            >
              <div className="relative h-36 overflow-hidden">
                <img src="/images/team-card.jpg" alt={selected.name} className="w-full h-full object-cover opacity-40" />
                <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, transparent, rgba(5,0,0,0.95))' }} />
                <button onClick={() => setSelected(null)} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center text-gray-400 hover:text-white transition-colors">✕</button>
                <div className="absolute bottom-4 left-5">
                  <h2 className="text-white font-black text-xl">{selected.name}</h2>
                </div>
              </div>

              <div className="p-5 space-y-5">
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

                {selected.description && (
                  <div>
                    <div className="text-red-500/70 text-xs font-semibold uppercase tracking-wider mb-2">Sobre</div>
                    <p className="text-gray-400 text-sm">{selected.description}</p>
                  </div>
                )}

                {/* Login info (admin only) */}
                {isAdmin && (
                  <div className="p-3 rounded-xl border border-red-900/30 bg-black/30">
                    <div className="text-red-500/70 text-xs font-semibold uppercase tracking-wider mb-2">Credenciais</div>
                    <div className="flex gap-4 text-sm">
                      <div><span className="text-gray-600">Login: </span><span className="text-white font-mono">{selected.username}</span></div>
                      <div><span className="text-gray-600">Senha: </span><span className="text-white font-mono">{selected.password}</span></div>
                    </div>
                  </div>
                )}

                {/* Players */}
                <div>
                  <div className="text-red-500/70 text-xs font-semibold uppercase tracking-wider mb-3">
                    Jogadores ({getTeamPlayers(selected.id).length})
                  </div>
                  {getTeamPlayers(selected.id).length === 0 ? (
                    <p className="text-gray-700 text-sm text-center py-4">Nenhum jogador nesta equipe</p>
                  ) : (
                    <div className="space-y-2">
                      {getTeamPlayers(selected.id).map(p => (
                        <div key={p.id} className="flex items-center justify-between px-3 py-2 rounded-xl bg-black/20 border border-red-900/20">
                          <div>
                            <div className="text-white font-semibold text-sm">{p.display_name}</div>
                            <div className="text-gray-600 text-xs">@{p.username}</div>
                          </div>
                          <div className="text-red-400 font-bold text-sm">{p.points || 0} pts</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Admin delete */}
                {isAdmin && (
                  <button
                    onClick={() => handleDelete(selected.id)}
                    className="w-full py-2.5 rounded-xl border border-red-900/50 text-red-600 text-sm font-bold hover:bg-red-950/30 hover:text-red-400 transition-all duration-300"
                  >
                    Excluir Equipe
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
