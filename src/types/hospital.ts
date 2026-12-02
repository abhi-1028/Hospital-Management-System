export type RoleSlug =
  | 'super_admin'
  | 'ward_manager'
  | 'department_head'
  | 'doctor'
  | 'nurse'
  | 'receptionist'
  | 'lab_technician'
  | 'pharmacist'
  | 'billing_officer'
  | 'patient'

export interface RoleMeta {
  slug: RoleSlug
  name: string
  description: string
  accentA: string
  accentB: string
  emoji: string
  demoEmail: string
  demoUsername: string
  demoPassword: string
  demoPerson: string
}

export interface UserAccount {
  id: number
  username: string
  email: string
  full_name: string
  phone?: string
  role_slug: RoleSlug
  role_name: string
  department_id?: number | null
  department_name?: string | null
  is_active: boolean
  permissions: string[]
  patient_id?: number | null
  doctor_id?: number | null
}

export interface Department {
  id: number
  name: string
  slug: string
  emoji: string
  color_a: string
  color_b: string
  description: string
  services: string
  is_active: boolean
}

export interface Doctor {
  id: number
  user_id: number
  full_name: string
  email: string
  department_id: number
  department_name: string
  specialization: string
  qualification: string
  experience_years: number
  consultation_fee: number
  slot_minutes: number
  bio: string
  is_public: boolean
  is_active: boolean
}

export interface Patient {
  id: number
  patient_code: string
  user_id?: number | null
  first_name: string
  last_name: string
  dob: string
  gender: 'Male' | 'Female' | 'Other'
  blood_group: string
  phone: string
  email?: string
  address?: string
  city?: string
  emergency_name?: string
  emergency_phone?: string
  emergency_relation?: string
  allergies?: string
  medical_history?: string
  is_active: boolean
}

export interface Appointment {
  id: number
  appt_code: string
  patient_id: number
  patient_name: string
  doctor_id: number
  doctor_name: string
  department_name: string
  appt_date: string
  start_time: string
  end_time: string
  reason: string
  status: 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled' | 'Rejected' | 'No-Show'
  notes?: string
  billed_invoice_id?: number | null
}

export interface Consultation {
  id: number
  appointment_id: number
  patient_id: number
  doctor_id: number
  symptoms: string
  diagnosis: string
  notes: string
  follow_up_date?: string
  created_at: string
}

export interface Medicine {
  id: number
  name: string
  generic_name: string
  category: string
  form: string
  strength: string
  unit_price: number
  reorder_level: number
  molecule_hint?: string
  stock: number
  expired_qty: number
  next_expiry?: string | null
  state: 'In stock' | 'Low stock' | 'Expiring soon' | 'Out of stock'
}

export interface PharmacyBatch {
  id: number
  medicine_id: number
  medicine_name: string
  batch_no: string
  expiry_date: string
  quantity: number
  supplier: string
  purchase_price: number
}

export interface Prescription {
  id: number
  rx_code: string
  patient_id: number
  patient_name: string
  doctor_id: number
  doctor_name: string
  notes: string
  status: 'Pending' | 'Dispensed' | 'Cancelled'
  created_at: string
  dispensed_at?: string | null
  items: Array<{
    id: number
    medicine_id: number
    medicine_name: string
    dosage: string
    frequency: string
    duration_days: number
    quantity: number
    dispensed_qty: number
    instructions: string
  }>
}

export interface LabCatalogItem {
  id: number
  name: string
  category: string
  price: number
  unit: string
  reference_range: string
  sample_type: string
}

export interface LabTest {
  id: number
  test_code: string
  patient_id: number
  patient_name: string
  doctor_id: number
  doctor_name: string
  catalog_id: number
  test_name: string
  category: string
  price: number
  priority: 'Routine' | 'Urgent' | 'STAT'
  status: 'Requested' | 'Sample Collected' | 'In Progress' | 'Completed' | 'Cancelled'
  clinical_notes?: string
  requested_at: string
  result?: {
    result_value: string
    unit: string
    reference_range: string
    is_abnormal: boolean
    remarks: string
    resulted_at: string
  }
}

export interface Ward {
  id: number
  name: string
  category: string
  floor: string
  daily_charge: number
  description: string
}

export interface Bed {
  id: number
  ward_id: number
  ward_name: string
  bed_number: string
  status: 'Available' | 'Occupied' | 'Maintenance'
  patient_name?: string
  adm_code?: string
  admission_id?: number
}

export interface Admission {
  id: number
  adm_code: string
  patient_id: number
  patient_name: string
  doctor_id: number
  doctor_name: string
  bed_id: number
  bed_number: string
  ward_name: string
  daily_charge: number
  reason: string
  admitted_at: string
  discharged_at?: string | null
  status: 'Admitted' | 'Discharged'
  discharge_summary?: string
}

export interface NursingRecord {
  id: number
  patient_id: number
  patient_name: string
  admission_id?: number | null
  nurse_name: string
  record_type: 'Vitals' | 'Note' | 'Care Update'
  bp_systolic?: number
  bp_diastolic?: number
  temperature?: number
  pulse?: number
  spo2?: number
  notes: string
  recorded_at: string
}

export interface Surgery {
  id: number
  surgery_code: string
  patient_id: number
  patient_name: string
  surgeon_id: number
  surgeon_name: string
  procedure_name: string
  operating_room: string
  scheduled_start: string
  duration_minutes: number
  status: 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled'
  pre_op_notes?: string
  outcome_notes?: string
  charge: number
}

export interface Invoice {
  id: number
  invoice_ref: string
  patient_id: number
  patient_name: string
  created_at: string
  due_date: string
  subtotal: number
  discount: number
  tax_percent: number
  tax_amount: number
  total: number
  amount_paid: number
  status: 'Pending' | 'Partially Paid' | 'Paid' | 'Cancelled'
  notes?: string
  items: Array<{
    id: number
    item_type: string
    description: string
    quantity: number
    unit_price: number
    amount: number
  }>
  payments: Array<{
    id: number
    receipt_ref: string
    amount: number
    method: string
    transaction_ref?: string
    paid_at: string
    note?: string
  }>
}

export interface Ambulance {
  id: number
  vehicle_code: string
  plate_number: string
  ambulance_type: string
  driver_name: string
  paramedic_name: string
  phone: string
  status: 'Available' | 'Dispatched' | 'On Scene' | 'Returning' | 'Maintenance'
  current_zone: string
}

export interface EmergencyCase {
  id: number
  triage_code: string
  patient_id?: number | null
  patient_name: string
  age_gender: string
  chief_complaint: string
  esi_level: 1 | 2 | 3 | 4 | 5
  arrival_mode: string
  ambulance_id?: number | null
  assigned_doctor_name?: string
  heart_rate: number
  bp_reading: string
  spo2: number
  temperature: number
  status: 'Triage' | 'Resuscitation' | 'Under Observation' | 'Admitted' | 'Discharged'
  arrived_at: string
  notes?: string
}

export interface BloodUnit {
  id: number
  bag_code: string
  blood_group: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-'
  component: 'Whole Blood' | 'Packed RBC' | 'Fresh Frozen Plasma' | 'Platelets'
  units_ml: number
  donor_alias: string
  expiry_date: string
  status: 'Available' | 'Reserved' | 'Issued' | 'Expired' | 'Quarantine'
}

export interface BloodRequest {
  id: number
  request_code: string
  patient_id: number
  patient_name: string
  blood_group: string
  component: string
  units_needed: number
  urgency: 'Routine' | 'Urgent' | 'STAT'
  status: 'Pending' | 'Cross-Matched' | 'Issued' | 'Cancelled'
  requested_at: string
  notes?: string
}

export interface TelemedicineSession {
  id: number
  room_code: string
  patient_id: number
  patient_name: string
  doctor_id: number
  doctor_name: string
  scheduled_at: string
  status: 'Waiting' | 'Live' | 'Completed' | 'Cancelled'
  chief_note: string
  summary_note?: string
}

export interface MedicalEquipment {
  id: number
  asset_code: string
  name: string
  category: string
  department_name?: string
  ward_name?: string
  manufacturer: string
  status: 'Operational' | 'In Use' | 'Calibration Due' | 'Maintenance'
  last_calibrated: string
  next_service: string
}

export interface AppNotification {
  id: number
  user_id: number
  title: string
  message: string
  link?: string
  is_read: boolean
  created_at: string
}

export interface AuditEntry {
  id: number
  user_name: string
  action: string
  entity: string
  entity_id: string
  detail: string
  created_at: string
}

export interface ContactMessage {
  id: number
  name: string
  email: string
  subject: string
  message: string
  status: 'New' | 'Read' | 'Resolved'
  created_at: string
}
