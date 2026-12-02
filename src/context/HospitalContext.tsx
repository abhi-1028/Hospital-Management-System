import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { ROLES } from '../constants/roles'
import { createInitialDemoDb, type DemoDatabase } from '../data/demoStore'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type {
  Admission,
  Appointment,
  Bed,
  BloodRequest,
  BloodUnit,
  EmergencyCase,
  Invoice,
  LabTest,
  MedicalEquipment,
  Medicine,
  NursingRecord,
  Patient,
  Prescription,
  RoleSlug,
  Surgery,
  TelemedicineSession,
  UserAccount,
} from '../types/hospital'

const STORAGE_KEY = 'aj_hospital_cloud_state_v1'
const USER_KEY = 'aj_hospital_active_user_v1'
const THEME_KEY = 'aj_hospital_theme_v1'

interface HospitalContextValue {
  db: DemoDatabase
  currentUser: UserAccount | null
  supabaseLive: boolean
  darkMode: boolean
  toggleDarkMode: () => void
  toast: { type: 'success' | 'error' | 'info'; message: string } | null
  notifyToast: (message: string, type?: 'success' | 'error' | 'info') => void
  hasPermission: (perm: string) => boolean
  loginWithCredentials: (usernameOrEmail: string, password: string) => Promise<boolean>
  quickLoginRole: (roleSlug: RoleSlug) => Promise<boolean>
  registerPatientAccount: (payload: {
    fullName: string
    email: string
    password: string
    phone: string
    dob: string
    gender: 'Male' | 'Female' | 'Other'
    bloodGroup: string
  }) => Promise<boolean>
  logout: () => Promise<void>
  resetDemoData: () => void
  // Business actions
  getAvailableSlots: (doctorId: number, dateStr: string) => Promise<Array<{ start: string; end: string; free: boolean }>>
  bookAppointment: (input: { patientId: number; doctorId: number; date: string; startTime: string; reason: string }) => Promise<void>
  updateAppointmentStatus: (apptId: number, status: Appointment['status']) => Promise<void>
  createPatient: (p: Omit<Patient, 'id' | 'patient_code' | 'is_active'>) => Promise<void>
  createPrescription: (input: { patientId: number; doctorId: number; medicineId: number; dosage: string; frequency: string; days: number; qty: number; instructions: string; notes: string }) => Promise<void>
  dispensePrescription: (rxId: number) => Promise<void>
  addMedicineBatch: (input: { medicineId: number; batchNo: string; expiryDate: string; quantity: number; supplier: string }) => Promise<void>
  writeOffExpiredBatch: (batchId: number) => Promise<void>
  requestLabTest: (input: { patientId: number; doctorId: number; catalogId: number; priority: LabTest['priority']; notes: string }) => Promise<void>
  completeLabTest: (testId: number, resultValue: string, isAbnormal: boolean, remarks: string) => Promise<void>
  admitPatient: (input: { patientId: number; doctorId: number; bedId: number; reason: string }) => Promise<void>
  transferPatient: (admissionId: number, newBedId: number) => Promise<void>
  dischargePatient: (admissionId: number, summary: string) => Promise<void>
  toggleBedMaintenance: (bed: Bed) => Promise<void>
  recordNursingVitals: (input: Omit<NursingRecord, 'id' | 'patient_name' | 'nurse_name' | 'recorded_at'>) => Promise<void>
  scheduleSurgery: (input: Omit<Surgery, 'id' | 'surgery_code' | 'patient_name' | 'surgeon_name' | 'status'>) => Promise<void>
  updateSurgeryStatus: (surgeryId: number, status: Surgery['status']) => Promise<void>
  createInvoice: (input: { patientId: number; description: string; itemType: string; qty: number; unitPrice: number; discount: number; taxPercent: number; notes: string }) => Promise<void>
  recordPayment: (invoiceId: number, amount: number, method: string, txRef: string, note: string) => Promise<void>
  addEmergencyCase: (input: Omit<EmergencyCase, 'id' | 'triage_code' | 'arrived_at' | 'status'>) => Promise<void>
  updateEmergencyStatus: (id: number, status: EmergencyCase['status']) => Promise<void>
  updateAmbulanceStatus: (id: number, status: DemoDatabase['ambulances'][number]['status'], zone?: string) => Promise<void>
  issueBloodUnit: (requestId: number, bagId: number) => Promise<void>
  createBloodRequest: (input: Omit<BloodRequest, 'id' | 'request_code' | 'patient_name' | 'status' | 'requested_at'>) => Promise<void>
  addBloodUnit: (input: Omit<BloodUnit, 'id' | 'status'>) => Promise<void>
  updateTelemedicineStatus: (id: number, status: TelemedicineSession['status'], summary?: string) => Promise<void>
  createTelemedicineSession: (input: { patientId: number; doctorId: number; scheduledAt: string; chiefNote: string }) => Promise<void>
  updateEquipmentStatus: (id: number, status: MedicalEquipment['status']) => Promise<void>
  markNotificationRead: (id: number) => void
  submitContactMessage: (input: { name: string; email: string; subject: string; message: string }) => Promise<void>
  updateHospitalInfo: (key: string, value: string) => void
  toggleRolePermission: (role: RoleSlug, perm: string) => void
}

const HospitalContext = createContext<HospitalContextValue | null>(null)

function loadSavedDb(): DemoDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as DemoDatabase
      if (parsed && parsed.users && parsed.wards && parsed.medicines) {
        return parsed
      }
    }
  } catch {
    // ignore corrupted storage
  }
  return createInitialDemoDb()
}

export function HospitalProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<DemoDatabase>(() => loadSavedDb())
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    try {
      const raw = localStorage.getItem(USER_KEY)
      return raw ? (JSON.parse(raw) as UserAccount) : null
    } catch {
      return null
    }
  })
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved) return saved === 'dark'
    return true // default to sleek dark clinical cockpit
  })
  const [toast, setToast] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
    localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light')
  }, [darkMode])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
    } catch {
      // ignore quota errors
    }
  }, [db])

  useEffect(() => {
    if (currentUser) localStorage.setItem(USER_KEY, JSON.stringify(currentUser))
    else localStorage.removeItem(USER_KEY)
  }, [currentUser])

  const notifyToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, type })
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev))
    }, 3800)
  }, [])

  // Sync live Supabase data when env vars are configured
  const syncFromSupabase = useCallback(async () => {
    if (!supabase) return
    try {
      const [
        deptsRes,
        docsRes,
        wardsRes,
        bedsRes,
        medsRes,
        catalogRes,
        infoRes,
      ] = await Promise.all([
        supabase.from('departments').select('*').order('id'),
        supabase.from('doctors').select('*, users(full_name, email), departments(name)').order('id'),
        supabase.from('wards').select('*').order('id'),
        supabase.from('beds').select('*, wards(name)').order('id'),
        supabase.from('medicines').select('*').order('name'),
        supabase.from('lab_catalog').select('*').order('id'),
        supabase.from('hospital_info').select('key, value'),
      ])

      setDb((prev) => {
        const next = { ...prev }
        if (deptsRes.data?.length) next.departments = deptsRes.data
        if (docsRes.data?.length) {
          next.doctors = docsRes.data.map((d: Record<string, unknown>) => ({
            id: d.id as number,
            user_id: d.user_id as number,
            full_name: ((d.users as Record<string, string>)?.full_name) || 'Doctor',
            email: ((d.users as Record<string, string>)?.email) || '',
            department_id: d.department_id as number,
            department_name: ((d.departments as Record<string, string>)?.name) || 'General',
            specialization: d.specialization as string,
            qualification: d.qualification as string,
            experience_years: d.experience_years as number,
            consultation_fee: Number(d.consultation_fee),
            slot_minutes: d.slot_minutes as number,
            bio: (d.bio as string) || '',
            is_public: Boolean(d.is_public),
            is_active: Boolean(d.is_active),
          }))
        }
        if (wardsRes.data?.length) next.wards = wardsRes.data
        if (bedsRes.data?.length) {
          next.beds = bedsRes.data.map((b: Record<string, unknown>) => ({
            id: b.id as number,
            ward_id: b.ward_id as number,
            ward_name: ((b.wards as Record<string, string>)?.name) || '',
            bed_number: b.bed_number as string,
            status: b.status as Bed['status'],
          }))
        }
        if (medsRes.data?.length) {
          next.medicines = medsRes.data.map((m: Record<string, unknown>) => ({
            ...(m as unknown as Medicine),
            stock: prev.medicines.find((pm) => pm.id === m.id)?.stock ?? 100,
            expired_qty: 0,
            state: 'In stock',
          }))
        }
        if (catalogRes.data?.length) next.labCatalog = catalogRes.data
        if (infoRes.data?.length) {
          const infoMap: Record<string, string> = { ...prev.hospitalInfo }
          infoRes.data.forEach((row: { key: string; value: string }) => {
            infoMap[row.key] = row.value
          })
          next.hospitalInfo = infoMap
        }
        return next
      })
    } catch {
      // Keep graceful local seed if remote tables aren't migrated yet
    }
  }, [])

  useEffect(() => {
    if (isSupabaseConfigured) {
      syncFromSupabase()
    }
  }, [syncFromSupabase])

  const appendAudit = useCallback((action: string, entity: string, entityId: string, detail: string) => {
    setDb((prev) => ({
      ...prev,
      auditLog: [
        {
          id: Date.now(),
          user_name: currentUser?.full_name || 'System',
          action,
          entity,
          entity_id: entityId,
          detail,
          created_at: new Date().toISOString(),
        },
        ...prev.auditLog.slice(0, 99),
      ],
    }))
  }, [currentUser])

  const hasPermission = useCallback(
    (perm: string) => {
      if (!currentUser) return false
      const livePerms = db.rolePermissions[currentUser.role_slug] || currentUser.permissions
      return livePerms.includes(perm)
    },
    [currentUser, db.rolePermissions]
  )

  const loginWithCredentials = async (usernameOrEmail: string, password: string): Promise<boolean> => {
    const q = usernameOrEmail.trim().toLowerCase()
    const matchedRole = ROLES.find(
      (r) => r.demoUsername.toLowerCase() === q || r.demoEmail.toLowerCase() === q
    )

    if (supabase) {
      const email = matchedRole ? matchedRole.demoEmail : q.includes('@') ? q : `${q}@aj-hospital.example`
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (!error && data.user) {
        const { data: userRow } = await supabase
          .from('users')
          .select('*, roles(slug, name), departments(name)')
          .eq('auth_user_id', data.user.id)
          .single()
        if (userRow) {
          const roleSlug = (userRow.roles as { slug: RoleSlug }).slug
          const acct: UserAccount = {
            id: userRow.id,
            username: userRow.username,
            email: userRow.email,
            full_name: userRow.full_name,
            phone: userRow.phone,
            role_slug: roleSlug,
            role_name: (userRow.roles as { name: string }).name,
            department_id: userRow.department_id,
            department_name: (userRow.departments as { name: string } | null)?.name,
            is_active: userRow.is_active,
            permissions: db.rolePermissions[roleSlug] || [],
          }
          setCurrentUser(acct)
          notifyToast(`Signed in via Supabase Auth as ${acct.full_name}`, 'success')
          return true
        }
      }
      if (error) {
        notifyToast(error.message, 'error')
        return false
      }
    }

    // Interactive Sandbox / Demo credentials check
    if (matchedRole && password === matchedRole.demoPassword) {
      const userObj = db.users.find((u) => u.role_slug === matchedRole.slug)!
      setCurrentUser({ ...userObj, permissions: db.rolePermissions[matchedRole.slug] })
      notifyToast(`Welcome back, ${userObj.full_name} (${matchedRole.name})`, 'success')
      return true
    }

    const customUser = db.users.find(
      (u) => (u.username.toLowerCase() === q || u.email.toLowerCase() === q) && password.length >= 6
    )
    if (customUser) {
      setCurrentUser(customUser)
      notifyToast(`Signed in as ${customUser.full_name}`, 'success')
      return true
    }

    notifyToast('Invalid username/email or password.', 'error')
    return false
  }

  const quickLoginRole = async (roleSlug: RoleSlug): Promise<boolean> => {
    const meta = ROLES.find((r) => r.slug === roleSlug)
    if (!meta) return false
    if (supabase) {
      return loginWithCredentials(meta.demoEmail, meta.demoPassword)
    }
    const userObj = db.users.find((u) => u.role_slug === roleSlug)!
    setCurrentUser({ ...userObj, permissions: db.rolePermissions[roleSlug] })
    notifyToast(`Signed in as ${userObj.full_name} (${meta.name})`, 'success')
    return true
  }

  const registerPatientAccount: HospitalContextValue['registerPatientAccount'] = async (payload) => {
    if (supabase) {
      const { error } = await supabase.auth.signUp({
        email: payload.email,
        password: payload.password,
        options: { data: { full_name: payload.fullName } },
      })
      if (error) {
        notifyToast(error.message, 'error')
        return false
      }
    }
    const parts = payload.fullName.trim().split(/\s+/)
    const firstName = parts[0] || 'Patient'
    const lastName = parts.slice(1).join(' ') || 'User'
    const newPatientId = Math.max(0, ...db.patients.map((p) => p.id)) + 1
    const newUserId = Math.max(0, ...db.users.map((u) => u.id)) + 1
    const code = `PAT-${String(newPatientId).padStart(5, '0')}`
    const newPatient: Patient = {
      id: newPatientId,
      patient_code: code,
      user_id: newUserId,
      first_name: firstName,
      last_name: lastName,
      dob: payload.dob,
      gender: payload.gender,
      blood_group: payload.bloodGroup,
      phone: payload.phone,
      email: payload.email,
      is_active: true,
    }
    const newUser: UserAccount = {
      id: newUserId,
      username: payload.email.split('@')[0],
      email: payload.email,
      full_name: payload.fullName,
      phone: payload.phone,
      role_slug: 'patient',
      role_name: 'Patient',
      is_active: true,
      permissions: [],
      patient_id: newPatientId,
    }
    setDb((prev) => ({
      ...prev,
      patients: [newPatient, ...prev.patients],
      users: [...prev.users, newUser],
    }))
    setCurrentUser(newUser)
    notifyToast(`Account created (${code})!`, 'success')
    return true
  }

  const logout = async () => {
    if (supabase) await supabase.auth.signOut()
    setCurrentUser(null)
    notifyToast('Signed out safely.', 'info')
  }

  const resetDemoData = () => {
    const fresh = createInitialDemoDb()
    setDb(fresh)
    setCurrentUser(null)
    localStorage.removeItem(STORAGE_KEY)
    notifyToast('Hospital demo database restored to defaults.', 'success')
  }

  const getAvailableSlots = async (doctorId: number, dateStr: string) => {
    if (supabase) {
      const { data, error } = await supabase.rpc('rpc_get_available_slots', {
        p_doctor_id: doctorId,
        p_date: dateStr,
      })
      if (!error && Array.isArray(data)) {
        return data.map((s: { start_time: string; end_time: string; is_free: boolean }) => ({
          start: s.start_time,
          end: s.end_time,
          free: s.is_free,
        }))
      }
    }
    const doc = db.doctors.find((d) => d.id === doctorId)
    if (!doc) return []
    const step = doc.slot_minutes || 30
    const windows = [
      ['09:00', '13:00'],
      ['14:30', '17:30'],
    ]
    const toMin = (hhmm: string) => {
      const [h, m] = hhmm.split(':').map(Number)
      return h * 60 + m
    }
    const fmt = (mins: number) =>
      `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`

    const slots: Array<{ start: string; end: string; free: boolean }> = []
    const nowStr = new Date().toISOString().slice(0, 10)
    const nowMin = new Date().getHours() * 60 + new Date().getMinutes()

    for (const [ws, we] of windows) {
      let cur = toMin(ws)
      const endWin = toMin(we)
      while (cur + step <= endWin) {
        const sStr = fmt(cur)
        const eStr = fmt(cur + step)
        const past = dateStr < nowStr || (dateStr === nowStr && cur <= nowMin)
        const apptBusy = db.appointments.some(
          (a) =>
            a.doctor_id === doctorId &&
            a.appt_date === dateStr &&
            (a.status === 'Pending' || a.status === 'Confirmed') &&
            a.start_time < eStr &&
            a.end_time > sStr
        )
        slots.push({ start: sStr, end: eStr, free: !past && !apptBusy })
        cur += step
      }
    }
    return slots
  }

  const bookAppointment: HospitalContextValue['bookAppointment'] = async ({ patientId, doctorId, date, startTime, reason }) => {
    if (supabase) {
      const { data, error } = await supabase.rpc('rpc_book_appointment', {
        p_patient_id: patientId,
        p_doctor_id: doctorId,
        p_appt_date: date,
        p_start_time: startTime,
        p_reason: reason,
        p_auto_confirm: currentUser?.role_slug !== 'patient',
      })
      if (error) {
        notifyToast(error.message, 'error')
        throw error
      }
      notifyToast(`Appointment ${data.appt_code} booked!`, 'success')
    }

    const doc = db.doctors.find((d) => d.id === doctorId)
    const pat = db.patients.find((p) => p.id === patientId)
    if (!doc || !pat) throw new Error('Invalid patient or doctor')

    const [h, m] = startTime.split(':').map(Number)
    const endMins = h * 60 + m + doc.slot_minutes
    const endTime = `${String(Math.floor(endMins / 60)).padStart(2, '0')}:${String(endMins % 60).padStart(2, '0')}`

    const conflict = db.appointments.find(
      (a) =>
        a.doctor_id === doctorId &&
        a.appt_date === date &&
        (a.status === 'Pending' || a.status === 'Confirmed') &&
        a.start_time < endTime &&
        a.end_time > startTime
    )
    if (conflict) {
      notifyToast('Double-booking prevented: Doctor already has an appointment in this slot.', 'error')
      throw new Error('Slot already booked')
    }

    const id = Math.max(0, ...db.appointments.map((a) => a.id)) + 1
    const code = `APT-${String(id).padStart(5, '0')}`
    const status: Appointment['status'] = currentUser?.role_slug === 'patient' ? 'Pending' : 'Confirmed'

    const newAppt: Appointment = {
      id,
      appt_code: code,
      patient_id: patientId,
      patient_name: `${pat.first_name} ${pat.last_name}`,
      doctor_id: doctorId,
      doctor_name: doc.full_name,
      department_name: doc.department_name,
      appt_date: date,
      start_time: startTime,
      end_time: endTime,
      reason,
      status,
    }
    setDb((prev) => ({ ...prev, appointments: [newAppt, ...prev.appointments] }))
    appendAudit('appointment.book', 'appointment', String(id), `${code} ${date} ${startTime}`)
    notifyToast(`Appointment ${code} (${status}) scheduled.`, 'success')
  }

  const updateAppointmentStatus = async (apptId: number, status: Appointment['status']) => {
    setDb((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) => (a.id === apptId ? { ...a, status } : a)),
    }))
    appendAudit('appointment.status', 'appointment', String(apptId), `-> ${status}`)
    notifyToast(`Appointment updated to ${status}.`, 'success')
  }

  const createPatient: HospitalContextValue['createPatient'] = async (p) => {
    const id = Math.max(0, ...db.patients.map((x) => x.id)) + 1
    const code = `PAT-${String(id).padStart(5, '0')}`
    const newPat: Patient = { ...p, id, patient_code: code, is_active: true }
    setDb((prev) => ({ ...prev, patients: [newPat, ...prev.patients] }))
    appendAudit('patient.create', 'patient', String(id), code)
    notifyToast(`Patient ${code} registered.`, 'success')
  }

  const createPrescription: HospitalContextValue['createPrescription'] = async (input) => {
    const pat = db.patients.find((p) => p.id === input.patientId)
    const doc = db.doctors.find((d) => d.id === input.doctorId)
    const med = db.medicines.find((m) => m.id === input.medicineId)
    if (!pat || !doc || !med) return
    const id = Math.max(0, ...db.prescriptions.map((r) => r.id)) + 1
    const rxCode = `RX-${String(id).padStart(5, '0')}`
    const rx: Prescription = {
      id,
      rx_code: rxCode,
      patient_id: pat.id,
      patient_name: `${pat.first_name} ${pat.last_name}`,
      doctor_id: doc.id,
      doctor_name: doc.full_name,
      notes: input.notes,
      status: 'Pending',
      created_at: new Date().toISOString(),
      items: [
        {
          id: Date.now(),
          medicine_id: med.id,
          medicine_name: `${med.name} ${med.strength}`,
          dosage: input.dosage,
          frequency: input.frequency,
          duration_days: input.days,
          quantity: input.qty,
          dispensed_qty: 0,
          instructions: input.instructions,
        },
      ],
    }
    setDb((prev) => ({ ...prev, prescriptions: [rx, ...prev.prescriptions] }))
    appendAudit('prescription.create', 'prescription', String(id), rxCode)
    notifyToast(`Prescription ${rxCode} issued.`, 'success')
  }

  const dispensePrescription = async (rxId: number) => {
    if (supabase) {
      const { error } = await supabase.rpc('rpc_dispense_prescription', { p_rx_id: rxId })
      if (error) {
        notifyToast(error.message, 'error')
        throw error
      }
    }
    const rx = db.prescriptions.find((r) => r.id === rxId)
    if (!rx || rx.status !== 'Pending') return
    const todayStr = new Date().toISOString().slice(0, 10)
    const updatedBatches = db.batches.map((b) => ({ ...b }))

    // Check FEFO stock availability across all line items
    for (const item of rx.items) {
      const needed = item.quantity - item.dispensed_qty
      const validBatches = updatedBatches
        .filter((b) => b.medicine_id === item.medicine_id && b.quantity > 0 && b.expiry_date >= todayStr)
        .sort((a, b) => a.expiry_date.localeCompare(b.expiry_date))
      const avail = validBatches.reduce((sum, b) => sum + b.quantity, 0)
      if (avail < needed) {
        notifyToast(`Insufficient unexpired stock for ${item.medicine_name}: need ${needed}, available ${avail}.`, 'error')
        return
      }
    }

    // Deduct FEFO
    for (const item of rx.items) {
      let rem = item.quantity - item.dispensed_qty
      const validBatches = updatedBatches
        .filter((b) => b.medicine_id === item.medicine_id && b.quantity > 0 && b.expiry_date >= todayStr)
        .sort((a, b) => a.expiry_date.localeCompare(b.expiry_date))
      for (const b of validBatches) {
        if (rem <= 0) break
        const take = Math.min(rem, b.quantity)
        b.quantity -= take
        rem -= take
      }
    }

    const recalcMeds = db.medicines.map((m) => {
      const stock = updatedBatches
        .filter((b) => b.medicine_id === m.id && b.expiry_date >= todayStr)
        .reduce((s, b) => s + b.quantity, 0)
      const state: Medicine['state'] = stock <= 0 ? 'Out of stock' : stock <= m.reorder_level ? 'Low stock' : m.state
      return { ...m, stock, state }
    })

    setDb((prev) => ({
      ...prev,
      batches: updatedBatches,
      medicines: recalcMeds,
      prescriptions: prev.prescriptions.map((r) =>
        r.id === rxId
          ? {
              ...r,
              status: 'Dispensed',
              dispensed_at: new Date().toISOString(),
              items: r.items.map((it) => ({ ...it, dispensed_qty: it.quantity })),
            }
          : r
      ),
    }))
    appendAudit('pharmacy.dispense', 'prescription', String(rxId), `${rx.rx_code} dispensed (FEFO)`)
    notifyToast(`${rx.rx_code} dispensed cleanly using FEFO batch order.`, 'success')
  }

  const addMedicineBatch: HospitalContextValue['addMedicineBatch'] = async (input) => {
    const todayStr = new Date().toISOString().slice(0, 10)
    if (input.expiryDate <= todayStr) {
      notifyToast('Cannot receive expired stock.', 'error')
      return
    }
    const med = db.medicines.find((m) => m.id === input.medicineId)
    if (!med) return
    const newBatch = {
      id: Date.now(),
      medicine_id: med.id,
      medicine_name: `${med.name} ${med.strength}`,
      batch_no: input.batchNo,
      expiry_date: input.expiryDate,
      quantity: input.quantity,
      supplier: input.supplier || 'Direct Pharma',
      purchase_price: med.unit_price * 0.6,
    }
    setDb((prev) => ({
      ...prev,
      batches: [newBatch, ...prev.batches],
      medicines: prev.medicines.map((m) =>
        m.id === med.id ? { ...m, stock: m.stock + input.quantity, state: 'In stock' } : m
      ),
    }))
    notifyToast(`Added ${input.quantity} units to ${med.name} (Batch ${input.batchNo}).`, 'success')
  }

  const writeOffExpiredBatch = async (batchId: number) => {
    setDb((prev) => ({
      ...prev,
      batches: prev.batches.map((b) => (b.id === batchId ? { ...b, quantity: 0 } : b)),
    }))
    notifyToast('Expired batch written off from active inventory.', 'info')
  }

  const requestLabTest: HospitalContextValue['requestLabTest'] = async (input) => {
    const pat = db.patients.find((p) => p.id === input.patientId)
    const doc = db.doctors.find((d) => d.id === input.doctorId)
    const cat = db.labCatalog.find((c) => c.id === input.catalogId)
    if (!pat || !doc || !cat) return
    const id = Math.max(0, ...db.labTests.map((t) => t.id)) + 1
    const code = `LAB-${String(id).padStart(5, '0')}`
    const newTest: LabTest = {
      id,
      test_code: code,
      patient_id: pat.id,
      patient_name: `${pat.first_name} ${pat.last_name}`,
      doctor_id: doc.id,
      doctor_name: doc.full_name,
      catalog_id: cat.id,
      test_name: cat.name,
      category: cat.category,
      price: cat.price,
      priority: input.priority,
      status: 'Requested',
      clinical_notes: input.notes,
      requested_at: new Date().toISOString(),
    }
    setDb((prev) => ({ ...prev, labTests: [newTest, ...prev.labTests] }))
    notifyToast(`Lab order ${code} submitted.`, 'success')
  }

  const completeLabTest = async (testId: number, resultValue: string, isAbnormal: boolean, remarks: string) => {
    setDb((prev) => ({
      ...prev,
      labTests: prev.labTests.map((t) => {
        if (t.id !== testId) return t
        const cat = prev.labCatalog.find((c) => c.id === t.catalog_id)
        return {
          ...t,
          status: 'Completed',
          result: {
            result_value: resultValue,
            unit: cat?.unit || '',
            reference_range: cat?.reference_range || '',
            is_abnormal: isAbnormal,
            remarks,
            resulted_at: new Date().toISOString(),
          },
        }
      }),
    }))
    notifyToast('Lab result verified and published to Patient Portal.', 'success')
  }

  const admitPatient: HospitalContextValue['admitPatient'] = async ({ patientId, doctorId, bedId, reason }) => {
    if (db.admissions.some((a) => a.patient_id === patientId && a.status === 'Admitted')) {
      notifyToast('This patient already has an active admission.', 'error')
      return
    }
    const bed = db.beds.find((b) => b.id === bedId)
    if (!bed || bed.status !== 'Available') {
      notifyToast('Selected bed is not available.', 'error')
      return
    }
    const pat = db.patients.find((p) => p.id === patientId)
    const doc = db.doctors.find((d) => d.id === doctorId)
    const ward = db.wards.find((w) => w.id === bed.ward_id)
    if (!pat || !doc || !ward) return

    if (supabase) {
      await supabase.rpc('rpc_admit_patient', { p_patient_id: patientId, p_doctor_id: doctorId, p_bed_id: bedId, p_reason: reason })
    }

    const id = Math.max(0, ...db.admissions.map((a) => a.id)) + 1
    const code = `ADM-${String(id).padStart(5, '0')}`
    const adm: Admission = {
      id,
      adm_code: code,
      patient_id: pat.id,
      patient_name: `${pat.first_name} ${pat.last_name}`,
      doctor_id: doc.id,
      doctor_name: doc.full_name,
      bed_id: bed.id,
      bed_number: bed.bed_number,
      ward_name: ward.name,
      daily_charge: ward.daily_charge,
      reason,
      admitted_at: new Date().toISOString(),
      status: 'Admitted',
    }
    setDb((prev) => ({
      ...prev,
      admissions: [adm, ...prev.admissions],
      beds: prev.beds.map((b) =>
        b.id === bedId ? { ...b, status: 'Occupied', patient_name: adm.patient_name, adm_code: code, admission_id: id } : b
      ),
    }))
    notifyToast(`Patient admitted (${code}) to ${ward.name} · ${bed.bed_number}.`, 'success')
  }

  const transferPatient = async (admissionId: number, newBedId: number) => {
    const adm = db.admissions.find((a) => a.id === admissionId && a.status === 'Admitted')
    const newBed = db.beds.find((b) => b.id === newBedId && b.status === 'Available')
    if (!adm || !newBed) {
      notifyToast('Target bed is unavailable.', 'error')
      return
    }
    const ward = db.wards.find((w) => w.id === newBed.ward_id)
    setDb((prev) => ({
      ...prev,
      beds: prev.beds.map((b) => {
        if (b.id === adm.bed_id) return { ...b, status: 'Available', patient_name: undefined, adm_code: undefined, admission_id: undefined }
        if (b.id === newBedId) return { ...b, status: 'Occupied', patient_name: adm.patient_name, adm_code: adm.adm_code, admission_id: adm.id }
        return b
      }),
      admissions: prev.admissions.map((a) =>
        a.id === admissionId
          ? { ...a, bed_id: newBedId, bed_number: newBed.bed_number, ward_name: ward?.name || a.ward_name, daily_charge: ward?.daily_charge || a.daily_charge }
          : a
      ),
    }))
    notifyToast(`${adm.patient_name} transferred to ${newBed.bed_number}.`, 'success')
  }

  const dischargePatient = async (admissionId: number, summary: string) => {
    const adm = db.admissions.find((a) => a.id === admissionId && a.status === 'Admitted')
    if (!adm) return
    setDb((prev) => ({
      ...prev,
      admissions: prev.admissions.map((a) =>
        a.id === admissionId ? { ...a, status: 'Discharged', discharged_at: new Date().toISOString(), discharge_summary: summary } : a
      ),
      beds: prev.beds.map((b) =>
        b.id === adm.bed_id ? { ...b, status: 'Available', patient_name: undefined, adm_code: undefined, admission_id: undefined } : b
      ),
    }))
    notifyToast(`${adm.adm_code} discharged and bed ${adm.bed_number} released.`, 'success')
  }

  const toggleBedMaintenance = async (bed: Bed) => {
    if (bed.status === 'Occupied') return
    const nextStatus = bed.status === 'Maintenance' ? 'Available' : 'Maintenance'
    setDb((prev) => ({
      ...prev,
      beds: prev.beds.map((b) => (b.id === bed.id ? { ...b, status: nextStatus } : b)),
    }))
    notifyToast(`Bed ${bed.bed_number} marked ${nextStatus}.`, 'info')
  }

  const recordNursingVitals: HospitalContextValue['recordNursingVitals'] = async (input) => {
    const pat = db.patients.find((p) => p.id === input.patient_id)
    if (!pat) return
    const rec: NursingRecord = {
      ...input,
      id: Date.now(),
      patient_name: `${pat.first_name} ${pat.last_name}`,
      nurse_name: currentUser?.full_name || 'Duty Nurse',
      recorded_at: new Date().toISOString(),
    }
    setDb((prev) => ({ ...prev, nursingRecords: [rec, ...prev.nursingRecords] }))
    notifyToast(`Vitals recorded for ${rec.patient_name}.`, 'success')
  }

  const scheduleSurgery: HospitalContextValue['scheduleSurgery'] = async (input) => {
    const pat = db.patients.find((p) => p.id === input.patient_id)
    const doc = db.doctors.find((d) => d.id === input.surgeon_id)
    if (!pat || !doc) return
    const id = Math.max(0, ...db.surgeries.map((s) => s.id)) + 1
    const code = `SRG-${String(id).padStart(5, '0')}`
    const srg: Surgery = {
      ...input,
      id,
      surgery_code: code,
      patient_name: `${pat.first_name} ${pat.last_name}`,
      surgeon_name: doc.full_name,
      status: 'Scheduled',
    }
    setDb((prev) => ({ ...prev, surgeries: [srg, ...prev.surgeries] }))
    notifyToast(`Surgery ${code} scheduled in ${input.operating_room}.`, 'success')
  }

  const updateSurgeryStatus = async (surgeryId: number, status: Surgery['status']) => {
    setDb((prev) => ({
      ...prev,
      surgeries: prev.surgeries.map((s) => (s.id === surgeryId ? { ...s, status } : s)),
    }))
    notifyToast(`Surgery status updated to ${status}.`, 'success')
  }

  const createInvoice: HospitalContextValue['createInvoice'] = async (input) => {
    const pat = db.patients.find((p) => p.id === input.patientId)
    if (!pat) return
    const id = Math.max(0, ...db.invoices.map((i) => i.id)) + 1
    const ref = `INV-${String(id).padStart(5, '0')}`
    const subtotal = Number((input.qty * input.unitPrice).toFixed(2))
    const taxable = Math.max(0, subtotal - input.discount)
    const taxAmount = Number(((taxable * input.taxPercent) / 100).toFixed(2))
    const total = Number((taxable + taxAmount).toFixed(2))
    const inv: Invoice = {
      id,
      invoice_ref: ref,
      patient_id: pat.id,
      patient_name: `${pat.first_name} ${pat.last_name}`,
      created_at: new Date().toISOString(),
      due_date: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
      subtotal,
      discount: input.discount,
      tax_percent: input.taxPercent,
      tax_amount: taxAmount,
      total,
      amount_paid: 0,
      status: 'Pending',
      notes: input.notes,
      items: [{ id: Date.now(), item_type: input.itemType, description: input.description, quantity: input.qty, unit_price: input.unitPrice, amount: subtotal }],
      payments: [],
    }
    setDb((prev) => ({ ...prev, invoices: [inv, ...prev.invoices] }))
    notifyToast(`Invoice ${ref} generated for ₹${total.toLocaleString()}.`, 'success')
  }

  const recordPayment = async (invoiceId: number, amount: number, method: string, txRef: string, note: string) => {
    const inv = db.invoices.find((i) => i.id === invoiceId)
    if (!inv) return
    const bal = inv.total - inv.amount_paid
    if (amount <= 0 || amount > bal + 0.01) {
      notifyToast(`Payment must be between ₹1 and ₹${bal.toFixed(2)}.`, 'error')
      return
    }
    if (supabase) {
      await supabase.rpc('rpc_record_payment', { p_invoice_id: invoiceId, p_amount: amount, p_method: method, p_tx_ref: txRef, p_note: note })
    }
    const paid = Number((inv.amount_paid + amount).toFixed(2))
    const status: Invoice['status'] = paid >= inv.total - 0.01 ? 'Paid' : 'Partially Paid'
    const rct = `RCT-${String(Date.now()).slice(-5)}`
    setDb((prev) => ({
      ...prev,
      invoices: prev.invoices.map((i) =>
        i.id === invoiceId
          ? {
              ...i,
              amount_paid: paid,
              status,
              payments: [...i.payments, { id: Date.now(), receipt_ref: rct, amount, method, transaction_ref: txRef, paid_at: new Date().toISOString(), note }],
            }
          : i
      ),
    }))
    notifyToast(`Simulated payment ${rct} recorded (₹${amount.toLocaleString()}).`, 'success')
  }

  const addEmergencyCase: HospitalContextValue['addEmergencyCase'] = async (input) => {
    const id = Math.max(0, ...db.emergencyCases.map((e) => e.id)) + 1
    const code = `ER-${String(id).padStart(5, '0')}`
    const ec: EmergencyCase = {
      ...input,
      id,
      triage_code: code,
      status: input.esi_level === 1 ? 'Resuscitation' : 'Triage',
      arrived_at: new Date().toISOString(),
    }
    setDb((prev) => ({ ...prev, emergencyCases: [ec, ...prev.emergencyCases] }))
    notifyToast(`Emergency Case ${code} logged (ESI-${input.esi_level}).`, 'success')
  }

  const updateEmergencyStatus = async (id: number, status: EmergencyCase['status']) => {
    setDb((prev) => ({
      ...prev,
      emergencyCases: prev.emergencyCases.map((e) => (e.id === id ? { ...e, status } : e)),
    }))
    notifyToast(`Emergency status updated to ${status}.`, 'info')
  }

  const updateAmbulanceStatus = async (id: number, status: DemoDatabase['ambulances'][number]['status'], zone?: string) => {
    setDb((prev) => ({
      ...prev,
      ambulances: prev.ambulances.map((a) => (a.id === id ? { ...a, status, current_zone: zone || a.current_zone } : a)),
    }))
    notifyToast(`Ambulance fleet status updated: ${status}.`, 'success')
  }

  const issueBloodUnit = async (requestId: number, bagId: number) => {
    const req = db.bloodRequests.find((r) => r.id === requestId)
    const bag = db.bloodUnits.find((b) => b.id === bagId)
    if (!req || !bag || bag.blood_group !== req.blood_group) {
      notifyToast('Blood group mismatch or unavailable bag.', 'error')
      return
    }
    setDb((prev) => ({
      ...prev,
      bloodUnits: prev.bloodUnits.map((b) => (b.id === bagId ? { ...b, status: 'Issued' } : b)),
      bloodRequests: prev.bloodRequests.map((r) => (r.id === requestId ? { ...r, status: 'Issued' } : r)),
    }))
    notifyToast(`Unit ${bag.bag_code} issued for ${req.request_code}.`, 'success')
  }

  const createBloodRequest: HospitalContextValue['createBloodRequest'] = async (input) => {
    const pat = db.patients.find((p) => p.id === input.patient_id)
    if (!pat) return
    const id = Math.max(0, ...db.bloodRequests.map((r) => r.id)) + 1
    const code = `BRQ-${String(id).padStart(5, '0')}`
    setDb((prev) => ({
      ...prev,
      bloodRequests: [
        { ...input, id, request_code: code, patient_name: `${pat.first_name} ${pat.last_name}`, status: 'Pending', requested_at: new Date().toISOString() },
        ...prev.bloodRequests,
      ],
    }))
    notifyToast(`Blood request ${code} submitted (${input.blood_group}).`, 'success')
  }

  const addBloodUnit: HospitalContextValue['addBloodUnit'] = async (input) => {
    setDb((prev) => ({
      ...prev,
      bloodUnits: [{ ...input, id: Date.now(), status: 'Available' }, ...prev.bloodUnits],
    }))
    notifyToast(`Blood bag ${input.bag_code} added to cold storage.`, 'success')
  }

  const updateTelemedicineStatus = async (id: number, status: TelemedicineSession['status'], summary?: string) => {
    setDb((prev) => ({
      ...prev,
      telemedicineSessions: prev.telemedicineSessions.map((s) =>
        s.id === id ? { ...s, status, summary_note: summary ?? s.summary_note } : s
      ),
    }))
    notifyToast(`Telemedicine room updated: ${status}.`, 'info')
  }

  const createTelemedicineSession: HospitalContextValue['createTelemedicineSession'] = async (input) => {
    const pat = db.patients.find((p) => p.id === input.patientId)
    const doc = db.doctors.find((d) => d.id === input.doctorId)
    if (!pat || !doc) return
    const code = `TELE-AJH-${Math.floor(100 + Math.random() * 900)}`
    setDb((prev) => ({
      ...prev,
      telemedicineSessions: [
        {
          id: Date.now(),
          room_code: code,
          patient_id: pat.id,
          patient_name: `${pat.first_name} ${pat.last_name}`,
          doctor_id: doc.id,
          doctor_name: doc.full_name,
          scheduled_at: input.scheduledAt,
          status: 'Waiting',
          chief_note: input.chiefNote,
        },
        ...prev.telemedicineSessions,
      ],
    }))
    notifyToast(`Virtual consult room ${code} created.`, 'success')
  }

  const updateEquipmentStatus = async (id: number, status: MedicalEquipment['status']) => {
    setDb((prev) => ({
      ...prev,
      equipment: prev.equipment.map((e) => (e.id === id ? { ...e, status } : e)),
    }))
    notifyToast(`Asset status updated to ${status}.`, 'success')
  }

  const markNotificationRead = (id: number) => {
    setDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, is_read: true } : n)),
    }))
  }

  const submitContactMessage = async (input: { name: string; email: string; subject: string; message: string }) => {
    if (supabase) {
      await supabase.from('contact_messages').insert(input)
    }
    setDb((prev) => ({
      ...prev,
      messages: [
        { id: Date.now(), ...input, status: 'New', created_at: new Date().toISOString() },
        ...prev.messages,
      ],
    }))
    notifyToast('Your message has been sent to Hospital Administration.', 'success')
  }

  const updateHospitalInfo = (key: string, value: string) => {
    setDb((prev) => ({ ...prev, hospitalInfo: { ...prev.hospitalInfo, [key]: value } }))
    notifyToast('Hospital content updated.', 'success')
  }

  const toggleRolePermission = (role: RoleSlug, perm: string) => {
    if (role === 'super_admin') return
    setDb((prev) => {
      const current = prev.rolePermissions[role] || []
      const updated = current.includes(perm) ? current.filter((p) => p !== perm) : [...current, perm]
      return { ...prev, rolePermissions: { ...prev.rolePermissions, [role]: updated } }
    })
  }

  return (
    <HospitalContext.Provider
      value={{
        db,
        currentUser,
        supabaseLive: isSupabaseConfigured,
        darkMode,
        toggleDarkMode: () => setDarkMode((d) => !d),
        toast,
        notifyToast,
        hasPermission,
        loginWithCredentials,
        quickLoginRole,
        registerPatientAccount,
        logout,
        resetDemoData,
        getAvailableSlots,
        bookAppointment,
        updateAppointmentStatus,
        createPatient,
        createPrescription,
        dispensePrescription,
        addMedicineBatch,
        writeOffExpiredBatch,
        requestLabTest,
        completeLabTest,
        admitPatient,
        transferPatient,
        dischargePatient,
        toggleBedMaintenance,
        recordNursingVitals,
        scheduleSurgery,
        updateSurgeryStatus,
        createInvoice,
        recordPayment,
        addEmergencyCase,
        updateEmergencyStatus,
        updateAmbulanceStatus,
        issueBloodUnit,
        createBloodRequest,
        addBloodUnit,
        updateTelemedicineStatus,
        createTelemedicineSession,
        updateEquipmentStatus,
        markNotificationRead,
        submitContactMessage,
        updateHospitalInfo,
        toggleRolePermission,
      }}
    >
      {children}
    </HospitalContext.Provider>
  )
}

export function useHospital() {
  const ctx = useContext(HospitalContext)
  if (!ctx) throw new Error('useHospital must be used inside HospitalProvider')
  return ctx
}
