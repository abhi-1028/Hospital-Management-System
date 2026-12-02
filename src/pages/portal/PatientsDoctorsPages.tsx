import { useState } from 'react'
import { Plus, Search, Stethoscope, UserCheck } from 'lucide-react'
import { useHospital } from '../../context/HospitalContext'

export function PatientsPage() {
  const { db, createPatient, hasPermission } = useHospital()
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    dob: '1992-04-12',
    gender: 'Female' as 'Male' | 'Female' | 'Other',
    blood_group: 'O+',
    phone: '',
    email: '',
    city: 'Bengaluru',
    allergies: 'None known',
    medical_history: '',
  })

  const filtered = db.patients.filter((p) =>
    `${p.patient_code} ${p.first_name} ${p.last_name} ${p.phone} ${p.blood_group}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    await createPatient(form)
    setShowForm(false)
    setForm({ ...form, first_name: '', last_name: '', phone: '', email: '', medical_history: '' })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Patient Directory</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">Demographic profiles, blood groups, allergies and medical alerts.</p>
        </div>
        {hasPermission('patients.create') && (
          <button
            type="button"
            onClick={() => setShowForm((s) => !s)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" /> Register Patient
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="rounded-2xl glass-panel p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input required placeholder="First Name" value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
          <input required placeholder="Last Name" value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
          <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
          <input required type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
          <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as 'Male' | 'Female' | 'Other' })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
            <option>Female</option><option>Male</option><option>Other</option>
          </select>
          <select value={form.blood_group} onChange={(e) => setForm({ ...form, blood_group: e.target.value })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
            {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => <option key={bg}>{bg}</option>)}
          </select>
          <input placeholder="Allergies" value={form.allergies} onChange={(e) => setForm({ ...form, allergies: e.target.value })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
          <input placeholder="Medical History" value={form.medical_history} onChange={(e) => setForm({ ...form, medical_history: e.target.value })} className="sm:col-span-2 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
          <div className="sm:col-span-3 flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-teal-500 text-white text-xs font-semibold">Save Patient</button>
          </div>
        </form>
      )}

      <div className="relative max-w-md">
        <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by code, name, blood group, phone..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((p) => (
          <div key={p.id} className="rounded-2xl glass-panel p-5 space-y-2.5">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-teal-500/15 text-teal-600 dark:text-teal-300 font-semibold">
                  {p.patient_code}
                </span>
                <h3 className="font-bold text-lg mt-1">{p.first_name} {p.last_name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">{p.gender} · DOB {p.dob} · {p.city || 'Bengaluru'}</p>
              </div>
              <span className="px-2.5 py-1 rounded-xl bg-rose-500/15 text-rose-500 font-mono font-bold text-xs">
                {p.blood_group}
              </span>
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div><strong>Phone:</strong> {p.phone}</div>
              <div><strong>Allergies:</strong> <span className={p.allergies && p.allergies !== 'None known' ? 'text-amber-500 font-semibold' : ''}>{p.allergies || 'None'}</span></div>
              <div><strong>History:</strong> {p.medical_history || 'No chronic notes'}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function DoctorsPortalPage() {
  const { db } = useHospital()
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Doctors & Availability</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">Active consultants, consultation fees, and OPD slot durations.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {db.doctors.map((doc) => (
          <div key={doc.id} className="rounded-2xl glass-panel p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-indigo-600 text-white flex items-center justify-center">
                <Stethoscope className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-500 inline-flex items-center gap-1">
                <UserCheck className="w-3 h-3" /> Active OPD
              </span>
            </div>
            <div>
              <h3 className="font-bold text-base">{doc.full_name}</h3>
              <p className="text-xs text-teal-500 font-medium">{doc.department_name} · {doc.specialization}</p>
              <p className="text-xs text-slate-500 mt-0.5">{doc.qualification}</p>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between">
              <span>Mon–Sat · 09:00–17:30</span>
              <strong className="text-slate-900 dark:text-white">₹{doc.consultation_fee}</strong>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
