import { HeartPulse, Search, Activity, ShieldCheck, LogOut, Home } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ activePage, setActivePage }) {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white border-b-2 border-red-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => setActivePage('home')}
          className="flex items-center gap-2 text-red-600 font-extrabold text-2xl tracking-tight cursor-pointer"
        >
          <div className="bg-red-50 p-2 rounded-full border border-red-200">
            <HeartPulse className="w-6 h-6 text-red-600" />
          </div>
          <span>RaktSetu</span>
        </button>

        <div className="flex flex-wrap items-center gap-2 sm:gap-4">
          <button
            onClick={() => setActivePage('home')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg font-semibold text-sm transition cursor-pointer ${
              activePage === 'home' ? 'bg-red-600 text-white' : 'text-red-600 hover:bg-red-50'
            }`}
          >
            <Home className="w-4 h-4" /> Home
          </button>

          <button
            onClick={() => setActivePage('find')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg font-semibold text-sm transition cursor-pointer ${
              activePage === 'find' ? 'bg-red-600 text-white' : 'text-red-600 hover:bg-red-50'
            }`}
          >
            <Search className="w-4 h-4" /> Find a Donor
          </button>

          <button
            onClick={() => setActivePage('track')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg font-semibold text-sm transition cursor-pointer ${
              activePage === 'track' ? 'bg-red-600 text-white' : 'text-red-600 hover:bg-red-50'
            }`}
          >
            <Activity className="w-4 h-4" /> Track Request
          </button>

          {user?.role === 'admin' && (
            <button
              onClick={() => setActivePage('admin')}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg font-semibold text-sm transition cursor-pointer ${
                activePage === 'admin'
                  ? 'bg-red-600 text-white'
                  : 'text-red-600 border border-red-200 hover:bg-red-50'
              }`}
            >
              <ShieldCheck className="w-4 h-4" /> Admin Panel
            </button>
          )}

          <button
            onClick={logout}
            className="flex items-center gap-1 px-3 py-2 rounded-lg font-semibold text-sm text-red-700 bg-red-50 hover:bg-red-100 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
