import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Scale,
  ClipboardCheck,
  Sparkles,
  FlaskConical,
  UserCircle,
  LogOut,
  Menu,
  X,
  HeartPulse,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo } from '../common/BrandLogo';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/bmi', label: 'BMI Analysis', icon: Scale },
  { to: '/assessment', label: 'Wellness Check (PHQ-9)', icon: HeartPulse },
  { to: '/results', label: 'Results & History', icon: ClipboardCheck },
  { to: '/recommendations', label: 'Recommendations', icon: Sparkles },
  { to: '/research', label: 'Research & XAI', icon: FlaskConical },
  { to: '/profile', label: 'Profile & Consent', icon: UserCircle },
];

function SidebarContent({ fullName, email, onNavigate, onLogout }) {
  return (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200/80 px-4 py-5">
      <div className="space-y-6">
        <div className="px-2">
          <BrandLogo to="/dashboard" subtitle />
        </div>

        <nav className="space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="space-y-3 border-t border-slate-100 pt-4">
        <div className="rounded-xl bg-slate-50 p-3 border border-slate-200/70">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Research Prototype
          </p>
          <p className="mt-1 text-xs text-slate-600 leading-relaxed">
            Screening &amp; educational support only. Not a medical diagnosis system.
          </p>
        </div>

        <div className="flex items-center justify-between px-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-900">{fullName}</p>
            <p className="truncate text-xs text-slate-500">{email}</p>
          </div>
          <button
            onClick={onLogout}
            title="Sign out"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function AppLayout() {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const fullName =
    [profile?.first_name || user?.first_name, profile?.last_name || user?.last_name]
      .filter(Boolean)
      .join(' ') ||
    user?.email ||
    'Research User';

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        <SidebarContent
          fullName={fullName}
          email={user?.email}
          onNavigate={() => setMobileOpen(false)}
          onLogout={handleLogout}
        />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-64 max-w-[80vw] h-full z-10">
            <button
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent
              fullName={fullName}
              email={user?.email}
              onNavigate={() => setMobileOpen(false)}
              onLogout={handleLogout}
            />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/90 backdrop-blur-md px-4 py-3 lg:hidden">
          <BrandLogo to="/dashboard" />
          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
