import { useState } from 'react'
import { Droplet, Plus } from 'lucide-react'
import { useHospital } from '../../context/HospitalContext'
import type { BloodUnit } from '../../types/hospital'

const GROUPS: BloodUnit['blood_group'][] = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-']

export function BloodBankPage() {
  const { db, addBloodUnit, createBloodRequest, issueBloodUnit } = useHospital()
  const [unitForm, setUnitForm] = useState({
    bag_code: '',
    blood_group: 'O+' as BloodUnit['blood_group'],
    component: 'Packed RBC' as BloodUnit['component'],
    units_ml: 450,
    donor_alias: '',
    expiry_date: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
  })
  const [reqForm, setReqForm] = useState({
    patient_id: db.patients[0]?.id || 1,
    blood_group: 'O+',
    component: 'Packed RBC',
    units_needed: 1,
    urgency: 'Urgent' as const,
    notes: '',
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <Droplet className="w-6 h-6 text-rose-500" /> Blood Bank & Cross-Match Registry
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Real-time blood component inventory across all 8 ABO/Rh groups with atomic bag issuance.
        </p>
      </div>

      {/* ABO/Rh Group Gauges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {GROUPS.map((grp) => {
          const count = db.bloodUnits.filter((b) => b.blood_group === grp && b.status === 'Available').length
          return (
            <div key={grp} className="rounded-2xl glass-panel p-4 text-center">
              <div className="text-xl font-black text-rose-500 font-mono">{grp}</div>
              <div className="text-2xl font-extrabold mt-1">{count}</div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400">Units Ready</div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Add Donor Bag */}
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            await addBloodUnit(unitForm)
            setUnitForm({ ...unitForm, bag_code: '', donor_alias: '' })
          }}
          className="rounded-2xl glass-panel p-5 space-y-3"
        >
          <h3 className="font-bold text-sm">Log Screened Donor Unit</h3>
          <div className="grid grid-cols-2 gap-2.5">
            <input required placeholder="Bag Code (e.g. BB-O-109)" value={unitForm.bag_code} onChange={(e) => setUnitForm({ ...unitForm, bag_code: e.target.value })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
            <input required placeholder="Donor Alias" value={unitForm.donor_alias} onChange={(e) => setUnitForm({ ...unitForm, donor_alias: e.target.value })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
            <select value={unitForm.blood_group} onChange={(e) => setUnitForm({ ...unitForm, blood_group: e.target.value as BloodUnit['blood_group'] })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
              {GROUPS.map((g) => <option key={g}>{g}</option>)}
            </select>
            <select value={unitForm.component} onChange={(e) => setUnitForm({ ...unitForm, component: e.target.value as BloodUnit['component'] })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
              {['Packed RBC', 'Whole Blood', 'Fresh Frozen Plasma', 'Platelets'].map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-500 text-white text-xs font-semibold">
            <Plus className="w-4 h-4" /> Store Blood Unit
          </button>
        </form>

        {/* Request Blood */}
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            await createBloodRequest(reqForm)
            setReqForm({ ...reqForm, notes: '' })
          }}
          className="rounded-2xl glass-panel p-5 space-y-3"
        >
          <h3 className="font-bold text-sm">Create Cross-Match Request</h3>
          <div className="grid grid-cols-2 gap-2.5">
            <select value={reqForm.patient_id} onChange={(e) => setReqForm({ ...reqForm, patient_id: Number(e.target.value) })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
              {db.patients.map((p) => <option key={p.id} value={p.id}>{p.first_name} {p.last_name} ({p.blood_group})</option>)}
            </select>
            <select value={reqForm.blood_group} onChange={(e) => setReqForm({ ...reqForm, blood_group: e.target.value })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
              {GROUPS.map((g) => <option key={g}>{g}</option>)}
            </select>
            <select value={reqForm.component} onChange={(e) => setReqForm({ ...reqForm, component: e.target.value })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
              {['Packed RBC', 'Whole Blood', 'Fresh Frozen Plasma', 'Platelets'].map((c) => <option key={c}>{c}</option>)}
            </select>
            <input placeholder="Indication / OT note" value={reqForm.notes} onChange={(e) => setReqForm({ ...reqForm, notes: e.target.value })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
          </div>
          <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-500 text-white text-xs font-semibold">
            Submit Blood Request
          </button>
        </form>
      </div>

      {/* Open Requests */}
      <div className="space-y-2.5">
        {db.bloodRequests.map((req) => {
          const matchingBag = db.bloodUnits.find((u) => u.blood_group === req.blood_group && u.status === 'Available')
          return (
            <div key={req.id} className="rounded-2xl glass-panel p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-rose-500">{req.request_code}</span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-rose-500/15 text-rose-500">{req.blood_group}</span>
                  <span className="text-xs text-slate-400">{req.component} · {req.urgency}</span>
                </div>
                <div className="font-semibold text-sm mt-0.5">{req.patient_name} · <span className="text-slate-400 font-normal">{req.notes}</span></div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-200 dark:bg-slate-800">{req.status}</span>
                {req.status !== 'Issued' && matchingBag && (
                  <button
                    type="button"
                    onClick={() => issueBloodUnit(req.id, matchingBag.id)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500 text-white text-xs font-semibold"
                  >
                    Issue {matchingBag.bag_code}
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
