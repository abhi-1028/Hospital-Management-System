import { useState } from 'react'
import { AlertTriangle, CheckCircle2, Download, PackagePlus, Pill, Trash2 } from 'lucide-react'
import { Medicine3DPreview } from '../../components/visuals/Medicine3DPreview'
import { useHospital } from '../../context/HospitalContext'
import { downloadPrescriptionPdf } from '../../utils/pdf'

export function PharmacyPage() {
  const { db, addMedicineBatch, writeOffExpiredBatch, dispensePrescription, hasPermission } = useHospital()
  const [selectedMed, setSelectedMed] = useState(db.medicines[0])
  const [batchForm, setBatchForm] = useState({
    medicineId: db.medicines[0]?.id || 1,
    batchNo: '',
    expiryDate: new Date(Date.now() + 180 * 86400000).toISOString().slice(0, 10),
    quantity: 50,
    supplier: 'MedCore Pharma',
  })

  const todayStr = new Date().toISOString().slice(0, 10)
  const expiredBatches = db.batches.filter((b) => b.quantity > 0 && b.expiry_date < todayStr)
  const pendingRx = db.prescriptions.filter((r) => r.status === 'Pending')

  const handleAddBatch = async (e: React.FormEvent) => {
    e.preventDefault()
    await addMedicineBatch(batchForm)
    setBatchForm({ ...batchForm, batchNo: '' })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Pharmacy · 3D Drug Visualizer & FEFO Inventory</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Inspect 3D dosage forms & molecular hints, manage expiry batches, and dispense prescriptions atomically.
        </p>
      </div>

      {/* Top Row: 3D Preview + Quick Batch Receive */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-3">
          {selectedMed && (
            <Medicine3DPreview
              form={selectedMed.form}
              category={selectedMed.category}
              name={`${selectedMed.name} ${selectedMed.strength}`}
              moleculeHint={selectedMed.molecule_hint}
            />
          )}
          <div className="rounded-2xl glass-panel p-4 text-xs space-y-1">
            <div className="font-bold text-sm">{selectedMed?.name} ({selectedMed?.generic_name})</div>
            <div className="text-slate-500 dark:text-slate-400">
              Form: <strong>{selectedMed?.form}</strong> · Category: <strong>{selectedMed?.category}</strong> · Unit Price: <strong>₹{selectedMed?.unit_price}</strong>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {expiredBatches.length > 0 && (
            <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 space-y-2">
              <div className="flex items-center gap-2 text-rose-500 font-bold text-sm">
                <AlertTriangle className="w-4 h-4" /> Expired Batches Quarantined (Excluded from Dispensing)
              </div>
              {expiredBatches.map((b) => (
                <div key={b.id} className="flex items-center justify-between text-xs bg-white/60 dark:bg-slate-900/60 px-3 py-2 rounded-xl">
                  <span>{b.medicine_name} · Batch <strong>{b.batch_no}</strong> · Expired {b.expiry_date} ({b.quantity} units)</span>
                  {hasPermission('pharmacy.manage') && (
                    <button
                      type="button"
                      onClick={() => writeOffExpiredBatch(b.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500 text-white font-semibold"
                    >
                      <Trash2 className="w-3 h-3" /> Write Off
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {hasPermission('pharmacy.manage') && (
            <form onSubmit={handleAddBatch} className="rounded-2xl glass-panel p-5 space-y-3">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <PackagePlus className="w-4 h-4 text-emerald-500" /> Receive Medicine Batch
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={batchForm.medicineId}
                  onChange={(e) => setBatchForm({ ...batchForm, medicineId: Number(e.target.value) })}
                  className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
                >
                  {db.medicines.map((m) => (
                    <option key={m.id} value={m.id}>{m.name} {m.strength}</option>
                  ))}
                </select>
                <input required placeholder="Batch No (e.g. PCM-2026Z)" value={batchForm.batchNo} onChange={(e) => setBatchForm({ ...batchForm, batchNo: e.target.value })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
                <input required type="date" value={batchForm.expiryDate} onChange={(e) => setBatchForm({ ...batchForm, expiryDate: e.target.value })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
                <input required type="number" min={1} placeholder="Qty" value={batchForm.quantity} onChange={(e) => setBatchForm({ ...batchForm, quantity: Number(e.target.value) })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
              </div>
              <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-500 text-white text-xs font-semibold">
                Add to Inventory
              </button>
            </form>
          )}

          {/* Dispense Queue */}
          <div className="rounded-2xl glass-panel p-5 space-y-3">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <Pill className="w-4 h-4 text-teal-500" /> Pending Dispense Queue ({pendingRx.length})
            </h3>
            {pendingRx.length === 0 ? (
              <p className="text-xs text-slate-400">All prescriptions have been dispensed.</p>
            ) : (
              pendingRx.map((rx) => (
                <div key={rx.id} className="p-3.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-mono text-xs font-bold text-teal-500">{rx.rx_code} · {rx.patient_name}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {rx.items.map((i) => `${i.medicine_name} × ${i.quantity}`).join(', ')}
                    </div>
                  </div>
                  {hasPermission('pharmacy.dispense') && (
                    <button
                      type="button"
                      onClick={() => dispensePrescription(rx.id)}
                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-semibold"
                    >
                      Dispense (FEFO)
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Medicine Stock Catalog */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {db.medicines.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setSelectedMed(m)}
            className={`text-left rounded-2xl glass-panel p-4 transition border ${
              selectedMed?.id === m.id ? 'border-teal-500 ring-2 ring-teal-500/20' : 'hover:border-teal-500/40'
            }`}
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="font-bold text-sm">{m.name} {m.strength}</div>
                <div className="text-xs text-slate-500">{m.category} · {m.form}</div>
              </div>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                  m.state === 'In stock'
                    ? 'bg-emerald-500/15 text-emerald-500'
                    : m.state === 'Low stock' || m.state === 'Expiring soon'
                      ? 'bg-amber-500/15 text-amber-500'
                      : 'bg-rose-500/15 text-rose-500'
                }`}
              >
                {m.state}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs font-mono">
              <span>Unexpired Stock: <strong>{m.stock}</strong></span>
              <span>₹{m.unit_price}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

export function PrescriptionsPage() {
  const { db, currentUser, createPrescription, dispensePrescription, hasPermission } = useHospital()
  const isPatient = currentUser?.role_slug === 'patient'
  const [form, setForm] = useState({
    patientId: db.patients[0]?.id || 1,
    doctorId: currentUser?.doctor_id || db.doctors[0]?.id || 1,
    medicineId: db.medicines[0]?.id || 1,
    dosage: '500 mg',
    frequency: '1-0-1',
    days: 5,
    qty: 10,
    instructions: 'After meals',
    notes: '',
  })

  const visible = isPatient
    ? db.prescriptions.filter((p) => p.patient_id === (currentUser?.patient_id || 1))
    : db.prescriptions

  const handleWrite = async (e: React.FormEvent) => {
    e.preventDefault()
    await createPrescription(form)
    setForm({ ...form, notes: '' })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Digital Prescriptions</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">E-Prescribing connected directly to pharmacy FEFO dispensing & PDF export.</p>
      </div>

      {hasPermission('prescriptions.write') && (
        <form onSubmit={handleWrite} className="rounded-2xl glass-panel p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select value={form.patientId} onChange={(e) => setForm({ ...form, patientId: Number(e.target.value) })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
            {db.patients.map((p) => <option key={p.id} value={p.id}>{p.patient_code} · {p.first_name} {p.last_name}</option>)}
          </select>
          <select value={form.medicineId} onChange={(e) => setForm({ ...form, medicineId: Number(e.target.value) })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
            {db.medicines.map((m) => <option key={m.id} value={m.id}>{m.name} {m.strength} (Stock: {m.stock})</option>)}
          </select>
          <input required placeholder="Dosage (e.g. 500 mg)" value={form.dosage} onChange={(e) => setForm({ ...form, dosage: e.target.value })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
          <input required placeholder="Frequency (e.g. 1-0-1)" value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
          <input required type="number" min={1} placeholder="Quantity" value={form.qty} onChange={(e) => setForm({ ...form, qty: Number(e.target.value) })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
          <input placeholder="Instructions / Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
          <div className="sm:col-span-3">
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-teal-500 text-white text-xs font-semibold">
              Issue E-Prescription
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {visible.map((rx) => (
          <div key={rx.id} className="rounded-2xl glass-panel p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-sm text-teal-500">{rx.rx_code}</span>
                <span className={`text-[11px] px-2 py-0.5 rounded-full font-semibold ${rx.status === 'Dispensed' ? 'bg-emerald-500/15 text-emerald-500' : 'bg-amber-500/15 text-amber-500'}`}>
                  {rx.status}
                </span>
              </div>
              <div className="font-semibold text-sm">{rx.patient_name} · <span className="text-slate-400 font-normal">by {rx.doctor_name}</span></div>
              <div className="text-xs text-slate-500">
                {rx.items.map((it) => `${it.medicine_name} (${it.dosage}, ${it.frequency} × ${it.quantity})`).join(' | ')}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {rx.status === 'Pending' && hasPermission('pharmacy.dispense') && (
                <button type="button" onClick={() => dispensePrescription(rx.id)} className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-500 text-white text-xs font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Dispense
                </button>
              )}
              <button type="button" onClick={() => downloadPrescriptionPdf(rx)} className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold">
                <Download className="w-3.5 h-3.5" /> Rx PDF
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
