import { useEffect, useState } from 'react'
import { CalendarCheck2, Check, Clock, XCircle } from 'lucide-react'
import { useHospital } from '../../context/HospitalContext'

export function AppointmentsPage() {
  const { db, currentUser, getAvailableSlots, bookAppointment, updateAppointmentStatus } = useHospital()
  const isPatient = currentUser?.role_slug === 'patient'
  const [patientId, setPatientId] = useState<number>(currentUser?.patient_id || db.patients[0]?.id || 1)
  const [doctorId, setDoctorId] = useState<number>(db.doctors[0]?.id || 1)
  const [dateStr, setDateStr] = useState<string>(new Date(Date.now() + 86400000).toISOString().slice(0, 10))
  const [slots, setSlots] = useState<Array<{ start: string; end: string; free: boolean }>>([])
  const [selectedSlot, setSelectedSlot] = useState<string>('')
  const [reason, setReason] = useState('')

  useEffect(() => {
    let active = true
    getAvailableSlots(doctorId, dateStr).then((res) => {
      if (active) {
        setSlots(res)
        const firstFree = res.find((s) => s.free)
        setSelectedSlot(firstFree ? firstFree.start : '')
      }
    })
    return () => {
      active = false
    }
  }, [doctorId, dateStr, db.appointments, getAvailableSlots])

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedSlot) return
    await bookAppointment({ patientId, doctorId, date: dateStr, startTime: selectedSlot, reason })
    setReason('')
  }

  const visibleAppointments = isPatient
    ? db.appointments.filter((a) => a.patient_id === (currentUser?.patient_id || 1))
    : db.appointments

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold">Appointments & Zero-Clash Scheduling</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Real-time doctor slot availability with database-level double-booking protection.
        </p>
      </div>

      {/* Booking Panel */}
      <form onSubmit={handleBook} className="rounded-3xl glass-panel p-6 space-y-4">
        <h2 className="font-bold text-base flex items-center gap-2">
          <CalendarCheck2 className="w-5 h-5 text-teal-500" /> Book New Appointment
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {!isPatient && (
            <div>
              <label className="text-xs font-semibold text-slate-500">Patient</label>
              <select
                value={patientId}
                onChange={(e) => setPatientId(Number(e.target.value))}
                className="mt-1 w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
              >
                {db.patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.patient_code} · {p.first_name} {p.last_name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div>
            <label className="text-xs font-semibold text-slate-500">Doctor</label>
            <select
              value={doctorId}
              onChange={(e) => setDoctorId(Number(e.target.value))}
              className="mt-1 w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
            >
              {db.doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.full_name} ({d.department_name})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500">Date</label>
            <input
              type="date"
              value={dateStr}
              min={new Date().toISOString().slice(0, 10)}
              onChange={(e) => setDateStr(e.target.value)}
              className="mt-1 w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 mb-2">
            <Clock className="w-3.5 h-3.5" /> Available Time Slots
          </label>
          <div className="flex flex-wrap gap-2">
            {slots.map((s) => (
              <button
                key={s.start}
                type="button"
                disabled={!s.free}
                onClick={() => setSelectedSlot(s.start)}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold border transition ${
                  !s.free
                    ? 'opacity-35 line-through cursor-not-allowed border-slate-300 dark:border-slate-700'
                    : selectedSlot === s.start
                      ? 'bg-teal-500 text-white border-teal-500 shadow'
                      : 'border-slate-200 dark:border-slate-700 hover:border-teal-500'
                }`}
              >
                {s.start} – {s.end}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            required
            placeholder="Reason for consultation (e.g. chest check-up, fever review)"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="flex-1 px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm"
          />
          <button
            type="submit"
            disabled={!selectedSlot}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-violet-600 text-white text-sm font-semibold disabled:opacity-50"
          >
            Confirm Slot
          </button>
        </div>
      </form>

      {/* Appointment Queue */}
      <div className="rounded-2xl glass-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100/80 dark:bg-slate-900/80 text-xs uppercase text-slate-500">
              <tr>
                <th className="p-3.5">Code</th>
                <th className="p-3.5">Patient</th>
                <th className="p-3.5">Doctor</th>
                <th className="p-3.5">Schedule</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {visibleAppointments.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="p-3.5 font-mono text-xs font-bold">{a.appt_code}</td>
                  <td className="p-3.5 font-medium">{a.patient_name}</td>
                  <td className="p-3.5">
                    <div>{a.doctor_name}</div>
                    <div className="text-xs text-slate-400">{a.department_name}</div>
                  </td>
                  <td className="p-3.5 font-mono text-xs">{a.appt_date} · {a.start_time}–{a.end_time}</td>
                  <td className="p-3.5">
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        a.status === 'Confirmed'
                          ? 'bg-emerald-500/15 text-emerald-500'
                          : a.status === 'Pending'
                            ? 'bg-amber-500/15 text-amber-500'
                            : a.status === 'Completed'
                              ? 'bg-cyan-500/15 text-cyan-500'
                              : 'bg-rose-500/15 text-rose-500'
                      }`}
                    >
                      {a.status}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <div className="flex items-center gap-1.5">
                      {a.status === 'Pending' && !isPatient && (
                        <button
                          type="button"
                          onClick={() => updateAppointmentStatus(a.id, 'Confirmed')}
                          className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-500 hover:bg-emerald-500/25"
                          title="Confirm"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {a.status === 'Confirmed' && !isPatient && (
                        <button
                          type="button"
                          onClick={() => updateAppointmentStatus(a.id, 'Completed')}
                          className="px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-500 text-xs font-semibold"
                        >
                          Complete
                        </button>
                      )}
                      {(a.status === 'Pending' || a.status === 'Confirmed') && (
                        <button
                          type="button"
                          onClick={() => updateAppointmentStatus(a.id, 'Cancelled')}
                          className="p-1.5 rounded-lg bg-rose-500/15 text-rose-500 hover:bg-rose-500/25"
                          title="Cancel"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
