import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getTeams, getPlayers } from '../lib/db';

export default function Rankings() {
  const [teams, setTeams] = useState<any[]>([]);
  const [players, setPlayers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'teams' | 'players'>('teams');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [t, p] = await Promise.all([getTeams(), getPlayers()]);
        setTeams([...t].sort((a, b) => (b.points || 0) - (a.points || 0)));
        setPlayers([...p].sort((a, b) => (b.points || 0) - (a.points || 0)));
      } catch {}
      setLoading(false);
    };
    load();
  }, []);

  const topEntries = tab === 'teams' ? teams : players;

  const medalColor = (idx: number) => {
    if (idx === 0) return { bg: 'from-yellow-900/40 to-yellow-950/20', border: 'border-yellow-700/40', rank: 'text-yellow-400', badge: 'bg-yellow-900/50 border-yellow-700/50 text-yellow-300' };
    if (idx === 1) return { bg: 'from-gray-700/20 to-gray-900/10', border: 'border-gray-600/40', rank: 'text-gray-300', badge: 'bg-gray-800/50 border-gray-600/50 text-gray-300' };
    if (idx === 2) return { bg: 'from-orange-900/30 to-orange-950/10', border: 'border-orange-800/40', rank: 'text-orange-400', badge: 'bg-orange-900/40 border-orange-800/50 text-orange-400' };
    return { bg: 'from-red-950/10 to-black/10', border: 'border-red-900/20', rank: 'text-gray-500', badge: 'bg-red-950/20 border-red-900/30 text-gray-500' };
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="relative inline-block mb-4">
              <img src="/images/ranking-bg.jpg" alt="Rankings" className="w-full h-36 object-cover rounded-2xl opacity-40" />
              <div className="absolute inset-0 rounded-2xl" style={{ background: 'linear-gradient(to bottom, transparent, rgba(5,0,0,0.95))' }} />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <h1 className="text-4xl font-black text-white">CLASSIFICAÇÕES</h1>
                <div className="w-16 h-0.5 bg-red-600 mt-2 rounded-full" />
              </div>
            </div>
          </motion.div>

          {/* Tabs */}
          <div className="inline-flex rounded-2xl border border-red-900/30 overflow-hidden">
            {(['teams', 'players'] as const).map(t => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-8 py-3 text-sm font-black tracking-wider transition-all duration-300 ${tab === t ? 'bg-red-900/60 text-red-300' : 'text-gray-600 hover:text-gray-400 hover:bg-red-950/20'}`}>
                {t === 'teams' ? 'EQUIPES' : 'JOGADORES'}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-red-900 border-t-red-500 rounded-full animate-spin" />
          </div>
        ) : topEntries.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-gray-700 text-6xl mb-4">📊</div>
            <p className="text-gray-600 font-semibold">Nenhuma classificação disponível</p>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Top 3 podium */}
            {topEntries.length >= 3 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-3 gap-3 mb-6"
              >
                {/* 2nd */}
                <div className="flex flex-col items-center pt-4">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black mb-2 border-2 border-gray-600/40 bg-gradient-to-br from-gray-800/40 to-gray-900/20">
                    <span className="text-gray-300">{(tab === 'teams' ? topEntries[1].name : topEntries[1].display_name)?.[0]?.toUpperCase()}</span>
                  </div>
                  <div className="text-gray-300 font-bold text-sm text-center truncate w-full px-1">
                    {tab === 'teams' ? topEntries[1].name : topEntries[1].display_name}
                  </div>
                  <div className="text-gray-500 text-xs">{topEntries[1].points || 0} pts</div>
                  <div className="mt-2 w-full h-16 rounded-xl border border-gray-700/30 bg-gray-800/10 flex items-center justify-center">
                    <span className="text-gray-400 font-black text-xl">2</span>
                  </div>
                </div>
                {/* 1st */}
                <div className="flex flex-col items-center">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black mb-2 border-2 border-yellow-700/50 bg-gradient-to-br from-yellow-900/40 to-yellow-950/20">
                      <span className="text-yellow-400">{(tab === 'teams' ? topEntries[0].name : topEntries[0].display_name)?.[0]?.toUpperCase()}</span>
                    </div>
                    <div className="absolute -top-3 -right-2 text-base">👑</div>
                  </div>
                  <div className="text-yellow-400 font-black text-sm text-center truncate w-full px-1">
                    {tab === 'teams' ? topEntries[0].name : topEntries[0].display_name}
                  </div>
                  <div className="text-yellow-600 text-xs">{topEntries[0].points || 0} pts</div>
                  <div className="mt-2 w-full h-24 rounded-xl border border-yellow-700/30 bg-yellow-900/10 flex items-center justify-center">
                    <span className="text-yellow-400 font-black text-2xl">1</span>
                  </div>
                </div>
                {/* 3rd */}
                <div className="flex flex-col items-center pt-6">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black mb-2 border-2 border-orange-800/40 bg-gradient-to-br from-orange-900/30 to-orange-950/10">
                    <span className="text-orange-400">{(tab === 'teams' ? topEntries[2].name : topEntries[2].display_name)?.[0]?.toUpperCase()}</span>
                  </div>
                  <div className="text-orange-400 font-bold text-sm text-center truncate w-full px-1">
                    {tab === 'teams' ? topEntries[2].name : topEntries[2].display_name}
                  </div>
                  <div className="text-orange-600 text-xs">{topEntries[2].points || 0} pts</div>
                  <div className="mt-2 w-full h-10 rounded-xl border border-orange-800/30 bg-orange-900/10 flex items-center justify-center">
                    <span className="text-orange-400 font-black text-lg">3</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Full list */}
            {topEntries.map((entry, i) => {
              const colors = medalColor(i);
              const name = tab === 'teams' ? entry.name : entry.display_name;
              const subtitle = tab === 'teams'
                ? `${entry.wins || 0}V - ${entry.losses || 0}D`
                : entry.teams?.name || 'Sem equipe';

              return (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className={`flex items-center gap-4 p-4 rounded-2xl border bg-gradient-to-r ${colors.bg} ${colors.border} transition-all duration-300 hover:scale-[1.01]`}
                >
                  {/* Rank badge */}
                  <div className={`w-10 h-10 shrink-0 rounded-xl border flex items-center justify-center font-black text-base ${colors.badge}`}>
                    {i + 1}
                  </div>

                  {/* Avatar */}
                  <div className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center font-black text-base border ${colors.border}`}
                    style={{ background: 'rgba(10,0,0,0.5)' }}>
                    <span className={colors.rank}>{name?.[0]?.toUpperCase()}</span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="text-white font-black text-sm truncate">{name}</div>
                    <div className="text-gray-600 text-xs">{subtitle}</div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className={`font-black text-lg ${colors.rank}`}>{entry.points || 0}</div>
                    <div className="text-gray-700 text-xs">pontos</div>
                  </div>

                  {/* Win rate bar */}
                  {(entry.wins || entry.losses) ? (
                    <div className="hidden sm:block w-20">
                      <div className="text-gray-700 text-xs mb-1 text-right">
                        {entry.wins + entry.losses > 0 ? Math.round((entry.wins / (entry.wins + entry.losses)) * 100) : 0}% WR
                      </div>
                      <div className="h-1.5 rounded-full bg-red-950/50 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-red-700 to-red-500"
                          style={{ width: `${entry.wins + entry.losses > 0 ? Math.round((entry.wins / (entry.wins + entry.losses)) * 100) : 0}%` }}
                        />
                      </div>
                    </div>
                  ) : null}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
