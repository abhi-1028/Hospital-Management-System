import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Activity, BedDouble, Bell, Calendar, Cpu, Droplet, FileText, FlaskConical,
  Home, LogOut, Menu, Moon, Pill, Receipt, Scissors, Shield, Siren, Stethoscope,
  Sun, TrendingUp, Users, Video, X, Globe,
} from 'lucide-react'
import { PORTAL_NAV, ROLES } from '../../constants/roles'
import { useHospital } from '../../context/HospitalContext'

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  home: Home,
  siren: Siren,
  users: Users,
  calendar: Calendar,
  video: Video,
  stethoscope: Stethoscope,
  bed: BedDouble,
  activity: Activity,
  pill: Pill,
  file: FileText,
  flask: FlaskConical,
  droplet: Droplet,
  scissors: Scissors,
  cpu: Cpu,
  receipt: Receipt,
  chart: TrendingUp,
  shield: Shield,
}

export function PortalLayout() {
  const { db, currentUser, hasPermission, logout, darkMode, toggleDarkMode, supabaseLive, markNotificationRead } = useHospital()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const navigate = useNavigate()

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white p-6">
        <div className="max-w-md w-full rounded-3xl glass-panel p-8 text-center space-y-4">
          <h2 className="text-2xl font-bold">Sign in to access the Hospital Portal</h2>
          <p className="text-sm text-slate-400">Choose any of the 10 clinical or patient roles on the login screen.</p>
          <Link to="/login" className="inline-block px-6 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-violet-600 font-semibold">
            Go to Login
          </Link>
        </div>
      </div>
    )
  }

  const roleMeta = ROLES.find((r) => r.slug === currentUser.role_slug)
  const visibleNav = PORTAL_NAV.filter((item) => {
    if (item.roles && !item.roles.includes(currentUser.role_slug)) return false
    if (item.permission && currentUser.role_slug !== 'patient' && !hasPermission(item.permission)) return false
    return true
  })

  const unreadCount = db.notifications.filter((n) => !n.is_read).length

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <div className="min-h-screen flex bg-slate-100 dark:bg-[#060b16] text-slate-900 dark:text-slate-100">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-68 w-64 bg-white dark:bg-slate-900/95 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-transform lg:translate-x-0 lg:static ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-500 to-violet-600 flex items-center justify-center text-white">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-sm leading-tight">AJ Hospital</div>
              <div className="text-[10px] font-mono text-teal-500">CLOUD PORTAL v2</div>
            </div>
          </Link>
          <button type="button" onClick={() => setSidebarOpen(false)} className="lg:hidden p-1.5 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Active Role Badge */}
        <div className="p-3 m-3 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white border border-white/10">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">{roleMeta?.emoji || '🩺'}</span>
            <div className="min-w-0">
              <div className="text-xs font-bold truncate">{currentUser.full_name}</div>
              <div className="text-[11px] text-teal-300 font-medium">{currentUser.role_name}</div>
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-300">
            <span>{supabaseLive ? '● Supabase Live' : '● Local Sandbox'}</span>
            <Link to="/" className="hover:text-white inline-flex items-center gap-1">
              <Globe className="w-3 h-3" /> Public Site
            </Link>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 pb-4 space-y-0.5">
          {visibleNav.map((item) => {
            const Icon = ICON_MAP[item.icon] || Home
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/portal'}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? 'bg-gradient-to-r from-teal-500/20 to-cyan-500/10 text-teal-600 dark:text-teal-300 border border-teal-500/25'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`
                }
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge && (
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-500 font-bold animate-pulse">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            )
          })}
        </nav>

        <div className="p-3 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold text-rose-500 hover:bg-rose-500/10 transition"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-4 sm:px-6 bg-white/80 dark:bg-slate-900/80 backdrop-blur border-b border-slate-200 dark:border-slate-800 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700">
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm font-semibold text-slate-700 dark:text-slate-200 hidden sm:block">
              {db.hospitalInfo.hospital_name} · Role Workspace
            </div>
          </div>

          <div className="flex items-center gap-2 relative">
            <button
              type="button"
              onClick={toggleDarkMode}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>

            <button
              type="button"
              onClick={() => setNotifOpen((o) => !o)}
              className="relative p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] flex items-center justify-center font-bold">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-12 w-80 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl p-3 z-50">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Notifications</div>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {db.notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => markNotificationRead(n.id)}
                      className={`p-2.5 rounded-xl text-xs cursor-pointer transition ${
                        n.is_read ? 'opacity-60 bg-slate-50 dark:bg-slate-800/40' : 'bg-teal-500/10 border border-teal-500/20'
                      }`}
                    >
                      <div className="font-semibold">{n.title}</div>
                      <div className="text-slate-500 dark:text-slate-400 mt-0.5">{n.message}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
