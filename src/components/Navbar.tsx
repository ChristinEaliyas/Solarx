import { Link, useLocation } from 'react-router-dom';
import type { User } from 'firebase/auth';
import Auth from './Auth';
import { Sun, Home, Map } from 'lucide-react';

interface NavbarProps {
  user: User | null;
}

export default function Navbar({ user }: NavbarProps) {
  const location = useLocation();

  return (
    <nav className="bg-dark-card border-b border-dark-border shadow-lg z-20 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="bg-gradient-to-br from-accent-blue to-accent-purple p-2 rounded-lg">
              <Sun className="text-white" size={28} />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-accent-blue to-accent-purple bg-clip-text text-transparent">
              SolarX
            </h1>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                location.pathname === '/'
                  ? 'bg-accent-blue/20 text-accent-blue border border-accent-blue/30'
                  : 'text-dark-textMuted hover:text-dark-text hover:bg-dark-cardHover'
              }`}
            >
              <Home size={18} />
              <span className="font-medium">Home</span>
            </Link>

            {user && (
              <Link
                to="/analyze"
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                  location.pathname === '/analyze'
                    ? 'bg-accent-purple/20 text-accent-purple border border-accent-purple/30'
                    : 'text-dark-textMuted hover:text-dark-text hover:bg-dark-cardHover'
                }`}
              >
                <Map size={18} />
                <span className="font-medium">Analyze</span>
              </Link>
            )}
          </div>
        </div>

        <Auth user={user} />
      </div>
    </nav>
  );
}
