import { useState } from 'react'
import { Ambulance as AmbulanceIcon, Plus, Siren } from 'lucide-react'
import { VitalMonitor } from '../../components/visuals/VitalMonitor'
import { useHospital } from '../../context/HospitalContext'
import type { EmergencyCase } from '../../types/hospital'

const ESI_COLORS: Record<number, string> = {
  1: 'bg-rose-500 text-white',
  2: 'bg-orange-500 text-white',
  3: 'bg-amber-500 text-slate-950',
  4: 'bg-cyan-500 text-white',
  5: 'bg-emerald-500 text-white',
}

export function EmergencyPage() {
  const { db, addEmergencyCase, updateEmergencyStatus, updateAmbulanceStatus } = useHospital()
  const [activeCase, setActiveCase] = useState(db.emergencyCases[0])
  const [form, setForm] = useState({
    patient_name: '',
    age_gender: '34Y / Male',
    chief_complaint: '',
    esi_level: 2 as 1 | 2 | 3 | 4 | 5,
    arrival_mode: 'Ambulance',
    heart_rate: 108,
    bp_reading: '142/90',
    spo2: 95,
    temperature: 37.2,
    notes: '',
  })

  const handleLog = async (e: React.FormEvent) => {
    e.preventDefault()
    await addEmergencyCase(form)
    setForm({ ...form, patient_name: '', chief_complaint: '', notes: '' })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <Siren className="w-6 h-6 text-rose-500 animate-pulse" /> Emergency Triage & Ambulance EMS
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            ESI 1–5 live resuscitation board synced with ALS/BLS/Neonatal ambulance telemetry.
          </p>
        </div>
      </div>

      {activeCase && (
        <VitalMonitor
          patientName={`${activeCase.triage_code} · ${activeCase.patient_name} (${activeCase.chief_complaint})`}
          bedLabel={`EMERGENCY BAY · ESI-${activeCase.esi_level}`}
          bpm={activeCase.heart_rate}
          spo2={activeCase.spo2}
          bp={activeCase.bp_reading}
          temp={activeCase.temperature}
          status={activeCase.esi_level <= 2 ? 'Critical' : 'Observation'}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Triage Intake + Queue */}
        <div className="lg:col-span-7 space-y-4">
          <form onSubmit={handleLog} className="rounded-2xl glass-panel p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input required placeholder="Patient Name" value={form.patient_name} onChange={(e) => setForm({ ...form, patient_name: e.target.value })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
            <input required placeholder="Chief Complaint" value={form.chief_complaint} onChange={(e) => setForm({ ...form, chief_complaint: e.target.value })} className="sm:col-span-2 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
            <select value={form.esi_level} onChange={(e) => setForm({ ...form, esi_level: Number(e.target.value) as 1 | 2 | 3 | 4 | 5 })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
              <option value={1}>ESI-1 Resuscitation</option>
              <option value={2}>ESI-2 Emergent</option>
              <option value={3}>ESI-3 Urgent</option>
              <option value={4}>ESI-4 Less Urgent</option>
              <option value={5}>ESI-5 Non-Urgent</option>
            </select>
            <input type="number" placeholder="HR" value={form.heart_rate} onChange={(e) => setForm({ ...form, heart_rate: Number(e.target.value) })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
            <button type="submit" className="px-4 py-2 rounded-xl bg-rose-500 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5">
              <Plus className="w-4 h-4" /> Log Emergency
            </button>
          </form>

          <div className="space-y-3">
            {db.emergencyCases.map((ec) => (
              <div
                key={ec.id}
                onClick={() => setActiveCase(ec)}
                className="cursor-pointer rounded-2xl glass-panel p-4 hover:border-rose-500/40 transition flex flex-wrap items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${ESI_COLORS[ec.esi_level]}`}>
                      ESI-{ec.esi_level}
                    </span>
                    <span className="font-mono text-xs font-bold">{ec.triage_code}</span>
                    <span className="text-xs text-slate-400">{ec.arrival_mode}</span>
                  </div>
                  <div className="font-bold text-sm">{ec.patient_name} <span className="font-normal text-slate-400">({ec.age_gender})</span></div>
                  <div className="text-xs text-slate-500">{ec.chief_complaint}</div>
                </div>

                <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  <select
                    value={ec.status}
                    onChange={(e) => updateEmergencyStatus(ec.id, e.target.value as EmergencyCase['status'])}
                    className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                  >
                    {['Triage', 'Resuscitation', 'Under Observation', 'Admitted', 'Discharged'].map((st) => (
                      <option key={st}>{st}</option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Ambulance Fleet Dispatch */}
        <div className="lg:col-span-5 space-y-3">
          <h3 className="font-bold text-sm flex items-center gap-2">
            <AmbulanceIcon className="w-4 h-4 text-teal-500" /> Live Ambulance Fleet
          </h3>
          {db.ambulances.map((amb) => (
            <div key={amb.id} className="rounded-2xl glass-panel p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-mono text-xs font-bold text-teal-500">{amb.vehicle_code}</span> · <span className="text-xs font-semibold">{amb.plate_number}</span>
                  <div className="text-sm font-bold mt-0.5">{amb.ambulance_type}</div>
                </div>
                <span
                  className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                    amb.status === 'Available'
                      ? 'bg-emerald-500/15 text-emerald-500'
                      : amb.status === 'Dispatched'
                        ? 'bg-rose-500/15 text-rose-500 animate-pulse'
                        : 'bg-amber-500/15 text-amber-500'
                  }`}
                >
                  {amb.status}
                </span>
              </div>
              <div className="text-xs text-slate-500">
                Crew: {amb.driver_name} & {amb.paramedic_name} · {amb.current_zone}
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(['Available', 'Dispatched', 'On Scene', 'Returning'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => updateAmbulanceStatus(amb.id, st)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                      amb.status === st ? 'bg-teal-500 text-white border-teal-500' : 'border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
