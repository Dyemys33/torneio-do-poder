import { useState } from 'react';
import { motion } from 'framer-motion';

interface AdminLoginProps {
  onLogin: (success: boolean) => void;
  onClose: () => void;
}

export default function AdminLogin({ onLogin, onClose }: AdminLoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    await new Promise(r => setTimeout(r, 800));
    
    if (username === 'adm' && password === 'adm') {
      onLogin(true);
    } else {
      setError('Credenciais inválidas. Tente novamente.');
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ scale: 0.8, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.8, opacity: 0, y: 20 }}
        className="relative w-full max-w-md"
      >
        {/* Glow effect */}
        <div className="absolute inset-0 bg-red-900/20 blur-3xl rounded-3xl" />
        
        <div className="relative rounded-2xl border border-red-900/50 overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #0a0000 0%, #1a0505 100%)' }}>
          
          {/* Header */}
          <div className="relative p-6 pb-4 text-center border-b border-red-900/30">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-red-950/50 border border-red-800/50 flex items-center justify-center">
              <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h2 className="text-xl font-black text-white tracking-wider">ACESSO ADMINISTRATIVO</h2>
            <p className="text-red-500/70 text-sm mt-1">Restrito a administradores</p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="p-6 space-y-4">
            <div>
              <label className="block text-red-400/80 text-xs font-semibold tracking-wider uppercase mb-1.5">
                Nome de usuário
              </label>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-black/50 border border-red-900/40 text-white placeholder-gray-600 focus:outline-none focus:border-red-600 transition-all duration-300"
                placeholder="Digite o nome de usuário"
                required
              />
            </div>
            <div>
              <label className="block text-red-400/80 text-xs font-semibold tracking-wider uppercase mb-1.5">
                Senha
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-black/50 border border-red-900/40 text-white placeholder-gray-600 focus:outline-none focus:border-red-600 transition-all duration-300"
                placeholder="Digite a senha"
                required
              />
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="px-4 py-3 rounded-xl bg-red-950/50 border border-red-800/50 text-red-400 text-sm"
              >
                {error}
              </motion.div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-black text-sm tracking-wider text-white transition-all duration-300 relative overflow-hidden group"
              style={{ background: 'linear-gradient(135deg, #7f0000 0%, #cc0000 100%)' }}
            >
              <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Verificando...
                </div>
              ) : 'ENTRAR'}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
