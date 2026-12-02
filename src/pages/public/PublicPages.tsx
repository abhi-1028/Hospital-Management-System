import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, CheckCircle2, Mail, MapPin, Phone, Send, Stethoscope } from 'lucide-react'
import { useHospital } from '../../context/HospitalContext'

export function DepartmentsPage() {
  const { db } = useHospital()
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div>
        <span className="text-xs font-mono uppercase tracking-wider text-teal-500 font-semibold">Clinical Centres</span>
        <h1 className="text-3xl font-extrabold mt-1">Medical Departments</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-2 max-w-2xl">
          Coordinated multispeciality teams sharing live clinical notes, labs, and diagnostic imaging.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {db.departments.map((d) => (
          <div key={d.id} className="rounded-3xl glass-panel p-6 space-y-4 hover:border-teal-500/40 transition">
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-lg"
                style={{ background: `linear-gradient(135deg, ${d.color_a}, ${d.color_b})` }}
              >
                {d.emoji}
              </div>
              <div>
                <h3 className="font-bold text-lg">{d.name}</h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {db.doctors.filter((doc) => doc.department_id === d.id).length} Specialists
                </span>
              </div>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">{d.description}</p>
            <div className="flex flex-wrap gap-1.5">
              {d.services.split('|').map((s) => (
                <span key={s} className="text-[11px] px-2.5 py-1 rounded-full bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {s}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function DoctorsPage() {
  const { db } = useHospital()
  const [deptFilter, setDeptFilter] = useState<string>('all')

  const filtered = db.doctors.filter(
    (d) => d.is_public && (deptFilter === 'all' || String(d.department_id) === deptFilter)
  )

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-teal-500 font-semibold">Medical Faculty</span>
          <h1 className="text-3xl font-extrabold mt-1">Our Specialists</h1>
        </div>
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
        >
          <option value="all">All Departments</option>
          {db.departments.map((d) => (
            <option key={d.id} value={String(d.id)}>{d.name}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((doc) => (
          <div key={doc.id} className="rounded-3xl glass-panel p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-500 to-indigo-600 text-white flex items-center justify-center">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-500/15 text-teal-600 dark:text-teal-300">
                  {doc.department_name}
                </span>
              </div>
              <div>
                <h3 className="font-bold text-lg">{doc.full_name}</h3>
                <p className="text-xs text-teal-600 dark:text-teal-400 font-medium">{doc.specialization}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{doc.qualification} · {doc.experience_years} yrs exp</p>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">{doc.bio}</p>
            </div>
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="text-sm font-bold">₹{doc.consultation_fee} <span className="text-xs font-normal text-slate-400">/ {doc.slot_minutes}m</span></div>
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-500 text-white text-xs font-semibold hover:bg-teal-600 transition"
              >
                <Calendar className="w-3.5 h-3.5" /> Book Visit
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function AboutPage() {
  const { db } = useHospital()
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="rounded-3xl overflow-hidden glass-panel">
        <img src="/images/hospital-campus.jpg" alt="AJ Multispeciality Hospital" className="w-full h-64 object-cover" />
        <div className="p-8 space-y-4">
          <h1 className="text-3xl font-extrabold">{db.hospitalInfo.hospital_name}</h1>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{db.hospitalInfo.story}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
            <div className="p-5 rounded-2xl bg-slate-100 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <h3 className="font-bold text-teal-500 mb-1">Vision</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">{db.hospitalInfo.vision}</p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-100 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
              <h3 className="font-bold text-violet-500 mb-1">Mission</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">{db.hospitalInfo.mission}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function ContactPage() {
  const { db, submitContactMessage } = useHospital()
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await submitContactMessage(form)
    setSent(true)
    setForm({ name: '', email: '', subject: '', message: '' })
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
      <div className="md:col-span-5 space-y-4">
        <h1 className="text-3xl font-extrabold">Contact & Helpdesk</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">Reach out for appointments, health check-up enquiries, or emergency assistance.</p>
        <div className="space-y-3 pt-2 text-sm">
          <div className="flex items-start gap-3 p-4 rounded-2xl glass-panel">
            <MapPin className="w-5 h-5 text-teal-500 shrink-0 mt-0.5" />
            <span>{db.hospitalInfo.address}</span>
          </div>
          <div className="flex items-center gap-3 p-4 rounded-2xl glass-panel">
            <Phone className="w-5 h-5 text-rose-500 shrink-0" />
            <span>Emergency: <strong>{db.hospitalInfo.emergency_phone}</strong></span>
          </div>
          <div className="flex items-center gap-3 p-4 rounded-2xl glass-panel">
            <Mail className="w-5 h-5 text-violet-500 shrink-0" />
            <span>{db.hospitalInfo.email}</span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="md:col-span-7 rounded-3xl glass-panel p-6 space-y-4">
        <h2 className="text-xl font-bold">Send a Message</h2>
        {sent && (
          <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-500 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Message delivered to Admin Inbox!
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input required placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
          <input required type="email" placeholder="Email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
        </div>
        <input required placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
        <textarea required rows={4} placeholder="How can we help?" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
        <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 text-white text-sm font-semibold">
          <Send className="w-4 h-4" /> Send Message
        </button>
      </form>
    </div>
  )
}
