import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { getTournaments, getTeams, getPlayers } from '../lib/db';

interface HomeProps {
  setCurrentPage: (page: string) => void;
}

export default function Home({ setCurrentPage }: HomeProps) {
  const [stats, setStats] = useState({ tournaments: 0, teams: 0, players: 0, active: 0 });
  const [recentTournaments, setRecentTournaments] = useState<any[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const [t, tm, pl] = await Promise.all([getTournaments(), getTeams(), getPlayers()]);
        setStats({
          tournaments: t.length,
          teams: tm.length,
          players: pl.length,
          active: t.filter((x: any) => x.status === 'active').length,
        });
        setRecentTournaments(t.slice(0, 3));
      } catch {}
    };
    load();
  }, []);

  const statusLabel: Record<string, string> = {
    pending: 'Aguardando',
    active: 'Em andamento',
    finished: 'Finalizado',
  };
  const statusColor: Record<string, string> = {
    pending: 'text-yellow-400 border-yellow-800 bg-yellow-950/30',
    active: 'text-green-400 border-green-800 bg-green-950/30',
    finished: 'text-gray-400 border-gray-700 bg-gray-950/30',
  };

  return (
    <div className="min-h-screen pt-16">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-10">
          <img src="/images/hero-bg.jpg" alt="Hero" className="w-full h-full object-cover opacity-30" />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(5,0,0,0.4) 0%, rgba(5,0,0,0.7) 50%, rgba(5,0,0,1) 100%)' }} />
        </div>

        <div className="relative z-20 text-center px-4 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-red-800/50 bg-red-950/30 mb-6">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-red-400 text-xs font-bold tracking-widest uppercase">Server Pokemon • Minecraft PE</span>
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-5xl sm:text-7xl font-black text-white mb-4 leading-none"
          >
            POKECRAFT
            <span className="block text-transparent bg-clip-text"
              style={{ backgroundImage: 'linear-gradient(135deg, #ff0000, #cc0000, #ff4444)' }}>
              TOURNAMENTS
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-gray-400 text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            A plataforma definitiva para gerenciar torneios de Pokemon no Minecraft PE.
            Crie torneios, gerencie equipes e acompanhe as classificações em tempo real.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-wrap gap-4 justify-center"
          >
            <button
              onClick={() => setCurrentPage('tournaments')}
              className="px-8 py-4 rounded-xl font-black text-sm tracking-wider text-white transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-red-900/50 relative overflow-hidden group"
              style={{ background: 'linear-gradient(135deg, #7f0000 0%, #cc0000 100%)' }}
            >
              <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              VER TORNEIOS
            </button>
            <button
              onClick={() => setCurrentPage('rankings')}
              className="px-8 py-4 rounded-xl font-black text-sm tracking-wider text-red-400 border border-red-800/50 hover:bg-red-950/30 hover:border-red-600 transition-all duration-300 hover:scale-105"
            >
              CLASSIFICAÇÕES
            </button>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20"
        >
          <div className="w-6 h-10 rounded-full border-2 border-red-800/50 flex items-start justify-center p-1.5">
            <div className="w-1 h-2 rounded-full bg-red-500 animate-pulse" />
          </div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="relative z-10 py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Torneios Criados', value: stats.tournaments, icon: '🏆' },
              { label: 'Torneios Ativos', value: stats.active, icon: '⚡' },
              { label: 'Equipes Registradas', value: stats.teams, icon: '🛡' },
              { label: 'Jogadores', value: stats.players, icon: '👤' },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="rounded-2xl p-6 border border-red-900/30 text-center group hover:border-red-700/50 transition-all duration-500"
                style={{ background: 'linear-gradient(135deg, #080000 0%, #120000 100%)' }}
              >
                <div className="text-3xl mb-2">{stat.icon}</div>
                <div className="text-3xl font-black text-red-500 mb-1">{stat.value}</div>
                <div className="text-gray-500 text-xs font-semibold tracking-wider uppercase">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-black text-white mb-3">RECURSOS DO SISTEMA</h2>
            <div className="w-16 h-0.5 bg-red-600 mx-auto rounded-full" />
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                title: 'Torneios em Equipe',
                desc: 'Crie torneios para equipes com gerenciamento completo de partidas, pontos e classificações.',
                img: '/images/team-card.jpg',
                action: () => setCurrentPage('tournaments'),
              },
              {
                title: 'Torneios Individuais',
                desc: 'Registre jogadores em torneios solos e acompanhe cada batalha individualmente.',
                img: '/images/solo-card.jpg',
                action: () => setCurrentPage('tournaments'),
              },
              {
                title: 'Classificação Global',
                desc: 'Veja as rankings gerais de equipes e jogadores com pontuação em tempo real.',
                img: '/images/ranking-bg.jpg',
                action: () => setCurrentPage('rankings'),
              },
            ].map((feat, i) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                onClick={feat.action}
                className="rounded-2xl overflow-hidden border border-red-900/30 cursor-pointer group hover:border-red-700/50 hover:shadow-xl hover:shadow-red-900/20 transition-all duration-500"
              >
                <div className="relative h-40 overflow-hidden">
                  <img src={feat.img} alt={feat.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, transparent 0%, rgba(5,0,0,0.8) 100%)' }} />
                </div>
                <div className="p-5" style={{ background: 'linear-gradient(135deg, #080000 0%, #120000 100%)' }}>
                  <h3 className="text-white font-black text-lg mb-2 group-hover:text-red-400 transition-colors duration-300">{feat.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{feat.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Tournaments */}
      {recentTournaments.length > 0 && (
        <section className="relative z-10 py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="flex items-center justify-between mb-8"
            >
              <div>
                <h2 className="text-2xl font-black text-white">TORNEIOS RECENTES</h2>
                <div className="w-12 h-0.5 bg-red-600 mt-2 rounded-full" />
              </div>
              <button onClick={() => setCurrentPage('tournaments')} className="text-red-500 text-sm font-semibold hover:text-red-400 transition-colors">
                Ver todos →
              </button>
            </motion.div>

            <div className="space-y-3">
              {recentTournaments.map((t, i) => (
                <motion.div
                  key={t.id}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  onClick={() => setCurrentPage('tournaments')}
                  className="flex items-center justify-between p-4 rounded-xl border border-red-900/30 cursor-pointer hover:border-red-700/50 hover:bg-red-950/10 transition-all duration-300"
                  style={{ background: 'rgba(10,0,0,0.5)' }}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
                      style={{ background: 'linear-gradient(135deg, #1a0000, #330000)' }}>
                      {t.type === 'team' ? '🛡' : '⚔'}
                    </div>
                    <div>
                      <div className="text-white font-bold text-sm">{t.name}</div>
                      <div className="text-gray-600 text-xs">{t.type === 'team' ? 'Equipes' : 'Individual'} • {t.max_participants} participantes</div>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusColor[t.status] || statusColor.pending}`}>
                    {statusLabel[t.status] || t.status}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
