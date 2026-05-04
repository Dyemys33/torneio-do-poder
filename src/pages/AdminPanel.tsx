import { useState } from 'react';
import { motion } from 'framer-motion';
import { createTournament, createTeam, createPlayer, getTeams, updateTeamPoints, updatePlayerPoints, getPlayers } from '../lib/db';

interface AdminPanelProps {
  initialTab?: string;
}

type Tab = 'tournament' | 'team' | 'player' | 'points';

export default function AdminPanel({ initialTab }: AdminPanelProps) {
  const [tab, setTab] = useState<Tab>((initialTab as Tab) || 'tournament');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Tournament form
  const [tForm, setTForm] = useState({
    name: '', description: '', type: 'team' as 'team' | 'solo',
    max_participants: 8, start_date: new Date().toISOString().split('T')[0],
    prize: '', rules: ''
  });

  // Team form
  const [teamForm, setTeamForm] = useState({ name: '', username: '', password: '', description: '' });

  // Player form
  const [playerForm, setPlayerForm] = useState({
    display_name: '', username: '', password: '', team_id: ''
  });
  const [playerTeams, setPlayerTeams] = useState<any[]>([]);

  // Points form
  const [pointsType, setPointsType] = useState<'team' | 'player'>('team');
  const [pointsEntities, setPointsEntities] = useState<any[]>([]);
  const [pointsForm, setPointsForm] = useState({ entity_id: '', points: 0, wins: 0, losses: 0 });

  const showMsg = (msg: string, isError = false) => {
    if (isError) { setError(msg); setSuccess(''); }
    else { setSuccess(msg); setError(''); }
    setTimeout(() => { setSuccess(''); setError(''); }, 4000);
  };

  const loadTeamsForPlayer = async () => {
    try {
      const t = await getTeams();
      setPlayerTeams(t);
    } catch {}
  };

  const loadPointsEntities = async () => {
    try {
      if (pointsType === 'team') {
        const t = await getTeams();
        setPointsEntities(t);
      } else {
        const p = await getPlayers();
        setPointsEntities(p);
      }
    } catch {}
  };

  const handleCreateTournament = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createTournament(tForm);
      showMsg('Torneio criado com sucesso!');
      setTForm({ name: '', description: '', type: 'team', max_participants: 8, start_date: new Date().toISOString().split('T')[0], prize: '', rules: '' });
    } catch (err: any) {
      showMsg('Erro ao criar torneio: ' + (err?.message || 'Verifique o banco de dados'), true);
    }
    setLoading(false);
  };

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createTeam(teamForm);
      showMsg('Equipe criada com sucesso!');
      setTeamForm({ name: '', username: '', password: '', description: '' });
    } catch (err: any) {
      showMsg('Erro ao criar equipe: ' + (err?.message || 'Username já existe'), true);
    }
    setLoading(false);
  };

  const handleCreatePlayer = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload: any = { ...playerForm };
      if (!payload.team_id) delete payload.team_id;
      await createPlayer(payload);
      showMsg('Jogador registrado com sucesso!');
      setPlayerForm({ display_name: '', username: '', password: '', team_id: '' });
    } catch (err: any) {
      showMsg('Erro ao registrar jogador: ' + (err?.message || 'Username já existe'), true);
    }
    setLoading(false);
  };

  const handleUpdatePoints = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pointsForm.entity_id) { showMsg('Selecione um participante', true); return; }
    setLoading(true);
    try {
      if (pointsType === 'team') {
        await updateTeamPoints(pointsForm.entity_id, pointsForm.points, pointsForm.wins, pointsForm.losses);
      } else {
        await updatePlayerPoints(pointsForm.entity_id, pointsForm.points, pointsForm.wins, pointsForm.losses);
      }
      showMsg('Pontos atualizados com sucesso!');
      setPointsForm({ entity_id: '', points: 0, wins: 0, losses: 0 });
    } catch (err: any) {
      showMsg('Erro: ' + (err?.message || 'Falha ao atualizar'), true);
    }
    setLoading(false);
  };

  const tabConfig = [
    { id: 'tournament', label: 'Criar Torneio' },
    { id: 'team', label: 'Criar Equipe' },
    { id: 'player', label: 'Registrar Jogador' },
    { id: 'points', label: 'Gerenciar Pontos' },
  ] as const;

  const inputClass = "w-full px-4 py-3 rounded-xl bg-black/50 border border-red-900/40 text-white placeholder-gray-600 focus:outline-none focus:border-red-600 transition-all duration-300 text-sm";
  const labelClass = "block text-red-400/80 text-xs font-semibold tracking-wider uppercase mb-1.5";

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 rounded-xl bg-red-950/50 border border-red-800/50 flex items-center justify-center">
            <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div>
            <h1 className="text-3xl font-black text-white">PAINEL ADMIN</h1>
            <div className="w-12 h-0.5 bg-red-600 mt-1 rounded-full" />
          </div>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-8">
          {tabConfig.map(t => (
            <button key={t.id} onClick={() => { setTab(t.id); if (t.id === 'player') loadTeamsForPlayer(); if (t.id === 'points') loadPointsEntities(); }}
              className={`px-4 py-3 rounded-xl text-xs font-black tracking-wider transition-all duration-300 ${tab === t.id ? 'bg-red-900/60 text-red-300 border border-red-700/50' : 'text-gray-600 border border-red-900/20 hover:text-gray-400 hover:border-red-900/40'}`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Feedback */}
        {success && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="mb-4 px-4 py-3 rounded-xl bg-green-950/40 border border-green-800/50 text-green-400 text-sm">
            {success}
          </motion.div>
        )}
        {error && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
            className="mb-4 px-4 py-3 rounded-xl bg-red-950/40 border border-red-800/50 text-red-400 text-sm">
            {error}
          </motion.div>
        )}

        <div className="rounded-2xl border border-red-900/30 overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #080000 0%, #120000 100%)' }}>
          <div className="p-6">

            {/* Create Tournament */}
            {tab === 'tournament' && (
              <form onSubmit={handleCreateTournament} className="space-y-4">
                <h2 className="text-white font-black text-lg mb-5">Criar Novo Torneio</h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Nome do Torneio</label>
                    <input className={inputClass} placeholder="Ex: Copa Pokecombat" value={tForm.name} onChange={e => setTForm(p => ({...p, name: e.target.value}))} required />
                  </div>
                  <div>
                    <label className={labelClass}>Tipo</label>
                    <select className={inputClass} value={tForm.type} onChange={e => setTForm(p => ({...p, type: e.target.value as any}))}>
                      <option value="team">Equipes</option>
                      <option value="solo">Individual (Solo)</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Descrição</label>
                  <textarea className={inputClass} rows={2} placeholder="Descrição do torneio..." value={tForm.description} onChange={e => setTForm(p => ({...p, description: e.target.value}))} />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Máx. Participantes</label>
                    <input type="number" className={inputClass} min={2} max={64} value={tForm.max_participants} onChange={e => setTForm(p => ({...p, max_participants: parseInt(e.target.value)}))} required />
                  </div>
                  <div>
                    <label className={labelClass}>Data de Início</label>
                    <input type="date" className={inputClass} value={tForm.start_date} onChange={e => setTForm(p => ({...p, start_date: e.target.value}))} required />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Prêmio (opcional)</label>
                  <input className={inputClass} placeholder="Ex: 10.000 PokeDollars" value={tForm.prize} onChange={e => setTForm(p => ({...p, prize: e.target.value}))} />
                </div>
                <div>
                  <label className={labelClass}>Regras (opcional)</label>
                  <textarea className={inputClass} rows={3} placeholder="Regras do torneio..." value={tForm.rules} onChange={e => setTForm(p => ({...p, rules: e.target.value}))} />
                </div>
                <button type="submit" disabled={loading}
                  className="w-full py-3 rounded-xl font-black text-sm tracking-wider text-white transition-all duration-300 hover:scale-[1.02] relative overflow-hidden group"
                  style={{ background: 'linear-gradient(135deg, #7f0000 0%, #cc0000 100%)' }}>
                  <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                  {loading ? 'Criando...' : 'CRIAR TORNEIO'}
                </button>
              </form>
            )}

            {/* Create Team */}
            {tab === 'team' && (
              <form onSubmit={handleCreateTeam} className="space-y-4">
                <h2 className="text-white font-black text-lg mb-5">Criar Nova Equipe</h2>
                <div>
                  <label className={labelClass}>Nome da Equipe</label>
                  <input className={inputClass} placeholder="Ex: Team Rocket Elite" value={teamForm.name} onChange={e => setTeamForm(p => ({...p, name: e.target.value}))} required />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Login (username)</label>
                    <input className={inputClass} placeholder="username único" value={teamForm.username} onChange={e => setTeamForm(p => ({...p, username: e.target.value}))} required />
                  </div>
                  <div>
                    <label className={labelClass}>Senha</label>
                    <input type="password" className={inputClass} placeholder="senha da equipe" value={teamForm.password} onChange={e => setTeamForm(p => ({...p, password: e.target.value}))} required />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Descrição (opcional)</label>
                  <textarea className={inputClass} rows={2} placeholder="Sobre a equipe..." value={teamForm.description} onChange={e => setTeamForm(p => ({...p, description: e.target.value}))} />
                </div>
                <button type="submit" disabled={loading}
                  className="w-full py-3 rounded-xl font-black text-sm tracking-wider text-white transition-all duration-300 hover:scale-[1.02] relative overflow-hidden group"
                  style={{ background: 'linear-gradient(135deg, #7f0000 0%, #cc0000 100%)' }}>
                  <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                  {loading ? 'Criando...' : 'CRIAR EQUIPE'}
                </button>
              </form>
            )}

            {/* Register Player */}
            {tab === 'player' && (
              <form onSubmit={handleCreatePlayer} className="space-y-4">
                <h2 className="text-white font-black text-lg mb-5">Registrar Novo Jogador</h2>
                <div>
                  <label className={labelClass}>Nome de Exibição</label>
                  <input className={inputClass} placeholder="Nome visível no ranking" value={playerForm.display_name} onChange={e => setPlayerForm(p => ({...p, display_name: e.target.value}))} required />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Login (username)</label>
                    <input className={inputClass} placeholder="username único" value={playerForm.username} onChange={e => setPlayerForm(p => ({...p, username: e.target.value}))} required />
                  </div>
                  <div>
                    <label className={labelClass}>Senha</label>
                    <input type="password" className={inputClass} placeholder="senha do jogador" value={playerForm.password} onChange={e => setPlayerForm(p => ({...p, password: e.target.value}))} required />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Equipe (opcional)</label>
                  <select className={inputClass} value={playerForm.team_id} onChange={e => setPlayerForm(p => ({...p, team_id: e.target.value}))}>
                    <option value="">Sem equipe</option>
                    {playerTeams.map((t: any) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <button type="submit" disabled={loading}
                  className="w-full py-3 rounded-xl font-black text-sm tracking-wider text-white transition-all duration-300 hover:scale-[1.02] relative overflow-hidden group"
                  style={{ background: 'linear-gradient(135deg, #7f0000 0%, #cc0000 100%)' }}>
                  <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                  {loading ? 'Registrando...' : 'REGISTRAR JOGADOR'}
                </button>
              </form>
            )}

            {/* Manage Points */}
            {tab === 'points' && (
              <form onSubmit={handleUpdatePoints} className="space-y-4">
                <h2 className="text-white font-black text-lg mb-5">Gerenciar Pontos</h2>
                <div>
                  <label className={labelClass}>Tipo</label>
                  <div className="flex rounded-xl overflow-hidden border border-red-900/30 mb-4">
                    {(['team', 'player'] as const).map(t => (
                      <button key={t} type="button" onClick={() => { setPointsType(t); setPointsForm(p => ({...p, entity_id: ''})); loadPointsEntities(); }}
                        className={`flex-1 py-2.5 text-xs font-bold tracking-wider transition-all duration-200 ${pointsType === t ? 'bg-red-900/60 text-red-300' : 'text-gray-600 hover:text-gray-400'}`}>
                        {t === 'team' ? 'EQUIPE' : 'JOGADOR'}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Selecionar {pointsType === 'team' ? 'Equipe' : 'Jogador'}</label>
                  <select className={inputClass} value={pointsForm.entity_id} onChange={e => {
                    const id = e.target.value;
                    const entity = pointsEntities.find(x => x.id === id);
                    setPointsForm(p => ({ ...p, entity_id: id, points: entity?.points || 0, wins: entity?.wins || 0, losses: entity?.losses || 0 }));
                  }} required>
                    <option value="">Selecionar...</option>
                    {pointsEntities.map((e: any) => (
                      <option key={e.id} value={e.id}>{pointsType === 'team' ? e.name : e.display_name}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className={labelClass}>Pontos</label>
                    <input type="number" className={inputClass} value={pointsForm.points} onChange={e => setPointsForm(p => ({...p, points: parseInt(e.target.value) || 0}))} />
                  </div>
                  <div>
                    <label className={labelClass}>Vitórias</label>
                    <input type="number" className={inputClass} min={0} value={pointsForm.wins} onChange={e => setPointsForm(p => ({...p, wins: parseInt(e.target.value) || 0}))} />
                  </div>
                  <div>
                    <label className={labelClass}>Derrotas</label>
                    <input type="number" className={inputClass} min={0} value={pointsForm.losses} onChange={e => setPointsForm(p => ({...p, losses: parseInt(e.target.value) || 0}))} />
                  </div>
                </div>
                <button type="submit" disabled={loading}
                  className="w-full py-3 rounded-xl font-black text-sm tracking-wider text-white transition-all duration-300 hover:scale-[1.02] relative overflow-hidden group"
                  style={{ background: 'linear-gradient(135deg, #7f0000 0%, #cc0000 100%)' }}>
                  <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                  {loading ? 'Salvando...' : 'ATUALIZAR PONTOS'}
                </button>
              </form>
            )}

          </div>
        </div>

        {/* DB Setup notice */}
        <div className="mt-6 p-4 rounded-2xl border border-red-900/20 bg-red-950/10">
          <div className="text-red-500/70 text-xs font-semibold uppercase tracking-wider mb-2">Configuração do Banco</div>
          <p className="text-gray-600 text-xs leading-relaxed">
            Para o sistema funcionar, acesse o{' '}
            <a href="https://supabase.com/dashboard/project/ywnysemaqsvktaanshqb/editor" target="_blank" rel="noopener noreferrer" className="text-red-500 hover:text-red-400 underline">
              Editor SQL do Supabase
            </a>
            {' '}e execute o script de criação de tabelas. As tabelas necessárias são: tournaments, teams, players, tournament_participants, classifications.
          </p>
        </div>
      </div>
    </div>
  );
}
