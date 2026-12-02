import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { KeyRound, ShieldCheck, Sparkles, UserPlus } from 'lucide-react'
import { ROLES } from '../../constants/roles'
import { useHospital } from '../../context/HospitalContext'
import type { RoleSlug } from '../../types/hospital'

export function LoginPage() {
  const { loginWithCredentials, quickLoginRole, registerPatientAccount, supabaseLive } = useHospital()
  const navigate = useNavigate()
  const [tab, setTab] = useState<'login' | 'register'>('login')
  const [username, setUsername] = useState('doctor')
  const [password, setPassword] = useState('Doctor@123')
  const [loading, setLoading] = useState(false)

  const [reg, setReg] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    dob: '1995-01-01',
    gender: 'Female' as 'Male' | 'Female' | 'Other',
    bloodGroup: 'O+',
  })

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const ok = await loginWithCredentials(username, password)
    setLoading(false)
    if (ok) navigate('/portal')
  }

  const handleQuickRole = async (slug: RoleSlug) => {
    setLoading(true)
    const ok = await quickLoginRole(slug)
    setLoading(false)
    if (ok) navigate('/portal')
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const ok = await registerPatientAccount(reg)
    setLoading(false)
    if (ok) navigate('/portal')
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Auth Form */}
      <div className="lg:col-span-5 rounded-3xl glass-panel p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold">Hospital Portal Access</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {supabaseLive ? 'Connected to Supabase Auth & RLS' : 'Interactive Cloud Demo Mode (tap any role on the right)'}
            </p>
          </div>
          <ShieldCheck className="w-8 h-8 text-teal-500" />
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-slate-200/70 dark:bg-slate-800/80">
          <button
            type="button"
            onClick={() => setTab('login')}
            className={`py-2 rounded-xl text-xs font-semibold transition ${
              tab === 'login' ? 'bg-white dark:bg-slate-900 shadow text-teal-500' : 'text-slate-500'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setTab('register')}
            className={`py-2 rounded-xl text-xs font-semibold transition ${
              tab === 'register' ? 'bg-white dark:bg-slate-900 shadow text-teal-500' : 'text-slate-500'
            }`}
          >
            New Patient Sign Up
          </button>
        </div>

        {tab === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-500">Username or Email</label>
              <input
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
                placeholder="e.g. doctor or doctor@aj-hospital.example"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-500">Password</label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
            <button
              disabled={loading}
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-teal-500 to-violet-600 text-white font-semibold text-sm shadow-lg shadow-teal-500/20 hover:opacity-95 transition inline-flex items-center justify-center gap-2"
            >
              <KeyRound className="w-4 h-4" /> {loading ? 'Signing in...' : 'Sign In to Portal'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-3">
            <input required placeholder="Full Name" value={reg.fullName} onChange={(e) => setReg({ ...reg, fullName: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
            <input required type="email" placeholder="Email Address" value={reg.email} onChange={(e) => setReg({ ...reg, email: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
            <input required type="password" minLength={6} placeholder="Password (min 6 chars)" value={reg.password} onChange={(e) => setReg({ ...reg, password: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="Phone" value={reg.phone} onChange={(e) => setReg({ ...reg, phone: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
              <input required type="date" value={reg.dob} onChange={(e) => setReg({ ...reg, dob: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select value={reg.gender} onChange={(e) => setReg({ ...reg, gender: e.target.value as 'Male' | 'Female' | 'Other' })} className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
                <option>Female</option><option>Male</option><option>Other</option>
              </select>
              <select value={reg.bloodGroup} onChange={(e) => setReg({ ...reg, bloodGroup: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
                {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => <option key={bg}>{bg}</option>)}
              </select>
            </div>
            <button disabled={loading} type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-500 to-teal-500 text-white font-semibold text-sm inline-flex items-center justify-center gap-2">
              <UserPlus className="w-4 h-4" /> Register Patient Portal
            </button>
          </form>
        )}
      </div>

      {/* Right: 10-Role Instant Tap-to-Login Grid */}
      <div className="lg:col-span-7 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-400" />
          <h2 className="text-lg font-bold">Instant 10-Role Demo Switcher</h2>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Click any role card below to sign in immediately and explore that team’s dashboard, navigation, and permissions.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {ROLES.map((r) => (
            <button
              key={r.slug}
              type="button"
              disabled={loading}
              onClick={() => handleQuickRole(r.slug)}
              className="text-left rounded-2xl glass-panel p-4 hover:border-teal-500/50 hover:scale-[1.01] transition group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">{r.emoji}</span>
                  <div>
                    <div className="font-bold text-sm group-hover:text-teal-500 transition">{r.name}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{r.demoPerson}</div>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  {r.demoUsername}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 line-clamp-2">{r.description}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
