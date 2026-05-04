import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ThreeBackground from './components/ThreeBackground';
import Navbar from './components/Navbar';
import AdminLogin from './components/AdminLogin';
import DBSetupModal from './components/DBSetupModal';
import Home from './pages/Home';
import Tournaments from './pages/Tournaments';
import Teams from './pages/Teams';
import Players from './pages/Players';
import Rankings from './pages/Rankings';
import AdminPanel from './pages/AdminPanel';
import { initializeDatabase } from './lib/db';

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showDBSetup, setShowDBSetup] = useState(false);
  const [dbError, setDbError] = useState(false);
  const [dbChecked, setDbChecked] = useState(false);

  useEffect(() => {
    const checkDB = async () => {
      try {
        const results = await initializeDatabase();
        const hasError = Object.values(results).some(v => !v);
        if (hasError) {
          setDbError(true);
          setShowDBSetup(true);
        }
      } catch {
        setDbError(true);
        setShowDBSetup(true);
      }
      setDbChecked(true);
    };
    checkDB();
  }, []);

  const handleAdminLogin = (success: boolean) => {
    if (success) {
      setIsAdmin(true);
      setShowAdminLogin(false);
      setCurrentPage('admin');
    }
  };

  const pages: Record<string, React.ReactElement> = {
    home: <Home setCurrentPage={setCurrentPage} />,
    tournaments: (
      <Tournaments
        isAdmin={isAdmin}
        onOpenCreate={() => { setCurrentPage('admin'); }}
      />
    ),
    teams: (
      <Teams
        isAdmin={isAdmin}
        onOpenCreateTeam={() => { setCurrentPage('admin'); }}
      />
    ),
    players: (
      <Players
        isAdmin={isAdmin}
        onOpenCreatePlayer={() => { setCurrentPage('admin'); }}
      />
    ),
    rankings: <Rankings />,
    admin: isAdmin ? <AdminPanel /> : <Home setCurrentPage={setCurrentPage} />,
  };

  return (
    <div className="min-h-screen" style={{ background: '#050000' }}>
      {/* 3D Background */}
      <ThreeBackground />

      {/* Navbar */}
      <Navbar
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        isAdmin={isAdmin}
        onAdminLogout={() => { setIsAdmin(false); setCurrentPage('home'); }}
        onAdminLogin={() => setShowAdminLogin(true)}
      />

      {/* DB Error Banner */}
      {dbError && dbChecked && !showDBSetup && (
        <div
          className="fixed top-16 left-0 right-0 z-40 flex items-center justify-between px-4 py-2 text-xs"
          style={{ background: 'rgba(100,0,0,0.7)', backdropFilter: 'blur(10px)', borderBottom: '1px solid rgba(200,0,0,0.3)' }}
        >
          <span className="text-red-300">Banco de dados não configurado. Algumas funcionalidades podem não funcionar.</span>
          <button onClick={() => setShowDBSetup(true)} className="text-red-400 font-bold hover:text-red-300 ml-4 underline">
            Configurar agora
          </button>
        </div>
      )}

      {/* Main content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentPage}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="relative z-10"
        >
          {pages[currentPage] || pages.home}
        </motion.div>
      </AnimatePresence>

      {/* Footer */}
      <footer className="relative z-10 border-t border-red-900/20 py-8 text-center">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <img src="/images/pokeball-logo.png" alt="Logo" className="w-6 h-6 object-contain opacity-60" />
              <span className="text-gray-700 text-xs font-bold">POKECRAFT TOURNAMENTS</span>
            </div>
            <div className="flex gap-6 text-xs text-gray-700">
              {['home', 'tournaments', 'teams', 'players', 'rankings'].map(p => (
                <button key={p} onClick={() => setCurrentPage(p)} className="hover:text-red-500 transition-colors capitalize">
                  {p === 'home' ? 'Início' : p === 'tournaments' ? 'Torneios' : p === 'teams' ? 'Equipes' : p === 'players' ? 'Jogadores' : 'Rankings'}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowDBSetup(true)}
              className="text-xs text-gray-800 hover:text-gray-600 transition-colors"
            >
              Config. BD
            </button>
          </div>
          <div className="mt-4 text-gray-800 text-xs">
            Sistema de torneios Pokemon para Minecraft PE
          </div>
        </div>
      </footer>

      {/* Admin Login Modal */}
      <AnimatePresence>
        {showAdminLogin && (
          <AdminLogin
            onLogin={handleAdminLogin}
            onClose={() => setShowAdminLogin(false)}
          />
        )}
      </AnimatePresence>

      {/* DB Setup Modal */}
      <AnimatePresence>
        {showDBSetup && (
          <DBSetupModal onClose={() => setShowDBSetup(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}
