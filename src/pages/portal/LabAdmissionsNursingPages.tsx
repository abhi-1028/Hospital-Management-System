import { useState } from 'react'
import { Activity, BedDouble, Download, FlaskConical, HeartPulse, ArrowRightLeft } from 'lucide-react'
import { VitalMonitor } from '../../components/visuals/VitalMonitor'
import { WardFloorMap } from '../../components/visuals/WardFloorMap'
import { useHospital } from '../../context/HospitalContext'
import type { LabTest } from '../../types/hospital'
import { downloadLabReportPdf } from '../../utils/pdf'

export function LaboratoryPage() {
  const { db, currentUser, requestLabTest, completeLabTest, hasPermission } = useHospital()
  const isPatient = currentUser?.role_slug === 'patient'
  const [reqForm, setReqForm] = useState({
    patientId: db.patients[0]?.id || 1,
    doctorId: db.doctors[0]?.id || 1,
    catalogId: db.labCatalog[0]?.id || 1,
    priority: 'Routine' as LabTest['priority'],
    notes: '',
  })
  const [editingId, setEditingId] = useState<number | null>(null)
  const [resultVal, setResultVal] = useState('')
  const [abnormal, setAbnormal] = useState(false)
  const [remarks, setRemarks] = useState('')

  const visibleTests = isPatient
    ? db.labTests.filter((t) => t.patient_id === (currentUser?.patient_id || 1))
    : db.labTests

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault()
    await requestLabTest(reqForm)
    setReqForm({ ...reqForm, notes: '' })
  }

  const handleComplete = async (testId: number) => {
    await completeLabTest(testId, resultVal, abnormal, remarks)
    setEditingId(null)
    setResultVal('')
    setRemarks('')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Diagnostics & Laboratory</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">STAT biomarker orders, clinical validation, and instant PDF pathology reports.</p>
        </div>
      </div>

      {hasPermission('lab.request') && (
        <form onSubmit={handleRequest} className="rounded-2xl glass-panel p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
          <select value={reqForm.patientId} onChange={(e) => setReqForm({ ...reqForm, patientId: Number(e.target.value) })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
            {db.patients.map((p) => <option key={p.id} value={p.id}>{p.patient_code} · {p.first_name} {p.last_name}</option>)}
          </select>
          <select value={reqForm.catalogId} onChange={(e) => setReqForm({ ...reqForm, catalogId: Number(e.target.value) })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
            {db.labCatalog.map((c) => <option key={c.id} value={c.id}>{c.name} (₹{c.price})</option>)}
          </select>
          <select value={reqForm.priority} onChange={(e) => setReqForm({ ...reqForm, priority: e.target.value as LabTest['priority'] })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
            <option>Routine</option><option>Urgent</option><option>STAT</option>
          </select>
          <button type="submit" className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5">
            <FlaskConical className="w-4 h-4" /> Order Test
          </button>
        </form>
      )}

      <div className="space-y-3">
        {visibleTests.map((t) => (
          <div key={t.id} className="rounded-2xl glass-panel p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-cyan-500">{t.test_code}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${t.priority === 'STAT' ? 'bg-rose-500/20 text-rose-500' : 'bg-slate-500/15 text-slate-400'}`}>
                    {t.priority}
                  </span>
                  <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${t.status === 'Completed' ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-500'}`}>
                    {t.status}
                  </span>
                </div>
                <div className="font-bold text-base mt-1">{t.test_name}</div>
                <div className="text-xs text-slate-500">{t.patient_name} · Ordered by {t.doctor_name}</div>
              </div>

              <div className="flex items-center gap-2">
                {t.status !== 'Completed' && hasPermission('lab.process') && (
                  <button
                    type="button"
                    onClick={() => setEditingId(editingId === t.id ? null : t.id)}
                    className="px-3.5 py-2 rounded-xl bg-cyan-500 text-white text-xs font-semibold"
                  >
                    Enter Result
                  </button>
                )}
                {t.status === 'Completed' && (
                  <button
                    type="button"
                    onClick={() => downloadLabReportPdf(t)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                  >
                    <Download className="w-3.5 h-3.5" /> Report PDF
                  </button>
                )}
              </div>
            </div>

            {t.result && (
              <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-slate-900/70 text-xs flex flex-wrap justify-between gap-2">
                <span>
                  Observed: <strong className={t.result.is_abnormal ? 'text-rose-500' : 'text-emerald-500'}>{t.result.result_value} {t.result.unit}</strong> (Ref: {t.result.reference_range})
                </span>
                <span className="text-slate-500">{t.result.remarks}</span>
              </div>
            )}

            {editingId === t.id && (
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input placeholder="Result Value" value={resultVal} onChange={(e) => setResultVal(e.target.value)} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
                <input placeholder="Pathologist Remarks" value={remarks} onChange={(e) => setRemarks(e.target.value)} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
                <div className="flex items-center gap-3">
                  <label className="text-xs flex items-center gap-1.5">
                    <input type="checkbox" checked={abnormal} onChange={(e) => setAbnormal(e.target.checked)} /> Abnormal
                  </label>
                  <button type="button" onClick={() => handleComplete(t.id)} className="px-4 py-2 rounded-xl bg-emerald-500 text-white text-xs font-semibold">
                    Verify & Publish
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export function AdmissionsPage() {
  const { db, admitPatient, transferPatient, dischargePatient, toggleBedMaintenance, hasPermission } = useHospital()
  const availBeds = db.beds.filter((b) => b.status === 'Available')
  const [admitForm, setAdmitForm] = useState({
    patientId: db.patients[0]?.id || 1,
    doctorId: db.doctors[0]?.id || 1,
    bedId: availBeds[0]?.id || 2,
    reason: '',
  })
  const [transferTarget, setTransferTarget] = useState<Record<number, number>>({})

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Wards, Live Bed Map & Admissions</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Interactive ward floorplan enforcing one-patient-per-bed atomic rules and seamless transfers.
        </p>
      </div>

      {hasPermission('admissions.manage') && (
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            await admitPatient(admitForm)
            setAdmitForm({ ...admitForm, reason: '' })
          }}
          className="rounded-2xl glass-panel p-5 grid grid-cols-1 sm:grid-cols-4 gap-3"
        >
          <select value={admitForm.patientId} onChange={(e) => setAdmitForm({ ...admitForm, patientId: Number(e.target.value) })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
            {db.patients.map((p) => <option key={p.id} value={p.id}>{p.patient_code} · {p.first_name} {p.last_name}</option>)}
          </select>
          <select value={admitForm.doctorId} onChange={(e) => setAdmitForm({ ...admitForm, doctorId: Number(e.target.value) })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
            {db.doctors.map((d) => <option key={d.id} value={d.id}>{d.full_name}</option>)}
          </select>
          <select value={admitForm.bedId} onChange={(e) => setAdmitForm({ ...admitForm, bedId: Number(e.target.value) })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
            {availBeds.map((b) => <option key={b.id} value={b.id}>{b.ward_name} · {b.bed_number}</option>)}
          </select>
          <div className="flex gap-2">
            <input required placeholder="Reason" value={admitForm.reason} onChange={(e) => setAdmitForm({ ...admitForm, reason: e.target.value })} className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
            <button type="submit" className="px-4 py-2 rounded-xl bg-teal-500 text-white text-xs font-semibold inline-flex items-center gap-1">
              <BedDouble className="w-4 h-4" /> Admit
            </button>
          </div>
        </form>
      )}

      {/* Active Admissions Controls */}
      <div className="space-y-3">
        {db.admissions.filter((a) => a.status === 'Admitted').map((adm) => (
          <div key={adm.id} className="rounded-2xl glass-panel p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="font-mono text-xs font-bold text-teal-500">{adm.adm_code}</span>
              <div className="font-bold text-sm">{adm.patient_name} · {adm.ward_name} ({adm.bed_number})</div>
              <div className="text-xs text-slate-500">{adm.reason} · Attending: {adm.doctor_name}</div>
            </div>
            {hasPermission('admissions.manage') && (
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={transferTarget[adm.id] || availBeds[0]?.id || ''}
                  onChange={(e) => setTransferTarget({ ...transferTarget, [adm.id]: Number(e.target.value) })}
                  className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                >
                  {availBeds.map((b) => <option key={b.id} value={b.id}>Move to {b.bed_number}</option>)}
                </select>
                <button
                  type="button"
                  onClick={() => transferPatient(adm.id, transferTarget[adm.id] || availBeds[0]?.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-500 text-white text-xs font-semibold"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5" /> Transfer
                </button>
                <button
                  type="button"
                  onClick={() => dischargePatient(adm.id, 'Clinically stable for discharge with outpatient follow-up.')}
                  className="px-3 py-1.5 rounded-xl bg-rose-500 text-white text-xs font-semibold"
                >
                  Discharge
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <WardFloorMap wards={db.wards} beds={db.beds} onToggleMaintenance={hasPermission('wards.manage') ? toggleBedMaintenance : undefined} />
    </div>
  )
}

export function NursingPage() {
  const { db, recordNursingVitals, hasPermission } = useHospital()
  const [selectedRecordIdx, setSelectedRecordIdx] = useState(0)
  const activeVitals = db.nursingRecords[selectedRecordIdx] || db.nursingRecords[0]
  const [form, setForm] = useState({
    patient_id: db.admissions[0]?.patient_id || db.patients[0]?.id || 1,
    record_type: 'Vitals' as const,
    bp_systolic: 120,
    bp_diastolic: 80,
    temperature: 36.8,
    pulse: 76,
    spo2: 98,
    notes: '',
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Nursing Care & Live Telemetry</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">Continuous cardiac waveform monitor paired with rapid bedside vitals charting.</p>
      </div>

      {activeVitals && (
        <VitalMonitor
          patientName={activeVitals.patient_name}
          bedLabel="NURSING STATION TELEMETRY"
          bpm={activeVitals.pulse || 76}
          spo2={activeVitals.spo2 || 98}
          bp={`${activeVitals.bp_systolic || 120}/${activeVitals.bp_diastolic || 80}`}
          temp={activeVitals.temperature || 36.8}
          status={(activeVitals.spo2 || 98) < 94 ? 'Critical' : (activeVitals.bp_systolic || 120) > 140 ? 'Observation' : 'Stable'}
        />
      )}

      {hasPermission('nursing.record') && (
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            await recordNursingVitals(form)
            setForm({ ...form, notes: '' })
          }}
          className="rounded-2xl glass-panel p-5 grid grid-cols-2 sm:grid-cols-6 gap-3"
        >
          <select value={form.patient_id} onChange={(e) => setForm({ ...form, patient_id: Number(e.target.value) })} className="col-span-2 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
            {db.patients.map((p) => <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>)}
          </select>
          <input type="number" placeholder="Sys BP" value={form.bp_systolic} onChange={(e) => setForm({ ...form, bp_systolic: Number(e.target.value) })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
          <input type="number" placeholder="Dia BP" value={form.bp_diastolic} onChange={(e) => setForm({ ...form, bp_diastolic: Number(e.target.value) })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
          <input type="number" placeholder="Pulse" value={form.pulse} onChange={(e) => setForm({ ...form, pulse: Number(e.target.value) })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
          <input type="number" placeholder="SpO2 %" value={form.spo2} onChange={(e) => setForm({ ...form, spo2: Number(e.target.value) })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
          <input placeholder="Nursing shift note..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="col-span-2 sm:col-span-4 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
          <button type="submit" className="col-span-2 px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-fuchsia-600 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5">
            <HeartPulse className="w-4 h-4" /> Chart Vitals
          </button>
        </form>
      )}

      <div className="space-y-2.5">
        {db.nursingRecords.map((r, idx) => (
          <button
            key={r.id}
            type="button"
            onClick={() => setSelectedRecordIdx(idx)}
            className="w-full text-left rounded-2xl glass-panel p-4 flex flex-wrap items-center justify-between gap-3 hover:border-teal-500/40 transition"
          >
            <div>
              <div className="font-bold text-sm flex items-center gap-2">
                <Activity className="w-4 h-4 text-teal-500" /> {r.patient_name}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">{r.notes} · Charted by {r.nurse_name}</div>
            </div>
            <div className="flex flex-wrap gap-2 font-mono text-xs">
              <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-500">HR {r.pulse}</span>
              <span className="px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-500">SpO₂ {r.spo2}%</span>
              <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-500">BP {r.bp_systolic}/{r.bp_diastolic}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
