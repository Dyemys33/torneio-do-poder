import { useState } from 'react';

interface NavbarProps {
  currentPage: string;
  setCurrentPage: (page: string) => void;
  isAdmin: boolean;
  onAdminLogout: () => void;
  onAdminLogin: () => void;
}

export default function Navbar({ currentPage, setCurrentPage, isAdmin, onAdminLogout, onAdminLogin }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Início' },
    { id: 'tournaments', label: 'Torneios' },
    { id: 'teams', label: 'Equipes' },
    { id: 'players', label: 'Jogadores' },
    { id: 'rankings', label: 'Classificações' },
  ];

  if (isAdmin) {
    navItems.push({ id: 'admin', label: 'Painel Admin' });
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl border-b border-red-900/30"
      style={{ background: 'rgba(5, 0, 0, 0.92)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentPage('home')}>
            <div className="relative">
              <img src="/images/pokeball-logo.png" alt="Logo" className="w-10 h-10 object-contain" />
              <div className="absolute inset-0 bg-red-500/20 rounded-full blur-md animate-pulse" />
            </div>
            <div>
              <div className="text-white font-black text-lg tracking-wider leading-none">POKECRAFT</div>
              <div className="text-red-500 text-xs font-semibold tracking-widest leading-none">TOURNAMENTS</div>
            </div>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => setCurrentPage(item.id)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 relative group ${
                  currentPage === item.id
                    ? 'text-red-400 bg-red-950/50'
                    : 'text-gray-400 hover:text-red-300 hover:bg-red-950/30'
                }`}
              >
                {item.label}
                {currentPage === item.id && (
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-0.5 bg-red-500 rounded-full" />
                )}
              </button>
            ))}
          </div>

          {/* Admin button */}
          <div className="hidden md:flex items-center gap-3">
            {isAdmin ? (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-950/50 border border-red-800/50">
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-red-400 text-sm font-semibold">Admin</span>
                </div>
                <button
                  onClick={onAdminLogout}
                  className="px-3 py-1.5 rounded-lg text-sm text-gray-500 hover:text-red-400 border border-gray-800 hover:border-red-800 transition-all duration-300"
                >
                  Sair
                </button>
              </div>
            ) : (
              <button
                onClick={onAdminLogin}
                className="px-4 py-2 rounded-lg text-sm font-semibold text-red-400 border border-red-800/50 hover:bg-red-950/50 hover:border-red-600 transition-all duration-300"
              >
                Login Admin
              </button>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 rounded-lg text-gray-400 hover:text-red-400"
          >
            <div className="w-5 space-y-1">
              <div className={`h-0.5 bg-current transition-all duration-300 ${menuOpen ? 'rotate-45 translate-y-1.5' : ''}`} />
              <div className={`h-0.5 bg-current transition-all duration-300 ${menuOpen ? 'opacity-0' : ''}`} />
              <div className={`h-0.5 bg-current transition-all duration-300 ${menuOpen ? '-rotate-45 -translate-y-1.5' : ''}`} />
            </div>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-red-900/30 bg-black/95 backdrop-blur-xl">
          <div className="px-4 py-3 space-y-1">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => { setCurrentPage(item.id); setMenuOpen(false); }}
                className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
                  currentPage === item.id
                    ? 'text-red-400 bg-red-950/50'
                    : 'text-gray-400 hover:text-red-300 hover:bg-red-950/30'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2 border-t border-red-900/30">
              {isAdmin ? (
                <button onClick={onAdminLogout} className="w-full text-left px-4 py-2.5 text-sm text-gray-500 hover:text-red-400">
                  Sair do Admin
                </button>
              ) : (
                <button onClick={() => { onAdminLogin(); setMenuOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm text-red-400 hover:text-red-300">
                  Login Admin
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
