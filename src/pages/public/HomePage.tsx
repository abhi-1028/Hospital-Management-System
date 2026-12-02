import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Activity, ArrowRight, BedDouble, CalendarCheck2, FlaskConical, HeartPulse, Pill, ShieldCheck, Siren, Stethoscope } from 'lucide-react'
import { HeroMedicalScene } from '../../components/visuals/HeroMedicalScene'
import { VitalMonitor } from '../../components/visuals/VitalMonitor'
import { useHospital } from '../../context/HospitalContext'

export function HomePage() {
  const { db } = useHospital()
  const totalBeds = db.beds.length
  const availBeds = db.beds.filter((b) => b.status === 'Available').length

  const featureCards = [
    { icon: CalendarCheck2, title: 'Zero Double-Booking', desc: 'PostgreSQL slot locks ensure doctors and operating rooms are never double-booked.', color: 'from-violet-500 to-fuchsia-500' },
    { icon: Pill, title: '3D Pharmacy & FEFO', desc: 'Interactive 3D medicine viewer with First-Expiry-First-Out automated batch dispensing.', color: 'from-emerald-500 to-teal-500' },
    { icon: HeartPulse, title: 'Live ECG & Vitals Telemetry', desc: 'Real-time cardiac waveform monitors across ICU, Nursing stations & Emergency bays.', color: 'from-rose-500 to-orange-500' },
    { icon: FlaskConical, title: 'Diagnostics & Blood Bank', desc: 'Instant STAT lab tracking, PDF pathology reports, and blood bag cross-matching.', color: 'from-cyan-500 to-blue-600' },
    { icon: Siren, title: '24×7 Emergency & EMS', desc: 'ESI 1-5 triage board paired with live ALS/BLS/Neonatal ambulance fleet dispatch.', color: 'from-amber-500 to-rose-600' },
    { icon: ShieldCheck, title: '10 Role-Based Portals', desc: 'Supabase Auth + Row Level Security tailored for every clinical & admin specialist.', color: 'from-indigo-500 to-violet-600' },
  ]

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative py-12 lg:py-20 px-4 sm:px-6 bg-gradient-to-b from-teal-50/80 via-white to-slate-50 dark:from-[#071324] dark:via-[#060b16] dark:to-[#060b16]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 space-y-6"
          >
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-teal-500/15 text-teal-700 dark:text-teal-300 border border-teal-500/25">
              <Activity className="w-3.5 h-3.5 animate-pulse" />
              Cloud Clinical Platform · Netlify / Vercel + Supabase
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
              Care that feels <span className="gradient-text">advanced</span> and deeply human.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              {db.hospitalInfo.welcome_message}
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-teal-500 to-violet-600 text-white font-semibold shadow-xl shadow-teal-500/25 hover:scale-[1.02] transition"
              >
                Explore 10-Role Portal <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/doctors"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl glass-panel font-semibold hover:bg-white dark:hover:bg-slate-800/80 transition"
              >
                <Stethoscope className="w-4 h-4 text-teal-500" />
                Find a Specialist
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="p-3.5 rounded-2xl glass-panel">
                <div className="text-2xl font-extrabold text-teal-500">{db.doctors.length}+</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Specialists</div>
              </div>
              <div className="p-3.5 rounded-2xl glass-panel">
                <div className="text-2xl font-extrabold text-violet-500">{db.departments.length}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Departments</div>
              </div>
              <div className="p-3.5 rounded-2xl glass-panel">
                <div className="text-2xl font-extrabold text-cyan-500">{availBeds}/{totalBeds}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Beds Ready</div>
              </div>
            </div>
          </motion.div>

          {/* 3D Interactive Medical Scene */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-6 relative"
          >
            <div className="relative rounded-3xl glass-panel p-2 shadow-2xl overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-tr from-teal-500/10 via-transparent to-violet-500/10 pointer-events-none" />
              <HeroMedicalScene />
              {/* Floating telemetry badges */}
              <div className="hidden sm:flex items-center gap-2.5 absolute top-5 left-5 px-3.5 py-2 rounded-2xl bg-slate-900/85 text-white border border-teal-500/30 text-xs shadow-xl animate-float">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <div>
                  <div className="font-semibold">ICU Telemetry Live</div>
                  <div className="text-[10px] text-teal-300 font-mono">74 BPM · SpO₂ 99%</div>
                </div>
              </div>
              <div className="hidden sm:flex items-center gap-2.5 absolute bottom-5 right-5 px-3.5 py-2 rounded-2xl bg-slate-900/85 text-white border border-violet-500/30 text-xs shadow-xl">
                <BedDouble className="w-4 h-4 text-violet-400" />
                <div>
                  <div className="font-semibold">Zero-Clash Booking</div>
                  <div className="text-[10px] text-slate-300">Supabase Atomic RPC</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Live Hospital Telemetry Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-teal-500 font-semibold">Real-Time Medical Visuals</span>
            <h2 className="text-2xl sm:text-3xl font-bold mt-1">Live Bedside ECG & Plethysmograph Telemetry</h2>
          </div>
          <Link to="/login" className="text-sm font-semibold text-teal-500 hover:underline">
            Open Nursing & ICU Monitor →
          </Link>
        </div>
        <VitalMonitor patientName="CCU-01 · Demonstration Cardiac Stream" bpm={72} spo2={99} bp="120/78" temp={36.7} status="Stable" />
      </section>

      {/* Visual Campus & Labs Gallery */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-mono uppercase tracking-wider text-violet-500 font-semibold">Modern Infrastructure</span>
          <h2 className="text-2xl sm:text-3xl font-bold mt-1">Designed Around Precision & Patient Comfort</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { img: '/images/hospital-campus.jpg', title: 'Multispeciality Clinical Tower', tag: '24×7 Emergency & Wards', desc: 'Smart inpatient wards, ICU telemetry suites, and rapid trauma bays.' },
            { img: '/images/diagnostics-lab.jpg', title: 'Automated Pathology & Lab', tag: 'STAT Biomarkers', desc: 'High-throughput blood analyzers and instant PDF lab reports.' },
            { img: '/images/pharmacy-dispensary.jpg', title: 'Sterile Pharmacy Cleanroom', tag: 'FEFO Batch Safety', desc: 'Automated expiry guards and 3D molecular drug verification.' },
          ].map((card) => (
            <motion.div
              key={card.title}
              whileHover={{ y: -5 }}
              className="rounded-3xl overflow-hidden glass-panel shadow-lg group"
            >
              <div className="h-48 overflow-hidden relative">
                <img src={card.img} alt={card.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <span className="absolute top-3 left-3 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-950/75 text-teal-300 backdrop-blur">
                  {card.tag}
                </span>
              </div>
              <div className="p-5">
                <h3 className="font-bold text-lg">{card.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{card.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Capabilities Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {featureCards.map((f) => (
            <div key={f.title} className="rounded-2xl glass-panel p-5 hover:border-teal-500/40 transition">
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${f.color} text-white flex items-center justify-center shadow-lg mb-4`}>
                <f.icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-base">{f.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
