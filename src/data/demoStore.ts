import { DEFAULT_ROLE_PERMISSIONS, ROLES } from '../constants/roles'
import type {
  Admission,
  Ambulance,
  AppNotification,
  Appointment,
  AuditEntry,
  Bed,
  BloodRequest,
  BloodUnit,
  ContactMessage,
  Department,
  Doctor,
  EmergencyCase,
  Invoice,
  LabCatalogItem,
  LabTest,
  MedicalEquipment,
  Medicine,
  NursingRecord,
  Patient,
  PharmacyBatch,
  Prescription,
  RoleSlug,
  Surgery,
  TelemedicineSession,
  UserAccount,
  Ward,
} from '../types/hospital'

const today = new Date()
const dayOffset = (days: number) => {
  const d = new Date(today)
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

export interface DemoDatabase {
  users: UserAccount[]
  departments: Department[]
  doctors: Doctor[]
  patients: Patient[]
  wards: Ward[]
  beds: Bed[]
  admissions: Admission[]
  nursingRecords: NursingRecord[]
  medicines: Medicine[]
  batches: PharmacyBatch[]
  prescriptions: Prescription[]
  labCatalog: LabCatalogItem[]
  labTests: LabTest[]
  appointments: Appointment[]
  surgeries: Surgery[]
  invoices: Invoice[]
  ambulances: Ambulance[]
  emergencyCases: EmergencyCase[]
  bloodUnits: BloodUnit[]
  bloodRequests: BloodRequest[]
  telemedicineSessions: TelemedicineSession[]
  equipment: MedicalEquipment[]
  notifications: AppNotification[]
  auditLog: AuditEntry[]
  messages: ContactMessage[]
  hospitalInfo: Record<string, string>
  rolePermissions: Record<RoleSlug, string[]>
}

export function createInitialDemoDb(): DemoDatabase {
  const users: UserAccount[] = ROLES.map((r, idx) => ({
    id: idx + 1,
    username: r.demoUsername,
    email: r.demoEmail,
    full_name: r.demoPerson,
    phone: `+91 98450 1000${idx + 1}`,
    role_slug: r.slug,
    role_name: r.name,
    department_id: r.slug === 'doctor' || r.slug === 'department_head' ? 1 : null,
    department_name: r.slug === 'doctor' || r.slug === 'department_head' ? 'Cardiology' : null,
    is_active: true,
    permissions: DEFAULT_ROLE_PERMISSIONS[r.slug],
    patient_id: r.slug === 'patient' ? 1 : null,
    doctor_id: r.slug === 'doctor' ? 1 : null,
  }))

  const departments: Department[] = [
    { id: 1, name: 'Cardiology', slug: 'cardiology', emoji: '🫀', color_a: '#ff6b57', color_b: '#ff9f43', description: 'Heart & vascular care, interventional procedures, 24x7 cardiac telemetry & rehab.', services: 'ECG & Echo|Stress testing|Coronary Angiography|Cardiac rehabilitation', is_active: true },
    { id: 2, name: 'Neurology', slug: 'neurology', emoji: '🧠', color_a: '#7c3aed', color_b: '#ec4899', description: 'Brain, spine, epilepsy, migraine & stroke critical recovery center.', services: 'Digital EEG|Stroke unit|Headache clinic|Neurosurgery consults', is_active: true },
    { id: 3, name: 'Orthopaedics', slug: 'orthopaedics', emoji: '🦴', color_a: '#14b8a6', color_b: '#38bdf8', description: 'Robotic joint replacement, trauma fracture fixation & sports arthroscopy.', services: 'Fracture care|Joint replacement|Sports injury|Physiotherapy', is_active: true },
    { id: 4, name: 'Paediatrics', slug: 'paediatrics', emoji: '👶', color_a: '#f59e0b', color_b: '#fb7185', description: 'Newborn NICU care, paediatric immunization & adolescent medicine.', services: 'Newborn NICU|Immunisation|Growth tracking|Paediatric ward', is_active: true },
    { id: 5, name: 'General Medicine', slug: 'general-medicine', emoji: '🩺', color_a: '#6366f1', color_b: '#38bdf8', description: 'Adult primary medicine, diabetes, thyroid & preventive wellness screening.', services: 'OPD consultations|Diabetes clinic|Hypertension care|Preventive health', is_active: true },
    { id: 6, name: 'Emergency & Critical Care', slug: 'emergency-critical-care', emoji: '🚑', color_a: '#ef4444', color_b: '#f59e0b', description: '24x7 Level-1 Trauma bay, ALS ambulance fleet & rapid resuscitation.', services: '24x7 Trauma Bay|ICU Telemetry|ALS Ambulance|Rapid Triage', is_active: true },
  ]

  const doctors: Doctor[] = [
    { id: 1, user_id: 4, full_name: 'Dr. Ananya Sharma', email: 'doctor@aj-hospital.example', department_id: 1, department_name: 'Cardiology', specialization: 'Interventional Cardiology', qualification: 'MBBS, MD, DM (Cardiology)', experience_years: 14, consultation_fee: 900, slot_minutes: 30, bio: 'Focuses on preventive cardiology, coronary interventions and cardiac telemetry.', is_public: true, is_active: true },
    { id: 2, user_id: 11, full_name: 'Dr. Rohan Mehta', email: 'dr.mehta@aj-hospital.example', department_id: 1, department_name: 'Cardiology', specialization: 'Cardiac Electrophysiology', qualification: 'MBBS, MD, DM', experience_years: 9, consultation_fee: 800, slot_minutes: 30, bio: 'Manages cardiac arrhythmias, pacemakers and Holter diagnostics.', is_public: true, is_active: true },
    { id: 3, user_id: 12, full_name: 'Dr. Kavya Iyer', email: 'dr.iyer@aj-hospital.example', department_id: 2, department_name: 'Neurology', specialization: 'Clinical Neurology', qualification: 'MBBS, MD, DM (Neuro)', experience_years: 11, consultation_fee: 850, slot_minutes: 30, bio: 'Specializes in stroke rehabilitation, migraine protocols and epilepsy.', is_public: true, is_active: true },
    { id: 4, user_id: 13, full_name: 'Dr. Vikram Desai', email: 'dr.desai@aj-hospital.example', department_id: 3, department_name: 'Orthopaedics', specialization: 'Joint Replacement', qualification: 'MBBS, MS (Ortho)', experience_years: 16, consultation_fee: 800, slot_minutes: 30, bio: 'Minimally invasive knee/hip replacement and sports ligament reconstruction.', is_public: true, is_active: true },
    { id: 5, user_id: 14, full_name: 'Dr. Sneha Reddy', email: 'dr.reddy@aj-hospital.example', department_id: 4, department_name: 'Paediatrics', specialization: 'General Paediatrics', qualification: 'MBBS, MD (Paediatrics)', experience_years: 8, consultation_fee: 600, slot_minutes: 20, bio: 'Compassionate child health, vaccination schedules and paediatric asthma.', is_public: true, is_active: true },
    { id: 6, user_id: 15, full_name: 'Dr. Arjun Nair', email: 'dr.nair@aj-hospital.example', department_id: 5, department_name: 'General Medicine', specialization: 'Internal Medicine', qualification: 'MBBS, MD (Medicine)', experience_years: 12, consultation_fee: 500, slot_minutes: 20, bio: 'Comprehensive adult internal medicine, diabetes and metabolic syndrome.', is_public: true, is_active: true },
    { id: 7, user_id: 16, full_name: 'Dr. Priya Menon', email: 'dr.menon@aj-hospital.example', department_id: 6, department_name: 'Emergency & Critical Care', specialization: 'Critical Care & Trauma', qualification: 'MBBS, MD, IDCCM', experience_years: 10, consultation_fee: 700, slot_minutes: 20, bio: 'Leads 24x7 emergency resuscitation, sepsis care and ICU stabilization.', is_public: true, is_active: true },
  ]

  const patients: Patient[] = [
    { id: 1, patient_code: 'PAT-00001', user_id: 10, first_name: 'Aditi', last_name: 'Menon', dob: '1994-05-14', gender: 'Female', blood_group: 'O+', phone: '+91 98450 20001', email: 'patient@aj-hospital.example', address: '14 Indiranagar 2nd Stage', city: 'Bengaluru', emergency_name: 'Ramesh Menon', emergency_phone: '+91 98450 20099', emergency_relation: 'Father', allergies: 'Penicillin', medical_history: 'Mild seasonal asthma', is_active: true },
    { id: 2, patient_code: 'PAT-00002', user_id: null, first_name: 'Rahul', last_name: 'Verma', dob: '1981-11-03', gender: 'Male', blood_group: 'A+', phone: '+91 98450 20002', email: 'rahul.verma@example.com', address: '42 Koramangala 4th Block', city: 'Bengaluru', emergency_name: 'Sunita Verma', emergency_phone: '+91 98450 20098', emergency_relation: 'Spouse', allergies: 'None known', medical_history: 'Hypertension (on Amlodipine)', is_active: true },
    { id: 3, patient_code: 'PAT-00003', user_id: null, first_name: 'Neha', last_name: 'Kulkarni', dob: '1989-02-22', gender: 'Female', blood_group: 'B+', phone: '+91 98450 20003', email: 'neha.k@example.com', address: '8 Jayanagar 3rd Block', city: 'Bengaluru', emergency_name: 'Amit Kulkarni', emergency_phone: '+91 98450 20097', emergency_relation: 'Spouse', allergies: 'Sulfa drugs', medical_history: 'Type 2 diabetes', is_active: true },
    { id: 4, patient_code: 'PAT-00004', user_id: null, first_name: 'Karthik', last_name: 'Shetty', dob: '1975-08-19', gender: 'Male', blood_group: 'AB+', phone: '+91 98450 20004', email: 'karthik.s@example.com', address: '19 MG Road', city: 'Mangaluru', emergency_name: 'Kavitha Shetty', emergency_phone: '+91 98450 20096', emergency_relation: 'Spouse', allergies: 'None known', medical_history: 'Post-angioplasty cardiac monitoring', is_active: true },
    { id: 5, patient_code: 'PAT-00005', user_id: null, first_name: 'Ishita', last_name: 'Banerjee', dob: '2016-07-08', gender: 'Female', blood_group: 'O-', phone: '+91 98450 20005', email: 'ishita.b@example.com', address: '5 Whitefield Main Rd', city: 'Bengaluru', emergency_name: 'Debashis Banerjee', emergency_phone: '+91 98450 20095', emergency_relation: 'Father', allergies: 'Peanuts', medical_history: 'Childhood reactive airway', is_active: true },
    { id: 6, patient_code: 'PAT-00006', user_id: null, first_name: 'Siddharth', last_name: 'Rao', dob: '1968-12-30', gender: 'Male', blood_group: 'B-', phone: '+91 98450 20006', email: 'sid.rao@example.com', address: '77 Sadashivanagar', city: 'Bengaluru', emergency_name: 'Meera Rao', emergency_phone: '+91 98450 20094', emergency_relation: 'Spouse', allergies: 'Aspirin', medical_history: 'Right knee osteoarthritis', is_active: true },
  ]

  const wards: Ward[] = [
    { id: 1, name: 'General Ward A', category: 'General', floor: 'Ground', daily_charge: 1200, description: 'Open medical & surgical ward with nursing station.' },
    { id: 2, name: 'Semi-Private Ward', category: 'Semi-Private', floor: 'First', daily_charge: 2500, description: 'Twin-sharing monitored rooms.' },
    { id: 3, name: 'Private Suites', category: 'Private', floor: 'First', daily_charge: 5000, description: 'Single suite with telemetry & attendant lounge.' },
    { id: 4, name: 'Intensive Care Unit', category: 'ICU', floor: 'Second', daily_charge: 9000, description: 'Continuous 12-lead ECG, ventilator & arterial pressure beds.' },
    { id: 5, name: 'Emergency Observation', category: 'Emergency', floor: 'Ground', daily_charge: 3500, description: 'Rapid triage and acute stabilization bays.' },
  ]

  const beds: Bed[] = [
    { id: 1, ward_id: 1, ward_name: 'General Ward A', bed_number: 'GA01', status: 'Occupied', patient_name: 'Siddharth Rao', adm_code: 'ADM-00002', admission_id: 2 },
    { id: 2, ward_id: 1, ward_name: 'General Ward A', bed_number: 'GA02', status: 'Available' },
    { id: 3, ward_id: 1, ward_name: 'General Ward A', bed_number: 'GA03', status: 'Available' },
    { id: 4, ward_id: 1, ward_name: 'General Ward A', bed_number: 'GA04', status: 'Maintenance' },
    { id: 5, ward_id: 2, ward_name: 'Semi-Private Ward', bed_number: 'SP01', status: 'Occupied', patient_name: 'Rahul Verma', adm_code: 'ADM-00003', admission_id: 3 },
    { id: 6, ward_id: 2, ward_name: 'Semi-Private Ward', bed_number: 'SP02', status: 'Available' },
    { id: 7, ward_id: 2, ward_name: 'Semi-Private Ward', bed_number: 'SP03', status: 'Available' },
    { id: 8, ward_id: 3, ward_name: 'Private Suites', bed_number: 'PS01', status: 'Available' },
    { id: 9, ward_id: 3, ward_name: 'Private Suites', bed_number: 'PS02', status: 'Available' },
    { id: 10, ward_id: 4, ward_name: 'Intensive Care Unit', bed_number: 'ICU01', status: 'Occupied', patient_name: 'Karthik Shetty', adm_code: 'ADM-00001', admission_id: 1 },
    { id: 11, ward_id: 4, ward_name: 'Intensive Care Unit', bed_number: 'ICU02', status: 'Available' },
    { id: 12, ward_id: 4, ward_name: 'Intensive Care Unit', bed_number: 'ICU03', status: 'Available' },
    { id: 13, ward_id: 5, ward_name: 'Emergency Observation', bed_number: 'EM01', status: 'Available' },
    { id: 14, ward_id: 5, ward_name: 'Emergency Observation', bed_number: 'EM02', status: 'Available' },
  ]

  const admissions: Admission[] = [
    { id: 1, adm_code: 'ADM-00001', patient_id: 4, patient_name: 'Karthik Shetty', doctor_id: 1, doctor_name: 'Dr. Ananya Sharma', bed_id: 10, bed_number: 'ICU01', ward_name: 'Intensive Care Unit', daily_charge: 9000, reason: 'Post-PCI cardiac telemetry monitoring', admitted_at: dayOffset(-2), status: 'Admitted' },
    { id: 2, adm_code: 'ADM-00002', patient_id: 6, patient_name: 'Siddharth Rao', doctor_id: 4, doctor_name: 'Dr. Vikram Desai', bed_id: 1, bed_number: 'GA01', ward_name: 'General Ward A', daily_charge: 1200, reason: 'Right total knee arthroplasty recovery', admitted_at: dayOffset(-3), status: 'Admitted' },
    { id: 3, adm_code: 'ADM-00003', patient_id: 2, patient_name: 'Rahul Verma', doctor_id: 6, doctor_name: 'Dr. Arjun Nair', bed_id: 5, bed_number: 'SP01', ward_name: 'Semi-Private Ward', daily_charge: 2500, reason: 'Hypertensive urgency observation', admitted_at: dayOffset(-1), status: 'Admitted' },
  ]

  const nursingRecords: NursingRecord[] = [
    { id: 1, patient_id: 4, patient_name: 'Karthik Shetty', admission_id: 1, nurse_name: 'Deepa Joseph', record_type: 'Vitals', bp_systolic: 124, bp_diastolic: 78, temperature: 36.8, pulse: 74, spo2: 99, notes: 'Normal sinus rhythm on lead II telemetry; pain 1/10.', recorded_at: new Date().toISOString() },
    { id: 2, patient_id: 6, patient_name: 'Siddharth Rao', admission_id: 2, nurse_name: 'Deepa Joseph', record_type: 'Vitals', bp_systolic: 132, bp_diastolic: 84, temperature: 37.1, pulse: 82, spo2: 97, notes: 'Post-op dressing dry and intact; mobilization started.', recorded_at: new Date().toISOString() },
    { id: 3, patient_id: 2, patient_name: 'Rahul Verma', admission_id: 3, nurse_name: 'Deepa Joseph', record_type: 'Vitals', bp_systolic: 146, bp_diastolic: 90, temperature: 36.7, pulse: 86, spo2: 98, notes: 'BP trending down smoothly after antihypertensive dose.', recorded_at: new Date().toISOString() },
  ]

  const medicines: Medicine[] = [
    { id: 1, name: 'Paracetamol', generic_name: 'Acetaminophen', category: 'Analgesic', form: 'Tablet', strength: '500 mg', unit_price: 2.0, reorder_level: 100, molecule_hint: 'C₈H₉NO₂', stock: 450, expired_qty: 0, next_expiry: dayOffset(360), state: 'In stock' },
    { id: 2, name: 'Amoxicillin', generic_name: 'Amoxicillin', category: 'Antibiotic', form: 'Capsule', strength: '500 mg', unit_price: 8.0, reorder_level: 80, molecule_hint: 'C₁₆H₁₉N₃O₅S', stock: 180, expired_qty: 0, next_expiry: dayOffset(180), state: 'In stock' },
    { id: 3, name: 'Atorvastatin', generic_name: 'Atorvastatin Calcium', category: 'Cardiac', form: 'Tablet', strength: '20 mg', unit_price: 12.0, reorder_level: 60, molecule_hint: 'C₃₃H₃₅FN₂O₅', stock: 95, expired_qty: 0, next_expiry: dayOffset(40), state: 'Expiring soon' },
    { id: 4, name: 'Amlodipine', generic_name: 'Amlodipine Besylate', category: 'Cardiac', form: 'Tablet', strength: '5 mg', unit_price: 4.5, reorder_level: 80, molecule_hint: 'C₂₀H₂₅ClN₂O₅', stock: 220, expired_qty: 0, next_expiry: dayOffset(240), state: 'In stock' },
    { id: 5, name: 'Metformin', generic_name: 'Metformin HCl', category: 'Antidiabetic', form: 'Tablet', strength: '500 mg', unit_price: 3.0, reorder_level: 100, molecule_hint: 'C₄H₁₁N₅', stock: 340, expired_qty: 0, next_expiry: dayOffset(300), state: 'In stock' },
    { id: 6, name: 'Insulin Glargine', generic_name: 'Insulin Glargine', category: 'Antidiabetic', form: 'Injection', strength: '100 IU/mL', unit_price: 680.0, reorder_level: 15, molecule_hint: '6.06 kDa Peptide', stock: 12, expired_qty: 0, next_expiry: dayOffset(28), state: 'Low stock' },
    { id: 7, name: 'Salbutamol Inhaler', generic_name: 'Salbutamol Sulphate', category: 'Respiratory', form: 'Inhaler', strength: '100 mcg', unit_price: 140.0, reorder_level: 20, molecule_hint: 'C₁₃H₂₁NO₃', stock: 35, expired_qty: 0, next_expiry: dayOffset(210), state: 'In stock' },
    { id: 8, name: 'Sumatriptan', generic_name: 'Sumatriptan Succinate', category: 'Neurological', form: 'Tablet', strength: '50 mg', unit_price: 38.0, reorder_level: 30, molecule_hint: 'C₁₄H₂₁N₃O₂S', stock: 0, expired_qty: 18, next_expiry: null, state: 'Out of stock' },
    { id: 9, name: 'Normal Saline 0.9%', generic_name: 'Sodium Chloride', category: 'IV Fluid', form: 'IV Fluid', strength: '500 mL', unit_price: 45.0, reorder_level: 60, molecule_hint: 'NaCl (aq)', stock: 140, expired_qty: 0, next_expiry: dayOffset(400), state: 'In stock' },
  ]

  const batches: PharmacyBatch[] = [
    { id: 1, medicine_id: 1, medicine_name: 'Paracetamol 500 mg', batch_no: 'PCM-2026A', expiry_date: dayOffset(360), quantity: 450, supplier: 'MedCore Pharma', purchase_price: 1.1 },
    { id: 2, medicine_id: 2, medicine_name: 'Amoxicillin 500 mg', batch_no: 'AMX-2026B', expiry_date: dayOffset(180), quantity: 180, supplier: 'BioHealth Labs', purchase_price: 4.5 },
    { id: 3, medicine_id: 3, medicine_name: 'Atorvastatin 20 mg', batch_no: 'ATV-2026A', expiry_date: dayOffset(40), quantity: 95, supplier: 'CardioLife Ltd', purchase_price: 7.2 },
    { id: 4, medicine_id: 4, medicine_name: 'Amlodipine 5 mg', batch_no: 'AML-2026C', expiry_date: dayOffset(240), quantity: 220, supplier: 'CardioLife Ltd', purchase_price: 2.4 },
    { id: 5, medicine_id: 5, medicine_name: 'Metformin 500 mg', batch_no: 'MET-2026A', expiry_date: dayOffset(300), quantity: 340, supplier: 'GlucoCare India', purchase_price: 1.5 },
    { id: 6, medicine_id: 6, medicine_name: 'Insulin Glargine 100 IU/mL', batch_no: 'INS-2026X', expiry_date: dayOffset(28), quantity: 12, supplier: 'BioHealth Labs', purchase_price: 510 },
    { id: 7, medicine_id: 7, medicine_name: 'Salbutamol Inhaler 100 mcg', batch_no: 'SAL-2026R', expiry_date: dayOffset(210), quantity: 35, supplier: 'PulmoMed', purchase_price: 92 },
    { id: 8, medicine_id: 8, medicine_name: 'Sumatriptan 50 mg', batch_no: 'SUM-2025Z', expiry_date: dayOffset(-15), quantity: 18, supplier: 'NeuroGen Pharma', purchase_price: 21 },
    { id: 9, medicine_id: 9, medicine_name: 'Normal Saline 0.9% 500 mL', batch_no: 'NS-2026IV', expiry_date: dayOffset(400), quantity: 140, supplier: 'SterilFluid Corp', purchase_price: 25 },
  ]

  const prescriptions: Prescription[] = [
    {
      id: 1,
      rx_code: 'RX-00001',
      patient_id: 2,
      patient_name: 'Rahul Verma',
      doctor_id: 1,
      doctor_name: 'Dr. Ananya Sharma',
      notes: 'Take morning dose after breakfast',
      status: 'Pending',
      created_at: new Date().toISOString(),
      items: [
        { id: 1, medicine_id: 4, medicine_name: 'Amlodipine 5 mg', dosage: '5 mg', frequency: '1-0-0', duration_days: 30, quantity: 30, dispensed_qty: 0, instructions: 'Morning after food' },
        { id: 2, medicine_id: 3, medicine_name: 'Atorvastatin 20 mg', dosage: '20 mg', frequency: '0-0-1', duration_days: 30, quantity: 30, dispensed_qty: 0, instructions: 'Bedtime' },
      ],
    },
    {
      id: 2,
      rx_code: 'RX-00002',
      patient_id: 1,
      patient_name: 'Aditi Menon',
      doctor_id: 6,
      doctor_name: 'Dr. Arjun Nair',
      notes: 'Rescue inhaler for wheezing episodes',
      status: 'Dispensed',
      created_at: dayOffset(-4),
      dispensed_at: dayOffset(-4),
      items: [
        { id: 3, medicine_id: 7, medicine_name: 'Salbutamol Inhaler 100 mcg', dosage: '2 puffs', frequency: 'SOS', duration_days: 30, quantity: 1, dispensed_qty: 1, instructions: 'Rinse mouth after use' },
      ],
    },
  ]

  const labCatalog: LabCatalogItem[] = [
    { id: 1, name: 'Complete Blood Count (CBC)', category: 'Haematology', price: 350, unit: 'cells/mcL', reference_range: '4,500 - 11,000 WBC', sample_type: 'Blood (EDTA)' },
    { id: 2, name: 'Fasting Blood Glucose', category: 'Biochemistry', price: 120, unit: 'mg/dL', reference_range: '70 - 99', sample_type: 'Blood (Fluoride)' },
    { id: 3, name: 'HbA1c', category: 'Biochemistry', price: 550, unit: '%', reference_range: '4.0 - 5.6', sample_type: 'Blood (EDTA)' },
    { id: 4, name: 'Lipid Profile', category: 'Biochemistry', price: 700, unit: 'mg/dL', reference_range: 'Total < 200', sample_type: 'Blood (Serum)' },
    { id: 5, name: 'Troponin I (High-Sensitivity)', category: 'Cardiac Markers', price: 900, unit: 'ng/mL', reference_range: '< 0.04', sample_type: 'Blood (Serum)' },
    { id: 6, name: 'Thyroid Stimulating Hormone (TSH)', category: 'Endocrinology', price: 450, unit: 'mIU/L', reference_range: '0.4 - 4.0', sample_type: 'Blood (Serum)' },
  ]

  const labTests: LabTest[] = [
    {
      id: 1, test_code: 'LAB-00001', patient_id: 2, patient_name: 'Rahul Verma', doctor_id: 1, doctor_name: 'Dr. Ananya Sharma',
      catalog_id: 4, test_name: 'Lipid Profile', category: 'Biochemistry', price: 700, priority: 'Routine', status: 'Completed',
      clinical_notes: 'Annual cardiac lipid panel', requested_at: dayOffset(-2),
      result: { result_value: '188', unit: 'mg/dL', reference_range: 'Total < 200', is_abnormal: false, remarks: 'Optimal total cholesterol; LDL 102 mg/dL.', resulted_at: dayOffset(-1) },
    },
    {
      id: 2, test_code: 'LAB-00002', patient_id: 4, patient_name: 'Karthik Shetty', doctor_id: 1, doctor_name: 'Dr. Ananya Sharma',
      catalog_id: 5, test_name: 'Troponin I (High-Sensitivity)', category: 'Cardiac Markers', price: 900, priority: 'STAT', status: 'In Progress',
      clinical_notes: 'Rule out post-procedure myocardial injury', requested_at: new Date().toISOString(),
    },
    {
      id: 3, test_code: 'LAB-00003', patient_id: 1, patient_name: 'Aditi Menon', doctor_id: 6, doctor_name: 'Dr. Arjun Nair',
      catalog_id: 1, test_name: 'Complete Blood Count (CBC)', category: 'Haematology', price: 350, priority: 'Routine', status: 'Completed',
      clinical_notes: 'Baseline wellness panel', requested_at: dayOffset(-5),
      result: { result_value: '7,400', unit: 'cells/mcL', reference_range: '4,500 - 11,000', is_abnormal: false, remarks: 'Haemoglobin 13.4 g/dL, normal differential.', resulted_at: dayOffset(-4) },
    },
    {
      id: 4, test_code: 'LAB-00004', patient_id: 3, patient_name: 'Neha Kulkarni', doctor_id: 6, doctor_name: 'Dr. Arjun Nair',
      catalog_id: 3, test_name: 'HbA1c', category: 'Biochemistry', price: 550, priority: 'Urgent', status: 'Requested',
      clinical_notes: 'Quarterly glycaemic control check', requested_at: new Date().toISOString(),
    },
  ]

  const appointments: Appointment[] = [
    { id: 1, appt_code: 'APT-00001', patient_id: 1, patient_name: 'Aditi Menon', doctor_id: 1, doctor_name: 'Dr. Ananya Sharma', department_name: 'Cardiology', appt_date: dayOffset(1), start_time: '09:30', end_time: '10:00', reason: 'Annual preventive cardiac consultation', status: 'Confirmed' },
    { id: 2, appt_code: 'APT-00002', patient_id: 2, patient_name: 'Rahul Verma', doctor_id: 1, doctor_name: 'Dr. Ananya Sharma', department_name: 'Cardiology', appt_date: dayOffset(0), start_time: '10:00', end_time: '10:30', reason: 'Blood pressure review', status: 'Completed' },
    { id: 3, appt_code: 'APT-00003', patient_id: 3, patient_name: 'Neha Kulkarni', doctor_id: 6, doctor_name: 'Dr. Arjun Nair', department_name: 'General Medicine', appt_date: dayOffset(1), start_time: '10:20', end_time: '10:40', reason: 'HbA1c diabetes follow-up', status: 'Pending' },
    { id: 4, appt_code: 'APT-00004', patient_id: 4, patient_name: 'Karthik Shetty', doctor_id: 2, doctor_name: 'Dr. Rohan Mehta', department_name: 'Cardiology', appt_date: dayOffset(2), start_time: '11:00', end_time: '11:30', reason: 'Post-angioplasty rhythm check', status: 'Confirmed' },
  ]

  const surgeries: Surgery[] = [
    { id: 1, surgery_code: 'SRG-00001', patient_id: 6, patient_name: 'Siddharth Rao', surgeon_id: 4, surgeon_name: 'Dr. Vikram Desai', procedure_name: 'Right Total Knee Arthroplasty Revision', operating_room: 'OT-1 (Orthopaedic)', scheduled_start: `${dayOffset(1)}T09:00`, duration_minutes: 120, status: 'Scheduled', pre_op_notes: 'NPO after midnight; 2 units B- PRBC standby.', charge: 65000 },
    { id: 2, surgery_code: 'SRG-00002', patient_id: 4, patient_name: 'Karthik Shetty', surgeon_id: 1, surgeon_name: 'Dr. Ananya Sharma', procedure_name: 'Coronary Angiography & Stent Evaluation', operating_room: 'Cath Lab 1', scheduled_start: `${dayOffset(2)}T11:00`, duration_minutes: 90, status: 'Scheduled', pre_op_notes: 'Renal clearance confirmed.', charge: 42000 },
  ]

  const invoices: Invoice[] = [
    {
      id: 1, invoice_ref: 'INV-00001', patient_id: 1, patient_name: 'Aditi Menon', created_at: dayOffset(-4), due_date: dayOffset(10),
      subtotal: 1250, discount: 0, tax_percent: 5, tax_amount: 62.5, total: 1312.5, amount_paid: 1312.5, status: 'Paid',
      notes: 'OPD Consultation + CBC panel',
      items: [
        { id: 1, item_type: 'Consultation', description: 'Cardiology Preventive Consult', quantity: 1, unit_price: 900, amount: 900 },
        { id: 2, item_type: 'Laboratory', description: 'Complete Blood Count (LAB-00003)', quantity: 1, unit_price: 350, amount: 350 },
      ],
      payments: [
        { id: 1, receipt_ref: 'RCT-00001', amount: 1312.5, method: 'UPI', transaction_ref: 'UPI-AJH-88120', paid_at: dayOffset(-4), note: 'Paid online' },
      ],
    },
    {
      id: 2, invoice_ref: 'INV-00002', patient_id: 4, patient_name: 'Karthik Shetty', created_at: dayOffset(-1), due_date: dayOffset(5),
      subtotal: 18900, discount: 500, tax_percent: 5, tax_amount: 920, total: 19320, amount_paid: 10000, status: 'Partially Paid',
      notes: 'ICU telemetry stay + STAT Troponin',
      items: [
        { id: 3, item_type: 'Admission', description: 'ICU Telemetry Bed (2 days)', quantity: 2, unit_price: 9000, amount: 18000 },
        { id: 4, item_type: 'Laboratory', description: 'Troponin I STAT (LAB-00002)', quantity: 1, unit_price: 900, amount: 900 },
      ],
      payments: [
        { id: 2, receipt_ref: 'RCT-00002', amount: 10000, method: 'Card', transaction_ref: 'CARD-AJH-441029', paid_at: dayOffset(-1), note: 'ICU admission deposit' },
      ],
    },
  ]

  const ambulances: Ambulance[] = [
    { id: 1, vehicle_code: 'AMB-01', plate_number: 'KA-01-G-4012', ambulance_type: 'ALS (Cardiac ICU)', driver_name: 'Mahesh Gowda', paramedic_name: 'Ritu Verma (EMT-P)', phone: '+91 98450 91101', status: 'Dispatched', current_zone: 'Indiranagar 100ft Rd (ETA 4 min)' },
    { id: 2, vehicle_code: 'AMB-02', plate_number: 'KA-01-G-4088', ambulance_type: 'BLS (Basic Life Support)', driver_name: 'Santosh Kumar', paramedic_name: 'Arjun Nair (EMT)', phone: '+91 98450 91102', status: 'Available', current_zone: 'Hospital Emergency Bay 1' },
    { id: 3, vehicle_code: 'AMB-03', plate_number: 'KA-01-G-4105', ambulance_type: 'Neonatal', driver_name: 'Vinay Shetty', paramedic_name: 'Meera Das (NICU RN)', phone: '+91 98450 91103', status: 'Available', current_zone: 'Hospital Emergency Bay 2' },
    { id: 4, vehicle_code: 'AMB-04', plate_number: 'KA-01-G-4199', ambulance_type: 'Air / Trauma', driver_name: 'Prakash Rao', paramedic_name: 'Vikram Sen (Paramedic)', phone: '+91 98450 91104', status: 'Returning', current_zone: 'Old Airport Rd Corridor' },
  ]

  const emergencyCases: EmergencyCase[] = [
    { id: 1, triage_code: 'ER-00001', patient_id: 4, patient_name: 'Karthik Shetty', age_gender: '51Y / Male', chief_complaint: 'Substernal chest tightness radiating to left arm', esi_level: 1, arrival_mode: 'Ambulance', ambulance_id: 1, assigned_doctor_name: 'Dr. Priya Menon', heart_rate: 112, bp_reading: '154/96', spo2: 94, temperature: 37.0, status: 'Resuscitation', arrived_at: new Date().toISOString(), notes: '12-lead ECG active, Troponin I STAT ordered.' },
    { id: 2, triage_code: 'ER-00002', patient_id: null, patient_name: 'Rohan Kulkarni', age_gender: '29Y / Male', chief_complaint: 'Right ankle deformity after motorcycle fall', esi_level: 3, arrival_mode: 'Walk-In', assigned_doctor_name: 'Dr. Vikram Desai', heart_rate: 92, bp_reading: '126/82', spo2: 99, temperature: 36.8, status: 'Under Observation', arrived_at: new Date().toISOString(), notes: 'Analgesia given, Ortho X-ray queued.' },
    { id: 3, triage_code: 'ER-00003', patient_id: 5, patient_name: 'Ishita Banerjee', age_gender: '10Y / Female', chief_complaint: 'Acute bronchospasm & wheezing', esi_level: 2, arrival_mode: 'Ambulance', ambulance_id: 4, assigned_doctor_name: 'Dr. Sneha Reddy', heart_rate: 118, bp_reading: '104/68', spo2: 92, temperature: 37.6, status: 'Triage', arrived_at: new Date().toISOString(), notes: 'Nebulised salbutamol initiated.' },
  ]

  const bloodUnits: BloodUnit[] = [
    { id: 1, bag_code: 'BB-O-POS-101', blood_group: 'O+', component: 'Packed RBC', units_ml: 450, donor_alias: 'Donor #D8821', expiry_date: dayOffset(25), status: 'Available' },
    { id: 2, bag_code: 'BB-O-NEG-102', blood_group: 'O-', component: 'Packed RBC', units_ml: 450, donor_alias: 'Donor #D8834', expiry_date: dayOffset(18), status: 'Available' },
    { id: 3, bag_code: 'BB-A-POS-103', blood_group: 'A+', component: 'Whole Blood', units_ml: 450, donor_alias: 'Donor #D8849', expiry_date: dayOffset(30), status: 'Available' },
    { id: 4, bag_code: 'BB-B-POS-104', blood_group: 'B+', component: 'Platelets', units_ml: 300, donor_alias: 'Donor #D8855', expiry_date: dayOffset(4), status: 'Available' },
    { id: 5, bag_code: 'BB-AB-POS-105', blood_group: 'AB+', component: 'Fresh Frozen Plasma', units_ml: 250, donor_alias: 'Donor #D8860', expiry_date: dayOffset(90), status: 'Available' },
    { id: 6, bag_code: 'BB-B-NEG-106', blood_group: 'B-', component: 'Packed RBC', units_ml: 450, donor_alias: 'Donor #D8872', expiry_date: dayOffset(21), status: 'Reserved' },
  ]

  const bloodRequests: BloodRequest[] = [
    { id: 1, request_code: 'BRQ-00001', patient_id: 6, patient_name: 'Siddharth Rao', blood_group: 'B-', component: 'Packed RBC', units_needed: 1, urgency: 'Urgent', status: 'Cross-Matched', requested_at: new Date().toISOString(), notes: 'Pre-op standby for OT-1 knee revision' },
    { id: 2, request_code: 'BRQ-00002', patient_id: 4, patient_name: 'Karthik Shetty', blood_group: 'AB+', component: 'Fresh Frozen Plasma', units_needed: 1, urgency: 'STAT', status: 'Pending', requested_at: new Date().toISOString(), notes: 'Coagulation support standby' },
  ]

  const telemedicineSessions: TelemedicineSession[] = [
    { id: 1, room_code: 'TELE-AJH-801', patient_id: 1, patient_name: 'Aditi Menon', doctor_id: 1, doctor_name: 'Dr. Ananya Sharma', scheduled_at: `${dayOffset(1)}T09:30`, status: 'Waiting', chief_note: 'Preventive lipid & ECG review over encrypted HD video' },
    { id: 2, room_code: 'TELE-AJH-802', patient_id: 3, patient_name: 'Neha Kulkarni', doctor_id: 6, doctor_name: 'Dr. Arjun Nair', scheduled_at: `${dayOffset(1)}T10:20`, status: 'Waiting', chief_note: 'Quarterly HbA1c insulin titration consultation' },
  ]

  const equipment: MedicalEquipment[] = [
    { id: 1, asset_code: 'EQ-MRI-01', name: '1.5T Cardiac MRI Scanner', category: 'Radiology & Imaging', department_name: 'Cardiology', manufacturer: 'Siemens Healthineers', status: 'Operational', last_calibrated: dayOffset(-30), next_service: dayOffset(150) },
    { id: 2, asset_code: 'EQ-VENT-04', name: 'Puritan Bennett 980 ICU Ventilator', category: 'Life Support', department_name: 'Emergency & Critical Care', ward_name: 'Intensive Care Unit', manufacturer: 'Medtronic', status: 'In Use', last_calibrated: dayOffset(-15), next_service: dayOffset(75) },
    { id: 3, asset_code: 'EQ-DEFIB-02', name: 'Biphasic Defibrillator & Telemetry', category: 'Cardiac Emergency', department_name: 'Emergency & Critical Care', ward_name: 'Emergency Observation', manufacturer: 'Philips Healthcare', status: 'Operational', last_calibrated: dayOffset(-20), next_service: dayOffset(160) },
    { id: 4, asset_code: 'EQ-LAB-09', name: 'Cobas Automated Immunoassay Analyzer', category: 'Diagnostics', department_name: 'General Medicine', manufacturer: 'Roche Diagnostics', status: 'Calibration Due', last_calibrated: dayOffset(-88), next_service: dayOffset(2) },
  ]

  return {
    users,
    departments,
    doctors,
    patients,
    wards,
    beds,
    admissions,
    nursingRecords,
    medicines,
    batches,
    prescriptions,
    labCatalog,
    labTests,
    appointments,
    surgeries,
    invoices,
    ambulances,
    emergencyCases,
    bloodUnits,
    bloodRequests,
    telemedicineSessions,
    equipment,
    notifications: [
      { id: 1, user_id: 1, title: 'ICU Bed Telemetry Active', message: 'Karthik Shetty (ICU01) continuous lead-II ECG stream connected.', link: '/portal/nursing', is_read: false, created_at: new Date().toISOString() },
      { id: 2, user_id: 8, title: 'Low Stock Alert', message: 'Insulin Glargine (12 units) and Sumatriptan (Expired batch) need attention.', link: '/portal/pharmacy', is_read: false, created_at: new Date().toISOString() },
    ],
    auditLog: [
      { id: 1, user_name: 'Meenakshi Rao', action: 'system.bootstrap', entity: 'hospital', entity_id: '1', detail: 'Cloud hospital telemetry initialized', created_at: new Date().toISOString() },
    ],
    messages: [
      { id: 1, name: 'Vikram Hegde', email: 'vikram@example.com', subject: 'Cardiology health check-up package', message: 'Do you offer weekend preventive heart screening packages?', status: 'New', created_at: new Date().toISOString() },
    ],
    hospitalInfo: {
      hospital_name: 'AJ Multispeciality Hospital',
      tagline: 'Care that feels as advanced as it is human',
      welcome_message: 'Welcome to AJ Multispeciality Hospital — a cloud-native digital hospital uniting 3D diagnostics, live ECG & vitals telemetry, automated pharmacy safety, emergency dispatch, and patient-first care.',
      address: '100 Healthcare Innovation Corridor, Bengaluru, Karnataka 560001 (Demonstration)',
      phone: '+91 80 0000 0000',
      emergency_phone: '+91 80 0000 0911',
      email: 'contact@aj-hospital.example',
      story: 'AJ Multispeciality Hospital connects reception, emergency triage, clinicians, diagnostics, pharmacy, blood bank, and billing inside one unified cloud platform.',
      vision: 'Make connected healthcare safer, faster, and deeply transparent for patients and care teams.',
      mission: 'Deliver real-time clinical telemetry, zero-conflict scheduling, and safe FEFO medication dispensing.',
    },
    rolePermissions: { ...DEFAULT_ROLE_PERMISSIONS },
  }
}
