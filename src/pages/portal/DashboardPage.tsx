import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Activity, BedDouble, Calendar, Droplet, FlaskConical, Pill, Receipt, Siren, Users } from 'lucide-react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { VitalMonitor } from '../../components/visuals/VitalMonitor'
import { ROLES } from '../../constants/roles'
import { useHospital } from '../../context/HospitalContext'

export function DashboardPage() {
  const { db, currentUser, quickLoginRole, resetDemoData } = useHospital()
  if (!currentUser) return null

  const occupiedBeds = db.beds.filter((b) => b.status === 'Occupied').length
  const totalBeds = db.beds.length
  const pendingRx = db.prescriptions.filter((p) => p.status === 'Pending').length
  const openLabs = db.labTests.filter((t) => t.status !== 'Completed' && t.status !== 'Cancelled').length
  const totalRevenue = db.invoices.reduce((sum, i) => sum + i.amount_paid, 0)
  const activeEr = db.emergencyCases.filter((e) => e.status !== 'Discharged').length

  const wardChartData = db.wards.map((w) => {
    const wb = db.beds.filter((b) => b.ward_id === w.id)
    return {
      name: w.name.replace(' Ward', '').replace('Intensive Care Unit', 'ICU'),
      Occupied: wb.filter((b) => b.status === 'Occupied').length,
      Available: wb.filter((b) => b.status === 'Available').length,
    }
  })

  const flowChartData = [
    { day: 'Mon', OPD: 24, Lab: 18, Rx: 15 },
    { day: 'Tue', OPD: 31, Lab: 22, Rx: 21 },
    { day: 'Wed', OPD: 28, Lab: 19, Rx: 17 },
    { day: 'Thu', OPD: 36, Lab: 27, Rx: 24 },
    { day: 'Fri', OPD: 33, Lab: 25, Rx: 22 },
    { day: 'Sat', OPD: 29, Lab: 20, Rx: 19 },
  ]

  const kpis = [
    { label: 'Active Patients', value: db.patients.length, sub: `${db.admissions.filter((a) => a.status === 'Admitted').length} admitted`, icon: Users, color: 'from-teal-500 to-emerald-500', to: '/portal/patients' },
    { label: 'Ward Bed Occupancy', value: `${occupiedBeds}/${totalBeds}`, sub: `${Math.round((occupiedBeds / Math.max(totalBeds, 1)) * 100)}% utilised`, icon: BedDouble, color: 'from-cyan-500 to-blue-600', to: '/portal/admissions' },
    { label: 'Emergency Triage', value: activeEr, sub: `${db.ambulances.filter((a) => a.status === 'Available').length} ambulances ready`, icon: Siren, color: 'from-rose-500 to-orange-500', to: '/portal/emergency' },
    { label: 'Pending Rx / Labs', value: `${pendingRx} / ${openLabs}`, sub: 'FEFO & STAT queues', icon: Pill, color: 'from-violet-500 to-fuchsia-500', to: '/portal/pharmacy' },
    { label: 'Collected Revenue', value: `₹${totalRevenue.toLocaleString()}`, sub: `${db.invoices.length} invoices`, icon: Receipt, color: 'from-amber-500 to-orange-500', to: '/portal/billing' },
    { label: 'Blood Bank Units', value: db.bloodUnits.filter((u) => u.status === 'Available').length, sub: `${db.bloodRequests.filter((r) => r.status !== 'Issued').length} open requests`, icon: Droplet, color: 'from-pink-500 to-rose-600', to: '/portal/blood-bank' },
  ]

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl glass-panel p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-teal-500 font-semibold">
            {currentUser.role_name} Workspace
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
            Welcome, {currentUser.full_name}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time hospital telemetry, clinical queues, and Supabase-ready operations.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/portal/appointments"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 text-white text-xs font-semibold shadow-lg shadow-teal-500/20"
          >
            <Calendar className="w-4 h-4" /> Book Appointment
          </Link>
          <button
            type="button"
            onClick={resetDemoData}
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-200/50 dark:hover:bg-slate-800 transition"
          >
            Reset Demo Data
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((k, idx) => (
          <motion.div
            key={k.label}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
          >
            <Link to={k.to} className="block rounded-2xl glass-panel p-5 hover:border-teal-500/40 transition group">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">{k.label}</div>
                  <div className="text-2xl font-extrabold mt-1 group-hover:text-teal-500 transition">{k.value}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{k.sub}</div>
                </div>
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${k.color} text-white flex items-center justify-center shadow-lg`}>
                  <k.icon className="w-5 h-5" />
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Live ICU Monitor */}
      <VitalMonitor
        patientName={`ICU01 · ${db.admissions[0]?.patient_name || 'Karthik Shetty'} (${db.admissions[0]?.adm_code || 'ADM-00001'})`}
        bpm={74}
        spo2={99}
        bp="124/78"
        temp={36.8}
        status="Stable"
      />

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl glass-panel p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <BedDouble className="w-4 h-4 text-teal-500" /> Ward Bed Utilisation
            </h3>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={wardChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="Occupied" stackId="a" fill="#f43f5e" radius={[0, 0, 4, 4]} />
                <Bar dataKey="Available" stackId="a" fill="#14b8a6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl glass-panel p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <Activity className="w-4 h-4 text-violet-500" /> Clinical Activity Flow (OPD · Lab · Pharmacy)
            </h3>
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={flowChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="OPD" stroke="#14b8a6" fill="#14b8a6" fillOpacity={0.22} />
                <Area type="monotone" dataKey="Lab" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.2} />
                <Area type="monotone" dataKey="Rx" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.15} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Quick Role Switcher Bar for Evaluation */}
      <div className="rounded-2xl glass-panel p-4">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
          <FlaskConical className="w-3.5 h-3.5 text-teal-500" /> Quick Role Switcher (Preview any of the 10 Hospital Roles)
        </div>
        <div className="flex flex-wrap gap-2">
          {ROLES.map((r) => (
            <button
              key={r.slug}
              type="button"
              onClick={() => quickLoginRole(r.slug)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                currentUser.role_slug === r.slug
                  ? 'bg-teal-500 text-white border-teal-500'
                  : 'border-slate-200 dark:border-slate-700 hover:border-teal-500/50'
              }`}
            >
              <span>{r.emoji}</span> {r.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
