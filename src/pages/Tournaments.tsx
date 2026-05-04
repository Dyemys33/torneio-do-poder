import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getTournaments, getTournamentParticipants, addParticipant, removeParticipant, updateParticipantPoints, getTeams, getPlayers, updateTournament } from '../lib/db';

interface TournamentsProps {
  isAdmin: boolean;
  onOpenCreate?: () => void;
}

export default function Tournaments({ isAdmin, onOpenCreate }: TournamentsProps) {
  const [tournaments, setTournaments] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [participants, setParticipants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'team' | 'solo'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'active' | 'finished'>('all');
  const [addingParticipant, setAddingParticipant] = useState(false);
  const [teams, setTeams] = useState<any[]>([]);
  const [players, setPlayers] = useState<any[]>([]);
  const [selectedAdd, setSelectedAdd] = useState('');
  const [editPoints, setEditPoints] = useState<Record<string, number>>({});
  const [savingPoints, setSavingPoints] = useState<string | null>(null);
  const [winnerModal, setWinnerModal] = useState(false);
  const [selectedWinner, setSelectedWinner] = useState('');

  useEffect(() => {
    loadTournaments();
  }, []);

  const loadTournaments = async () => {
    setLoading(true);
    try {
      const data = await getTournaments();
      setTournaments(data);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const openTournament = async (t: any) => {
    setSelected(t);
    try {
      const data = await getTournamentParticipants(t.id);
      setParticipants(data);
      const pts: Record<string, number> = {};
      data.forEach((p: any) => { pts[p.id] = p.points; });
      setEditPoints(pts);
      if (t.type === 'team') {
        const ts = await getTeams();
        setTeams(ts);
      } else {
        const ps = await getPlayers();
        setPlayers(ps);
      }
    } catch {}
  };

  const handleAddParticipant = async () => {
    if (!selected || !selectedAdd) return;
    try {
      const payload: any = { tournament_id: selected.id };
      if (selected.type === 'team') payload.team_id = selectedAdd;
      else payload.player_id = selectedAdd;
      await addParticipant(payload);
      const data = await getTournamentParticipants(selected.id);
      setParticipants(data);
      const pts: Record<string, number> = {};
      data.forEach((p: any) => { pts[p.id] = p.points; });
      setEditPoints(pts);
      setSelectedAdd('');
      setAddingParticipant(false);
    } catch (e: any) {
      alert('Erro ao adicionar: ' + (e?.message || 'Já registrado'));
    }
  };

  const handleRemoveParticipant = async (id: string) => {
    if (!confirm('Remover este participante?')) return;
    try {
      await removeParticipant(id);
      setParticipants(prev => prev.filter(p => p.id !== id));
    } catch {}
  };

  const handleSavePoints = async (pid: string) => {
    setSavingPoints(pid);
    try {
      await updateParticipantPoints(pid, editPoints[pid] ?? 0);
      setParticipants(prev => prev.map(p => p.id === pid ? { ...p, points: editPoints[pid] } : p));
    } catch (e: any) {
      alert('Erro: ' + e?.message);
    }
    setSavingPoints(null);
  };

  const handleStatusChange = async (status: 'pending' | 'active' | 'finished') => {
    if (!selected) return;
    try {
      await updateTournament(selected.id, { status });
      setSelected({ ...selected, status });
      setTournaments(prev => prev.map(t => t.id === selected.id ? { ...t, status } : t));
    } catch {}
  };

  const handleSetWinner = async () => {
    if (!selected || !selectedWinner) return;
    try {
      await updateTournament(selected.id, { winner_id: selectedWinner, status: 'finished', end_date: new Date().toISOString().split('T')[0] });
      setSelected({ ...selected, winner_id: selectedWinner, status: 'finished' });
      setTournaments(prev => prev.map(t => t.id === selected.id ? { ...t, winner_id: selectedWinner, status: 'finished' } : t));
      setWinnerModal(false);
    } catch {}
  };

  const filtered = tournaments.filter(t => {
    const typeOk = filter === 'all' || (filter === 'team' ? t.type === 'team' : t.type === 'solo');
    const statusOk = statusFilter === 'all' || t.status === statusFilter;
    return typeOk && statusOk;
  });

  const statusLabel: Record<string, string> = { pending: 'Aguardando', active: 'Em andamento', finished: 'Finalizado' };
  const statusColor: Record<string, string> = {
    pending: 'text-yellow-400 border-yellow-800/50 bg-yellow-950/30',
    active: 'text-green-400 border-green-800/50 bg-green-950/30',
    finished: 'text-gray-400 border-gray-700/50 bg-gray-950/30',
  };

  const getParticipantName = (p: any) => {
    if (p.teams) return p.teams.name;
    if (p.players) return p.players.display_name;
    return 'Desconhecido';
  };

  const getWinnerName = () => {
    if (!selected?.winner_id) return null;
    const p = participants.find(p => p.team_id === selected.winner_id || p.player_id === selected.winner_id);
    return p ? getParticipantName(p) : 'Desconhecido';
  };

  const availableToAdd = selected?.type === 'team'
    ? teams.filter(t => !participants.some(p => p.team_id === t.id))
    : players.filter(p => !participants.some(par => par.player_id === p.id));

  const sortedParticipants = [...participants].sort((a, b) => (b.points || 0) - (a.points || 0));

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-black text-white">TORNEIOS</h1>
            <div className="w-12 h-0.5 bg-red-600 mt-2 rounded-full" />
          </div>
          {isAdmin && (
            <button
              onClick={onOpenCreate}
              className="px-6 py-3 rounded-xl font-black text-sm tracking-wider text-white transition-all duration-300 hover:scale-105 relative overflow-hidden group"
              style={{ background: 'linear-gradient(135deg, #7f0000 0%, #cc0000 100%)' }}
            >
              <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
              + CRIAR TORNEIO
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          <div className="flex rounded-xl overflow-hidden border border-red-900/30">
            {(['all', 'team', 'solo'] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-4 py-2 text-xs font-bold tracking-wider transition-all duration-200 ${filter === f ? 'bg-red-900/60 text-red-300' : 'text-gray-500 hover:text-gray-300'}`}>
                {f === 'all' ? 'TODOS' : f === 'team' ? 'EQUIPES' : 'SOLO'}
              </button>
            ))}
          </div>
          <div className="flex rounded-xl overflow-hidden border border-red-900/30">
            {(['all', 'pending', 'active', 'finished'] as const).map(f => (
              <button key={f} onClick={() => setStatusFilter(f)}
                className={`px-4 py-2 text-xs font-bold tracking-wider transition-all duration-200 ${statusFilter === f ? 'bg-red-900/60 text-red-300' : 'text-gray-500 hover:text-gray-300'}`}>
                {f === 'all' ? 'TODOS' : statusLabel[f]}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-red-900 border-t-red-500 rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-gray-700 text-6xl mb-4">🏆</div>
            <p className="text-gray-600 font-semibold">Nenhum torneio encontrado</p>
            {isAdmin && <p className="text-gray-700 text-sm mt-2">Clique em "Criar Torneio" para começar</p>}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((t, i) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => openTournament(t)}
                className="rounded-2xl overflow-hidden border border-red-900/30 cursor-pointer group hover:border-red-700/50 hover:shadow-xl hover:shadow-red-900/20 transition-all duration-500"
                style={{ background: 'linear-gradient(135deg, #080000 0%, #120000 100%)' }}
              >
                <div className="relative h-32 overflow-hidden">
                  <img
                    src={t.type === 'team' ? '/images/team-card.jpg' : '/images/solo-card.jpg'}
                    alt={t.name}
                    className="w-full h-full object-cover opacity-60 transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, transparent, rgba(5,0,0,0.9))' }} />
                  <div className="absolute top-3 right-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${statusColor[t.status]}`}>
                      {statusLabel[t.status]}
                    </span>
                  </div>
                  {t.winner_id && (
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold border border-yellow-600/50 bg-yellow-950/40 text-yellow-400">
                        Finalizado
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="text-white font-black text-base mb-1 group-hover:text-red-400 transition-colors duration-300 line-clamp-1">{t.name}</h3>
                  <p className="text-gray-600 text-xs line-clamp-2 mb-3">{t.description || 'Sem descrição'}</p>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-600">{t.type === 'team' ? 'Equipes' : 'Individual'} • Máx {t.max_participants}</span>
                    <span className="text-red-600">{new Date(t.start_date).toLocaleDateString('pt-BR')}</span>
                  </div>
                  {t.prize && (
                    <div className="mt-3 px-3 py-1.5 rounded-lg bg-red-950/30 border border-red-900/30">
                      <span className="text-yellow-500/80 text-xs font-semibold">Prêmio: {t.prize}</span>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Tournament Detail Modal */}
      <AnimatePresence>
        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setSelected(null)} />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-red-900/50"
              style={{ background: 'linear-gradient(135deg, #080000 0%, #150000 100%)' }}
            >
              {/* Header img */}
              <div className="relative h-40 overflow-hidden">
                <img
                  src={selected.type === 'team' ? '/images/team-card.jpg' : '/images/solo-card.jpg'}
                  alt={selected.name}
                  className="w-full h-full object-cover opacity-50"
                />
                <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, transparent, rgba(5,0,0,0.9))' }} />
                <button onClick={() => setSelected(null)} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center text-gray-400 hover:text-white transition-colors">
                  ✕
                </button>
                <div className="absolute bottom-4 left-6">
                  <h2 className="text-white font-black text-xl">{selected.name}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold border ${statusColor[selected.status]}`}>
                      {statusLabel[selected.status]}
                    </span>
                    <span className="text-gray-500 text-xs">{selected.type === 'team' ? 'Equipes' : 'Individual'}</span>
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {/* Info grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {[
                    { label: 'Início', value: new Date(selected.start_date).toLocaleDateString('pt-BR') },
                    { label: 'Max Participantes', value: selected.max_participants },
                    { label: 'Participantes', value: participants.length },
                    ...(selected.prize ? [{ label: 'Prêmio', value: selected.prize }] : []),
                  ].map(info => (
                    <div key={info.label} className="p-3 rounded-xl border border-red-900/30 bg-black/30">
                      <div className="text-gray-600 text-xs mb-0.5">{info.label}</div>
                      <div className="text-white font-bold text-sm">{info.value}</div>
                    </div>
                  ))}
                </div>

                {/* Description / Rules */}
                {(selected.description || selected.rules) && (
                  <div className="space-y-3">
                    {selected.description && (
                      <div>
                        <div className="text-red-500/70 text-xs font-semibold uppercase tracking-wider mb-1">Descrição</div>
                        <p className="text-gray-400 text-sm">{selected.description}</p>
                      </div>
                    )}
                    {selected.rules && (
                      <div>
                        <div className="text-red-500/70 text-xs font-semibold uppercase tracking-wider mb-1">Regras</div>
                        <p className="text-gray-400 text-sm whitespace-pre-wrap">{selected.rules}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Winner */}
                {selected.winner_id && (
                  <div className="p-4 rounded-xl border border-yellow-800/50 bg-yellow-950/20 flex items-center gap-3">
                    <div className="text-2xl">🏆</div>
                    <div>
                      <div className="text-yellow-500/80 text-xs font-semibold uppercase">Campeão</div>
                      <div className="text-yellow-400 font-black text-lg">{getWinnerName()}</div>
                    </div>
                  </div>
                )}

                {/* Admin controls */}
                {isAdmin && (
                  <div className="space-y-3">
                    <div className="text-red-500/70 text-xs font-semibold uppercase tracking-wider">Controles Admin</div>
                    <div className="flex flex-wrap gap-2">
                      {(['pending', 'active', 'finished'] as const).map(s => (
                        <button key={s} onClick={() => handleStatusChange(s)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all duration-200 ${selected.status === s ? statusColor[s] : 'border-gray-800 text-gray-600 hover:border-gray-600 hover:text-gray-400'}`}>
                          {statusLabel[s]}
                        </button>
                      ))}
                      {participants.length > 0 && (
                        <button onClick={() => setWinnerModal(true)}
                          className="px-3 py-1.5 rounded-lg text-xs font-bold border border-yellow-800/50 text-yellow-500 hover:bg-yellow-950/30 transition-all duration-200">
                          Definir Vencedor
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Participants / Classifications */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-red-500/70 text-xs font-semibold uppercase tracking-wider">
                      Classificação ({participants.length}/{selected.max_participants})
                    </div>
                    {isAdmin && participants.length < selected.max_participants && (
                      <button
                        onClick={() => setAddingParticipant(!addingParticipant)}
                        className="px-3 py-1 rounded-lg text-xs font-bold text-red-400 border border-red-800/50 hover:bg-red-950/30 transition-all"
                      >
                        + Adicionar
                      </button>
                    )}
                  </div>

                  {/* Add participant form */}
                  {isAdmin && addingParticipant && (
                    <div className="flex gap-2 mb-4">
                      <select
                        value={selectedAdd}
                        onChange={e => setSelectedAdd(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-xl bg-black/50 border border-red-900/40 text-white text-sm focus:outline-none focus:border-red-600"
                      >
                        <option value="">Selecionar {selected.type === 'team' ? 'equipe' : 'jogador'}...</option>
                        {availableToAdd.map((item: any) => (
                          <option key={item.id} value={item.id}>
                            {selected.type === 'team' ? item.name : item.display_name}
                          </option>
                        ))}
                      </select>
                      <button onClick={handleAddParticipant}
                        className="px-4 py-2 rounded-xl bg-red-900/60 text-red-300 text-sm font-bold hover:bg-red-800/60 transition-colors">
                        OK
                      </button>
                    </div>
                  )}

                  {/* Participants list */}
                  <div className="space-y-2">
                    {sortedParticipants.length === 0 ? (
                      <p className="text-gray-700 text-sm text-center py-6">Nenhum participante ainda</p>
                    ) : sortedParticipants.map((p, idx) => (
                      <div key={p.id} className="flex items-center gap-3 p-3 rounded-xl border border-red-900/20 bg-black/20">
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                          idx === 0 ? 'bg-yellow-900/50 text-yellow-400 border border-yellow-700/50' :
                          idx === 1 ? 'bg-gray-800/50 text-gray-300 border border-gray-600/50' :
                          idx === 2 ? 'bg-orange-900/50 text-orange-400 border border-orange-700/50' :
                          'bg-red-950/30 text-gray-500 border border-red-900/20'
                        }`}>
                          {idx + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-white font-semibold text-sm truncate">{getParticipantName(p)}</div>
                        </div>
                        {isAdmin ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              value={editPoints[p.id] ?? p.points}
                              onChange={e => setEditPoints(prev => ({ ...prev, [p.id]: parseInt(e.target.value) || 0 }))}
                              className="w-16 px-2 py-1 rounded-lg bg-black/50 border border-red-900/40 text-white text-xs text-center focus:outline-none focus:border-red-600"
                            />
                            <button
                              onClick={() => handleSavePoints(p.id)}
                              disabled={savingPoints === p.id}
                              className="px-2 py-1 rounded-lg bg-red-900/50 text-red-300 text-xs font-bold hover:bg-red-800/50 transition-colors"
                            >
                              {savingPoints === p.id ? '...' : 'pts'}
                            </button>
                            <button onClick={() => handleRemoveParticipant(p.id)}
                              className="w-6 h-6 flex items-center justify-center rounded-lg text-gray-600 hover:text-red-400 hover:bg-red-950/30 transition-all text-xs">
                              ✕
                            </button>
                          </div>
                        ) : (
                          <div className="text-red-400 font-black text-sm">{p.points || 0} pts</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Winner Modal */}
      {winnerModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80" onClick={() => setWinnerModal(false)} />
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative w-full max-w-sm rounded-2xl border border-yellow-900/50 p-6"
            style={{ background: 'linear-gradient(135deg, #080000, #150a00)' }}
          >
            <h3 className="text-white font-black text-lg mb-4">Definir Vencedor</h3>
            <select
              value={selectedWinner}
              onChange={e => setSelectedWinner(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-black/50 border border-yellow-900/40 text-white text-sm mb-4 focus:outline-none"
            >
              <option value="">Selecionar vencedor...</option>
              {participants.map(p => (
                <option key={p.id} value={p.team_id || p.player_id}>{getParticipantName(p)}</option>
              ))}
            </select>
            <div className="flex gap-3">
              <button onClick={() => setWinnerModal(false)} className="flex-1 py-2 rounded-xl border border-gray-800 text-gray-500 text-sm hover:border-gray-700 transition-colors">Cancelar</button>
              <button onClick={handleSetWinner} className="flex-1 py-2 rounded-xl bg-yellow-900/50 text-yellow-400 text-sm font-bold hover:bg-yellow-900/70 transition-colors">Confirmar</button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
