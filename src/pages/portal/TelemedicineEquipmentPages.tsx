import { useState } from 'react'
import { CheckCircle2, Cpu, Mic, MicOff, Video, VideoOff, Wrench } from 'lucide-react'
import { VitalMonitor } from '../../components/visuals/VitalMonitor'
import { useHospital } from '../../context/HospitalContext'
import type { MedicalEquipment } from '../../types/hospital'

export function TelemedicinePage() {
  const { db, currentUser, createTelemedicineSession, updateTelemedicineStatus } = useHospital()
  const isPatient = currentUser?.role_slug === 'patient'
  const [activeRoomId, setActiveRoomId] = useState<number | null>(null)
  const [micOn, setMicOn] = useState(true)
  const [camOn, setCamOn] = useState(true)
  const [form, setForm] = useState({
    patientId: currentUser?.patient_id || db.patients[0]?.id || 1,
    doctorId: db.doctors[0]?.id || 1,
    scheduledAt: new Date(Date.now() + 3600000).toISOString().slice(0, 16),
    chiefNote: '',
  })

  const sessions = isPatient
    ? db.telemedicineSessions.filter((s) => s.patient_id === (currentUser?.patient_id || 1))
    : db.telemedicineSessions

  const activeSession = sessions.find((s) => s.id === activeRoomId)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <Video className="w-6 h-6 text-teal-500" /> Virtual Telemedicine Suite
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">Encrypted video consultation rooms paired with live patient telemetry.</p>
      </div>

      {activeSession && (
        <div className="rounded-3xl bg-slate-950 text-white border border-teal-500/30 p-5 space-y-4 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-mono text-emerald-400">● LIVE ENCRYPTED ROOM · {activeSession.room_code}</span>
              <h3 className="font-bold text-lg">{activeSession.patient_name} ↔ {activeSession.doctor_name}</h3>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setMicOn((m) => !m)} className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700">
                {micOn ? <Mic className="w-4 h-4 text-teal-400" /> : <MicOff className="w-4 h-4 text-rose-400" />}
              </button>
              <button type="button" onClick={() => setCamOn((c) => !c)} className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700">
                {camOn ? <Video className="w-4 h-4 text-teal-400" /> : <VideoOff className="w-4 h-4 text-rose-400" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  updateTelemedicineStatus(activeSession.id, 'Completed', 'Remote consult completed.')
                  setActiveRoomId(null)
                }}
                className="px-4 py-2 rounded-xl bg-rose-500 text-xs font-semibold"
              >
                End Consult
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-5 h-52 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 border border-white/10 flex flex-col items-center justify-center p-4 text-center">
              <div className="w-16 h-16 rounded-full bg-teal-500/20 border border-teal-400/40 flex items-center justify-center text-2xl mb-2 animate-pulse">
                🩺
              </div>
              <div className="font-bold text-sm">{activeSession.doctor_name}</div>
              <div className="text-xs text-slate-400 mt-1">{camOn ? 'HD Video Stream Active' : 'Camera Paused'}</div>
            </div>
            <div className="lg:col-span-7">
              <VitalMonitor patientName={activeSession.patient_name} bedLabel="REMOTE WEARABLE TELEMETRY" bpm={78} spo2={98} bp="122/80" temp={36.7} compact />
            </div>
          </div>
        </div>
      )}

      <form
        onSubmit={async (e) => {
          e.preventDefault()
          await createTelemedicineSession(form)
          setForm({ ...form, chiefNote: '' })
        }}
        className="rounded-2xl glass-panel p-5 grid grid-cols-1 sm:grid-cols-4 gap-3"
      >
        {!isPatient && (
          <select value={form.patientId} onChange={(e) => setForm({ ...form, patientId: Number(e.target.value) })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
            {db.patients.map((p) => <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>)}
          </select>
        )}
        <select value={form.doctorId} onChange={(e) => setForm({ ...form, doctorId: Number(e.target.value) })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
          {db.doctors.map((d) => <option key={d.id} value={d.id}>{d.full_name}</option>)}
        </select>
        <input required placeholder="Consultation topic" value={form.chiefNote} onChange={(e) => setForm({ ...form, chiefNote: e.target.value })} className="sm:col-span-2 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
        <button type="submit" className="px-4 py-2 rounded-xl bg-teal-500 text-white text-xs font-semibold">
          Create Video Room
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sessions.map((s) => (
          <div key={s.id} className="rounded-2xl glass-panel p-5 flex items-center justify-between gap-3">
            <div>
              <div className="font-mono text-xs font-bold text-teal-500">{s.room_code} · {s.status}</div>
              <div className="font-bold text-sm mt-0.5">{s.patient_name} with {s.doctor_name}</div>
              <div className="text-xs text-slate-500 mt-1">{s.chief_note}</div>
            </div>
            {s.status !== 'Completed' && (
              <button
                type="button"
                onClick={() => {
                  updateTelemedicineStatus(s.id, 'Live')
                  setActiveRoomId(s.id)
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-indigo-600 text-white text-xs font-semibold"
              >
                Join Room
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export function EquipmentPage() {
  const { db, updateEquipmentStatus } = useHospital()
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <Cpu className="w-6 h-6 text-cyan-500" /> Biomedical Equipment & Calibration
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">MRI, ICU ventilators, defibrillators & lab analyzers maintenance tracking.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {db.equipment.map((eq) => (
          <div key={eq.id} className="rounded-2xl glass-panel p-5 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <span className="font-mono text-xs font-bold text-cyan-500">{eq.asset_code}</span>
                <h3 className="font-bold text-base mt-0.5">{eq.name}</h3>
                <p className="text-xs text-slate-500">{eq.manufacturer} · {eq.category}</p>
              </div>
              <span
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                  eq.status === 'Operational' || eq.status === 'In Use'
                    ? 'bg-emerald-500/15 text-emerald-500'
                    : 'bg-amber-500/15 text-amber-500'
                }`}
              >
                {eq.status}
              </span>
            </div>
            <div className="text-xs text-slate-500 flex justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
              <span>Last Calibrated: {eq.last_calibrated}</span>
              <span>Next Service: {eq.next_service}</span>
            </div>
            <div className="flex gap-2">
              {(['Operational', 'In Use', 'Calibration Due', 'Maintenance'] as MedicalEquipment['status'][]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => updateEquipmentStatus(eq.id, st)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                    eq.status === st ? 'bg-cyan-500 text-white border-cyan-500' : 'border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {st === 'Operational' ? <CheckCircle2 className="w-3 h-3 inline mr-1" /> : st === 'Maintenance' ? <Wrench className="w-3 h-3 inline mr-1" /> : null}
                  {st}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
