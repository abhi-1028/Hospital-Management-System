import { useState } from 'react'
import { CreditCard, Download, Plus, Receipt, Scissors } from 'lucide-react'
import { useHospital } from '../../context/HospitalContext'
import type { Surgery } from '../../types/hospital'
import { downloadInvoicePdf } from '../../utils/pdf'

export function SurgeryPage() {
  const { db, scheduleSurgery, updateSurgeryStatus, hasPermission } = useHospital()
  const [form, setForm] = useState({
    patient_id: db.patients[0]?.id || 1,
    surgeon_id: db.doctors[0]?.id || 1,
    procedure_name: '',
    operating_room: 'OT-1 (Orthopaedic)',
    scheduled_start: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
    duration_minutes: 90,
    pre_op_notes: '',
    charge: 45000,
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <Scissors className="w-6 h-6 text-violet-500" /> Surgery & Operating Theatre
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">OT scheduling synchronized with surgeon availability and billing.</p>
      </div>

      {hasPermission('surgery.manage') && (
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            await scheduleSurgery(form)
            setForm({ ...form, procedure_name: '', pre_op_notes: '' })
          }}
          className="rounded-2xl glass-panel p-5 grid grid-cols-1 sm:grid-cols-3 gap-3"
        >
          <select value={form.patient_id} onChange={(e) => setForm({ ...form, patient_id: Number(e.target.value) })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
            {db.patients.map((p) => <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>)}
          </select>
          <select value={form.surgeon_id} onChange={(e) => setForm({ ...form, surgeon_id: Number(e.target.value) })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
            {db.doctors.map((d) => <option key={d.id} value={d.id}>{d.full_name}</option>)}
          </select>
          <input required placeholder="Procedure Name" value={form.procedure_name} onChange={(e) => setForm({ ...form, procedure_name: e.target.value })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
          <select value={form.operating_room} onChange={(e) => setForm({ ...form, operating_room: e.target.value })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
            <option>OT-1 (Orthopaedic)</option>
            <option>OT-2 (General & Neuro)</option>
            <option>Cath Lab 1</option>
          </select>
          <input type="datetime-local" value={form.scheduled_start} onChange={(e) => setForm({ ...form, scheduled_start: e.target.value })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
          <button type="submit" className="px-4 py-2 rounded-xl bg-violet-500 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5">
            <Plus className="w-4 h-4" /> Schedule OT
          </button>
        </form>
      )}

      <div className="space-y-3">
        {db.surgeries.map((s) => (
          <div key={s.id} className="rounded-2xl glass-panel p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-violet-500">{s.surgery_code}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 font-semibold">{s.operating_room}</span>
              </div>
              <div className="font-bold text-base mt-1">{s.procedure_name}</div>
              <div className="text-xs text-slate-500">
                Patient: {s.patient_name} · Surgeon: {s.surgeon_name} · {s.scheduled_start.replace('T', ' ')} ({s.duration_minutes}m)
              </div>
            </div>
            <div className="flex items-center gap-2">
              {hasPermission('surgery.manage') ? (
                <select
                  value={s.status}
                  onChange={(e) => updateSurgeryStatus(s.id, e.target.value as Surgery['status'])}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                >
                  {['Scheduled', 'In Progress', 'Completed', 'Cancelled'].map((st) => <option key={st}>{st}</option>)}
                </select>
              ) : (
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-violet-500/15 text-violet-500">{s.status}</span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function BillingPage() {
  const { db, currentUser, createInvoice, recordPayment, hasPermission } = useHospital()
  const isPatient = currentUser?.role_slug === 'patient'
  const [invForm, setInvForm] = useState({
    patientId: db.patients[0]?.id || 1,
    itemType: 'Consultation',
    description: 'Specialist Consultation & Telemetry',
    qty: 1,
    unitPrice: 900,
    discount: 0,
    taxPercent: 5,
    notes: '',
  })
  const [payOpenId, setPayOpenId] = useState<number | null>(null)
  const [payAmount, setPayAmount] = useState(500)
  const [payMethod, setPayMethod] = useState('UPI')
  const [payRef, setPayRef] = useState('')

  const visibleInvoices = isPatient
    ? db.invoices.filter((i) => i.patient_id === (currentUser?.patient_id || 1))
    : db.invoices

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <Receipt className="w-6 h-6 text-amber-500" /> Billing, Simulated Payments & PDF Receipts
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Payments are simulated for demonstration. Download professional PDF invoices anytime.
        </p>
      </div>

      {hasPermission('billing.manage') && (
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            await createInvoice(invForm)
          }}
          className="rounded-2xl glass-panel p-5 grid grid-cols-1 sm:grid-cols-5 gap-3"
        >
          <select value={invForm.patientId} onChange={(e) => setInvForm({ ...invForm, patientId: Number(e.target.value) })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
            {db.patients.map((p) => <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>)}
          </select>
          <select value={invForm.itemType} onChange={(e) => setInvForm({ ...invForm, itemType: e.target.value })} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
            {['Consultation', 'Laboratory', 'Medicine', 'Admission', 'Surgery', 'Other'].map((t) => <option key={t}>{t}</option>)}
          </select>
          <input required placeholder="Description" value={invForm.description} onChange={(e) => setInvForm({ ...invForm, description: e.target.value })} className="sm:col-span-2 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
          <div className="flex gap-2">
            <input type="number" min={1} placeholder="Price" value={invForm.unitPrice} onChange={(e) => setInvForm({ ...invForm, unitPrice: Number(e.target.value) })} className="w-24 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
            <button type="submit" className="flex-1 px-3 py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs">
              + Invoice
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {visibleInvoices.map((inv) => {
          const balance = Math.max(0, Number((inv.total - inv.amount_paid).toFixed(2)))
          return (
            <div key={inv.id} className="rounded-2xl glass-panel p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-sm text-amber-500">{inv.invoice_ref}</span>
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                        inv.status === 'Paid'
                          ? 'bg-emerald-500/15 text-emerald-500'
                          : inv.status === 'Partially Paid'
                            ? 'bg-amber-500/15 text-amber-500'
                            : 'bg-rose-500/15 text-rose-500'
                      }`}
                    >
                      {inv.status}
                    </span>
                  </div>
                  <div className="font-bold text-base mt-0.5">{inv.patient_name}</div>
                  <div className="text-xs text-slate-500">
                    Total: <strong>₹{inv.total.toLocaleString()}</strong> · Paid: <strong>₹{inv.amount_paid.toLocaleString()}</strong> · Balance: <strong className="text-rose-500">₹{balance.toLocaleString()}</strong>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {balance > 0 && hasPermission('billing.manage') && (
                    <button
                      type="button"
                      onClick={() => {
                        setPayOpenId(payOpenId === inv.id ? null : inv.id)
                        setPayAmount(balance)
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 text-white text-xs font-semibold"
                    >
                      <CreditCard className="w-3.5 h-3.5" /> Record Payment
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => downloadInvoicePdf(inv)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                  >
                    <Download className="w-3.5 h-3.5" /> PDF Receipt
                  </button>
                </div>
              </div>

              {payOpenId === inv.id && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <input type="number" step="0.01" max={balance} value={payAmount} onChange={(e) => setPayAmount(Number(e.target.value))} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
                  <select value={payMethod} onChange={(e) => setPayMethod(e.target.value)} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm">
                    {['UPI', 'Card', 'Cash', 'Net Banking', 'Insurance'].map((m) => <option key={m}>{m}</option>)}
                  </select>
                  <input placeholder="Transaction Ref (optional)" value={payRef} onChange={(e) => setPayRef(e.target.value)} className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm" />
                  <button
                    type="button"
                    onClick={async () => {
                      await recordPayment(inv.id, payAmount, payMethod, payRef, 'Recorded in portal')
                      setPayOpenId(null)
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-500 text-white text-xs font-semibold"
                  >
                    Confirm Payment
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
