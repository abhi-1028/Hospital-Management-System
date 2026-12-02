import { Link, NavLink, Outlet } from 'react-router-dom'
import { Activity, Menu, Moon, PhoneCall, ShieldCheck, Sun, X } from 'lucide-react'
import { useState } from 'react'
import { useHospital } from '../../context/HospitalContext'

export function PublicLayout() {
  const { db, currentUser, darkMode, toggleDarkMode, supabaseLive } = useHospital()
  const [menuOpen, setMenuOpen] = useState(false)

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/departments', label: 'Departments' },
    { to: '/doctors', label: 'Doctors' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#060b16] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Emergency & Cloud Status Strip */}
      <div className="bg-gradient-to-r from-teal-700 via-cyan-700 to-indigo-700 text-white text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <PhoneCall className="w-3.5 h-3.5 animate-pulse" />
              24×7 Emergency & Trauma: {db.hospitalInfo.emergency_phone}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/15 backdrop-blur">
              <span className={`w-1.5 h-1.5 rounded-full ${supabaseLive ? 'bg-emerald-300' : 'bg-amber-300'} animate-pulse`} />
              {supabaseLive ? 'Supabase Cloud Connected' : 'Interactive Cloud Demo Mode'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-40 glass-panel border-b border-slate-200/70 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-teal-500/20 group-hover:scale-105 transition-transform">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm sm:text-base leading-tight">{db.hospitalInfo.hospital_name}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">Cloud Clinical & Telemetry Portal</div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.to === '/'}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? 'bg-teal-500/15 text-teal-600 dark:text-teal-300'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
                  }`
                }
              >
                {n.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleDarkMode}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
              title="Toggle theme"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>

            {currentUser ? (
              <Link
                to="/portal"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 text-white text-sm font-semibold shadow-lg shadow-teal-500/20 hover:opacity-95 transition"
              >
                <ShieldCheck className="w-4 h-4" />
                Open Portal
              </Link>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-violet-600 text-white text-sm font-semibold shadow-lg shadow-teal-500/20 hover:opacity-95 transition"
              >
                Sign In / Portal
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="md:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden px-4 pb-4 space-y-1 border-t border-slate-200 dark:border-slate-800">
            {navLinks.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                onClick={() => setMenuOpen(false)}
                className="block px-3 py-2 rounded-xl text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {n.label}
              </NavLink>
            ))}
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800/80 py-8 px-4 bg-white/60 dark:bg-slate-950/80">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div>
            <strong className="text-slate-700 dark:text-slate-200">{db.hospitalInfo.hospital_name}</strong> · Cloud Edition (Netlify / Vercel + Supabase)
          </div>
          <div>Fictional demonstration data · Simulated payments · Not certified for real PHI.</div>
        </div>
      </footer>
    </div>
  )
}
