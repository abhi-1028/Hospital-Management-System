-- AJ Multispeciality Hospital - Demonstration Seed Data (PostgreSQL / Supabase)
-- Fictional data for academic & cloud demonstration.

-- 1. Roles
INSERT INTO public.roles (id, slug, name, description, accent_a, accent_b, emoji) VALUES
(1, 'super_admin', 'Super Admin', 'Complete system administration, users, roles, settings and analytics.', '#7c3aed', '#ec4899', '👑'),
(2, 'ward_manager', 'Ward Manager', 'Wards, beds, admissions, discharges and occupancy monitoring.', '#14c9c3', '#5eead4', '🛏️'),
(3, 'department_head', 'Department Head', 'Department operations, doctors, appointments and performance.', '#6366f1', '#38bdf8', '🏛️'),
(4, 'doctor', 'Doctor', 'Consultations, diagnoses, prescriptions and laboratory requests.', '#ff6b57', '#ff9f43', '🩺'),
(5, 'nurse', 'Nurse', 'Patient vitals, nursing notes and ward care.', '#d946ef', '#f472b6', '💉'),
(6, 'receptionist', 'Receptionist', 'Patient registration and appointment scheduling.', '#f59e0b', '#fb7185', '🗂️'),
(7, 'lab_technician', 'Lab Technician', 'Laboratory test processing and results.', '#06b6d4', '#8b5cf6', '🔬'),
(8, 'pharmacist', 'Pharmacist', 'Medicine inventory, expiry monitoring and dispensing.', '#10b981', '#a3e635', '💊'),
(9, 'billing_officer', 'Billing Officer', 'Invoices, payments, receipts and billing reports.', '#eab308', '#f97316', '🧾'),
(10, 'patient', 'Patient', 'Personal portal: appointments, prescriptions, results and bills.', '#8b5cf6', '#2dd4bf', '🧑‍⚕️')
ON CONFLICT (slug) DO NOTHING;

-- 2. Permissions
INSERT INTO public.permissions (code, description) VALUES
('patients.view', 'View patient demographic records'),
('patients.create', 'Register new patients'),
('patients.edit', 'Edit patient demographic records'),
('patients.clinical', 'View clinical history, diagnoses and prescriptions'),
('appointments.view', 'View appointments'),
('appointments.book', 'Book appointments'),
('appointments.manage', 'Approve, reject, reschedule and cancel appointments'),
('consultations.manage', 'Record consultations and diagnoses'),
('prescriptions.write', 'Create prescriptions'),
('prescriptions.view', 'View prescriptions'),
('lab.request', 'Request laboratory tests'),
('lab.process', 'Process tests and record results'),
('lab.view', 'View laboratory requests and results'),
('pharmacy.view', 'View medicine inventory'),
('pharmacy.manage', 'Add and update medicines and stock'),
('pharmacy.dispense', 'Dispense medicines against prescriptions'),
('admissions.view', 'View admissions and wards'),
('admissions.manage', 'Admit, transfer and discharge patients'),
('wards.manage', 'Create wards and beds'),
('nursing.view', 'View nursing records'),
('nursing.record', 'Record vitals and nursing notes'),
('surgery.view', 'View surgery schedule'),
('surgery.manage', 'Schedule and update surgeries'),
('billing.view', 'View invoices and payments'),
('billing.manage', 'Create invoices and record payments'),
('reports.overview', 'Hospital-wide analytics'),
('reports.ward', 'Ward and occupancy reports'),
('reports.department', 'Department reports'),
('reports.billing', 'Billing and revenue reports'),
('reports.lab', 'Laboratory reports'),
('reports.pharmacy', 'Pharmacy reports'),
('doctors.manage', 'Add and edit doctor profiles'),
('department.manage', 'Manage own department and doctor availability'),
('departments.manage', 'Create and edit departments'),
('users.manage', 'Create and manage user accounts'),
('roles.manage', 'Assign permissions to roles'),
('settings.manage', 'Edit hospital settings and public content'),
('audit.view', 'View audit log'),
('messages.view', 'View contact-form messages')
ON CONFLICT (code) DO NOTHING;

-- Grant all to super_admin
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT 1, id FROM public.permissions ON CONFLICT DO NOTHING;

-- Grant role-specific permissions
INSERT INTO public.role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM public.roles r, public.permissions p
WHERE (r.slug = 'ward_manager' AND p.code IN ('patients.view','admissions.view','admissions.manage','wards.manage','nursing.view','surgery.view','reports.ward','appointments.view'))
   OR (r.slug = 'department_head' AND p.code IN ('patients.view','patients.clinical','appointments.view','appointments.manage','prescriptions.view','lab.view','admissions.view','surgery.view','surgery.manage','reports.department','department.manage','nursing.view'))
   OR (r.slug = 'doctor' AND p.code IN ('patients.view','patients.clinical','appointments.view','appointments.manage','consultations.manage','prescriptions.write','prescriptions.view','lab.request','lab.view','admissions.view','surgery.view','surgery.manage','nursing.view','pharmacy.view'))
   OR (r.slug = 'nurse' AND p.code IN ('patients.view','patients.clinical','nursing.view','nursing.record','admissions.view'))
   OR (r.slug = 'receptionist' AND p.code IN ('patients.view','patients.create','patients.edit','appointments.view','appointments.book','appointments.manage'))
   OR (r.slug = 'lab_technician' AND p.code IN ('lab.view','lab.process','reports.lab'))
   OR (r.slug = 'pharmacist' AND p.code IN ('pharmacy.view','pharmacy.manage','pharmacy.dispense','prescriptions.view','reports.pharmacy'))
   OR (r.slug = 'billing_officer' AND p.code IN ('patients.view','billing.view','billing.manage','reports.billing'))
ON CONFLICT DO NOTHING;

-- 3. Departments
INSERT INTO public.departments (id, name, slug, emoji, color_a, color_b, description, services) VALUES
(1, 'Cardiology', 'cardiology', '🫀', '#ff6b57', '#ff9f43', 'Heart and vascular care: diagnostics, interventional procedures and cardiac rehabilitation.', 'ECG & Echo|Stress testing|Angiography|Cardiac rehabilitation'),
(2, 'Neurology', 'neurology', '🧠', '#7c3aed', '#ec4899', 'Care for disorders of the brain, spine and nerves, from migraine to stroke follow-up.', 'EEG|Stroke follow-up|Headache clinic|Neurosurgery consults'),
(3, 'Orthopaedics', 'orthopaedics', '🦴', '#14c9c3', '#5eead4', 'Bone, joint and sports-injury treatment including surgical and non-surgical options.', 'Fracture care|Joint replacement|Sports injury clinic|Physiotherapy'),
(4, 'Paediatrics', 'paediatrics', '👶', '#f59e0b', '#fb7185', 'Child health from newborn care to adolescence, vaccinations and developmental follow-up.', 'Newborn care|Immunisation|Growth monitoring|Paediatric ward'),
(5, 'Obstetrics & Gynaecology', 'obstetrics-gynaecology', '🤰', '#d946ef', '#f472b6', 'Women''s health, antenatal care, deliveries and gynaecological procedures.', 'Antenatal clinic|Deliveries|Gynaecological surgery|Family planning'),
(6, 'General Medicine', 'general-medicine', '🩺', '#6366f1', '#38bdf8', 'First-contact adult care, chronic disease management and preventive health check-ups.', 'OPD consultations|Diabetes care|Hypertension clinic|Health check-ups'),
(7, 'Dermatology', 'dermatology', '✨', '#10b981', '#a3e635', 'Skin, hair and nail conditions, with medical and cosmetic dermatology services.', 'Skin clinic|Allergy testing|Minor procedures|Hair & nail care'),
(8, 'Emergency & Critical Care', 'emergency-critical-care', '🚑', '#ef4444', '#f59e0b', '24x7 emergency response, trauma stabilisation and intensive care.', '24x7 emergency desk|ICU|Trauma stabilisation|Ambulance dispatch')
ON CONFLICT (slug) DO NOTHING;

-- 4. Users (auth_user_id is linked automatically by setup-demo-users Edge Function)
INSERT INTO public.users (id, username, email, full_name, phone, role_id, department_id, is_demo) VALUES
(1, 'superadmin', 'superadmin@aj-hospital.example', 'Meenakshi Rao', '+91 98450 10001', 1, NULL, true),
(2, 'wardmanager', 'wardmanager@aj-hospital.example', 'Suresh Patil', '+91 98450 10002', 2, NULL, true),
(3, 'depthead', 'depthead@aj-hospital.example', 'Dr. Harish Bhat', '+91 98450 10003', 3, 1, true),
(4, 'doctor', 'doctor@aj-hospital.example', 'Dr. Ananya Sharma', '+91 98450 10004', 4, 1, true),
(5, 'nurse', 'nurse@aj-hospital.example', 'Deepa Joseph', '+91 98450 10005', 5, NULL, true),
(6, 'reception', 'reception@aj-hospital.example', 'Pooja Singh', '+91 98450 10006', 6, NULL, true),
(7, 'labtech', 'labtech@aj-hospital.example', 'Karan Malhotra', '+91 98450 10007', 7, NULL, true),
(8, 'pharmacist', 'pharmacist@aj-hospital.example', 'Anil Kumar', '+91 98450 10008', 8, NULL, true),
(9, 'billing', 'billing@aj-hospital.example', 'Divya Shetty', '+91 98450 10009', 9, NULL, true),
(10, 'patient', 'patient@aj-hospital.example', 'Aditi Menon', '+91 98450 20001', 10, NULL, true),
(11, 'dr.mehta', 'dr.mehta@aj-hospital.example', 'Dr. Rohan Mehta', '+91 98450 10011', 4, 1, true),
(12, 'dr.iyer', 'dr.iyer@aj-hospital.example', 'Dr. Kavya Iyer', '+91 98450 10012', 4, 2, true),
(13, 'dr.gupta', 'dr.gupta@aj-hospital.example', 'Dr. Sanjay Gupta', '+91 98450 10013', 4, 2, true),
(14, 'dr.desai', 'dr.desai@aj-hospital.example', 'Dr. Vikram Desai', '+91 98450 10014', 4, 3, true),
(15, 'dr.reddy', 'dr.reddy@aj-hospital.example', 'Dr. Sneha Reddy', '+91 98450 10015', 4, 4, true),
(16, 'dr.nair', 'dr.nair@aj-hospital.example', 'Dr. Arjun Nair', '+91 98450 10016', 4, 6, true),
(17, 'dr.menon', 'dr.menon@aj-hospital.example', 'Dr. Priya Menon', '+91 98450 10017', 4, 8, true)
ON CONFLICT (username) DO NOTHING;

-- 5. Doctors & Availability
INSERT INTO public.doctors (id, user_id, department_id, specialization, qualification, experience_years, consultation_fee, slot_minutes, bio, is_demo) VALUES
(1, 4, 1, 'Interventional Cardiology', 'MBBS, MD (Cardiology)', 14, 900, 30, 'Focuses on preventive cardiology and minimally invasive heart procedures.', true),
(2, 11, 1, 'Cardiac Electrophysiology', 'MBBS, MD, DM (Cardiology)', 9, 800, 30, 'Manages rhythm disorders and cardiac device follow-up.', true),
(3, 12, 2, 'General Neurology', 'MBBS, MD, DM (Neurology)', 11, 850, 30, 'Special interest in migraine, epilepsy and stroke recovery.', true),
(4, 13, 2, 'Neurosurgery', 'MBBS, MS, MCh (Neurosurgery)', 18, 1000, 30, 'Experienced in spine and cranial microsurgery.', true),
(5, 14, 3, 'Joint Replacement', 'MBBS, MS (Orthopaedics)', 16, 800, 30, 'Hip and knee replacement and sports arthroscopy.', true),
(6, 15, 4, 'General Paediatrics', 'MBBS, MD (Paediatrics)', 8, 600, 20, 'Child-friendly care focused on growth and immunisation.', true),
(7, 16, 6, 'Internal Medicine', 'MBBS, MD (Medicine)', 12, 500, 20, 'Adult medicine, fevers and chronic disease management.', true),
(8, 17, 8, 'Critical Care & Trauma', 'MBBS, MD (Critical Care)', 10, 700, 20, 'Leads the 24x7 emergency desk and intensive care unit.', true)
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO public.doctor_availability (doctor_id, weekday, start_time, end_time)
SELECT d.id, w.day, '09:00', '13:00'
FROM public.doctors d CROSS JOIN (VALUES (0),(1),(2),(3),(4),(5)) AS w(day)
ON CONFLICT DO NOTHING;

INSERT INTO public.doctor_availability (doctor_id, weekday, start_time, end_time)
SELECT d.id, w.day, '14:30', '17:30'
FROM public.doctors d CROSS JOIN (VALUES (0),(1),(2),(3),(4)) AS w(day)
ON CONFLICT DO NOTHING;

-- 6. Patients
INSERT INTO public.patients (id, patient_code, user_id, first_name, last_name, dob, gender, blood_group, phone, email, address, city, emergency_name, emergency_phone, emergency_relation, allergies, medical_history, is_demo) VALUES
(1, 'PAT-00001', 10, 'Aditi', 'Menon', '1994-05-14', 'Female', 'O+', '+91 98450 20001', 'patient@aj-hospital.example', '14 Indiranagar 2nd Stage', 'Bengaluru', 'Ramesh Menon', '+91 98450 20099', 'Father', 'Penicillin', 'Mild seasonal asthma', true),
(2, 'PAT-00002', NULL, 'Rahul', 'Verma', '1981-11-03', 'Male', 'A+', '+91 98450 20002', 'rahul.verma@example.com', '42 Koramangala 4th Block', 'Bengaluru', 'Sunita Verma', '+91 98450 20098', 'Spouse', 'None known', 'Hypertension (on Amlodipine)', true),
(3, 'PAT-00003', NULL, 'Neha', 'Kulkarni', '1989-02-22', 'Female', 'B+', '+91 98450 20003', 'neha.k@example.com', '8 Jayanagar 3rd Block', 'Bengaluru', 'Amit Kulkarni', '+91 98450 20097', 'Spouse', 'Sulfa drugs', 'Type 2 diabetes', true),
(4, 'PAT-00004', NULL, 'Karthik', 'Shetty', '1975-08-19', 'Male', 'AB+', '+91 98450 20004', 'karthik.s@example.com', '19 MG Road', 'Mangaluru', 'Kavitha Shetty', '+91 98450 20096', 'Spouse', 'None known', 'Post-angioplasty follow-up', true),
(5, 'PAT-00005', NULL, 'Ishita', 'Banerjee', '2016-07-08', 'Female', 'O-', '+91 98450 20005', 'ishita.b@example.com', '5 Whitefield Main Rd', 'Bengaluru', 'Debashis Banerjee', '+91 98450 20095', 'Father', 'Peanuts', 'No significant history', true),
(6, 'PAT-00006', NULL, 'Siddharth', 'Rao', '1968-12-30', 'Male', 'B-', '+91 98450 20006', 'sid.rao@example.com', '77 Sadashivanagar', 'Bengaluru', 'Meera Rao', '+91 98450 20094', 'Spouse', 'Aspirin', 'Osteoarthritis of right knee', true)
ON CONFLICT (patient_code) DO NOTHING;

-- 7. Wards & Beds
INSERT INTO public.wards (id, name, category, floor, daily_charge, description) VALUES
(1, 'General Ward A', 'General', 'Ground', 1200, 'Open ward for adult male and mixed admissions.'),
(2, 'Semi-Private Ward', 'Semi-Private', 'First', 2500, 'Two-bed rooms with shared clinical monitoring.'),
(3, 'Private Suites', 'Private', 'First', 5000, 'Single private suites with attendant lounge.'),
(4, 'Intensive Care Unit', 'ICU', 'Second', 9000, 'Continuous multi-parameter ICU cardiac & ventilator beds.'),
(5, 'Emergency Observation', 'Emergency', 'Ground', 3500, 'Rapid triage and short-stay emergency beds.')
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.beds (id, ward_id, bed_number, status) VALUES
(1, 1, 'GA01', 'Occupied'), (2, 1, 'GA02', 'Available'), (3, 1, 'GA03', 'Available'), (4, 1, 'GA04', 'Maintenance'),
(5, 2, 'SP01', 'Occupied'), (6, 2, 'SP02', 'Available'), (7, 2, 'SP03', 'Available'),
(8, 3, 'PS01', 'Available'), (9, 3, 'PS02', 'Available'),
(10, 4, 'ICU01', 'Occupied'), (11, 4, 'ICU02', 'Available'), (12, 4, 'ICU03', 'Available'),
(13, 5, 'EM01', 'Occupied'), (14, 5, 'EM02', 'Available')
ON CONFLICT (ward_id, bed_number) DO NOTHING;

-- 8. Medicines & Batches
INSERT INTO public.medicines (id, name, generic_name, category, form, strength, unit_price, reorder_level, molecule_hint) VALUES
(1, 'Paracetamol', 'Acetaminophen', 'Analgesic', 'Tablet', '500 mg', 2.00, 100, 'C8H9NO2'),
(2, 'Amoxicillin', 'Amoxicillin', 'Antibiotic', 'Capsule', '500 mg', 8.00, 80, 'C16H19N3O5S'),
(3, 'Atorvastatin', 'Atorvastatin Calcium', 'Cardiac', 'Tablet', '20 mg', 12.00, 60, 'C33H35FN2O5'),
(4, 'Amlodipine', 'Amlodipine Besylate', 'Cardiac', 'Tablet', '5 mg', 4.50, 80, 'C20H25ClN2O5'),
(5, 'Metformin', 'Metformin HCl', 'Antidiabetic', 'Tablet', '500 mg', 3.00, 100, 'C4H11N5'),
(6, 'Insulin Glargine', 'Insulin Glargine', 'Antidiabetic', 'Injection', '100 IU/mL', 680.00, 15, 'Peptide 6.06 kDa'),
(7, 'Salbutamol Inhaler', 'Salbutamol Sulphate', 'Respiratory', 'Inhaler', '100 mcg', 140.00, 20, 'C13H21NO3'),
(8, 'Pantoprazole', 'Pantoprazole Sodium', 'Antacid', 'Tablet', '40 mg', 7.00, 80, 'C16H15F2N3O4S'),
(9, 'Sumatriptan', 'Sumatriptan Succinate', 'Neurological', 'Tablet', '50 mg', 38.00, 30, 'C14H21N3O2S'),
(10, 'Normal Saline 0.9%', 'Sodium Chloride', 'IV Fluid', 'Injection', '500 mL', 45.00, 60, 'NaCl (aq)')
ON CONFLICT (name, strength) DO NOTHING;

INSERT INTO public.pharmacy_inventory (medicine_id, batch_no, expiry_date, quantity, supplier, purchase_price) VALUES
(1, 'PCM-2026A', CURRENT_DATE + 360, 450, 'MedCore Pharma', 1.10),
(2, 'AMX-2026B', CURRENT_DATE + 180, 180, 'BioHealth Labs', 4.50),
(3, 'ATV-2026A', CURRENT_DATE + 40, 95, 'CardioLife Ltd', 7.20),
(4, 'AML-2026C', CURRENT_DATE + 240, 220, 'CardioLife Ltd', 2.40),
(5, 'MET-2026A', CURRENT_DATE + 300, 340, 'GlucoCare India', 1.50),
(6, 'INS-2026X', CURRENT_DATE + 28, 12, 'BioHealth Labs', 510.00),
(7, 'SAL-2026R', CURRENT_DATE + 210, 35, 'PulmoMed', 92.00),
(8, 'PAN-2026D', CURRENT_DATE + 260, 260, 'MedCore Pharma', 3.60),
(9, 'SUM-2025Z', CURRENT_DATE - 15, 18, 'NeuroGen Pharma', 21.00),
(10, 'NS-2026IV', CURRENT_DATE + 400, 140, 'SterilFluid Corp', 25.00)
ON CONFLICT (medicine_id, batch_no) DO NOTHING;

-- 9. Lab Catalog
INSERT INTO public.lab_catalog (id, name, category, price, unit, reference_range, sample_type) VALUES
(1, 'Complete Blood Count (CBC)', 'Haematology', 350, 'cells/mcL', '4,500 - 11,000 WBC', 'Blood (EDTA)'),
(2, 'Fasting Blood Glucose', 'Biochemistry', 120, 'mg/dL', '70 - 99', 'Blood (Fluoride)'),
(3, 'HbA1c', 'Biochemistry', 550, '%', '4.0 - 5.6', 'Blood (EDTA)'),
(4, 'Lipid Profile', 'Biochemistry', 700, 'mg/dL', 'Total < 200', 'Blood (Serum)'),
(5, 'Troponin I (High-Sensitivity)', 'Cardiac Markers', 900, 'ng/mL', '< 0.04', 'Blood (Serum)'),
(6, 'Thyroid Stimulating Hormone (TSH)', 'Endocrinology', 450, 'mIU/L', '0.4 - 4.0', 'Blood (Serum)'),
(7, 'C-Reactive Protein (CRP)', 'Immunology', 420, 'mg/L', '< 5.0', 'Blood (Serum)')
ON CONFLICT (name) DO NOTHING;

-- 10. Appointments, Admissions, Nursing Vitals, Surgeries, Prescriptions, Lab Tests, Billing
INSERT INTO public.appointments (id, appt_code, patient_id, doctor_id, appt_date, start_time, end_time, reason, status, created_by) VALUES
(1, 'APT-00001', 1, 1, CURRENT_DATE + 1, '09:30', '10:00', 'Annual cardiac preventive screening', 'Confirmed', 10),
(2, 'APT-00002', 2, 1, CURRENT_DATE, '10:00', '10:30', 'Blood pressure review', 'Completed', 6),
(3, 'APT-00003', 3, 7, CURRENT_DATE + 1, '10:20', '10:40', 'Diabetes HbA1c review', 'Pending', 6),
(4, 'APT-00004', 4, 2, CURRENT_DATE + 2, '11:00', '11:30', 'Post-angioplasty ECG follow-up', 'Confirmed', 6)
ON CONFLICT (appt_code) DO NOTHING;

INSERT INTO public.consultations (id, appointment_id, patient_id, doctor_id, symptoms, diagnosis, notes, follow_up_date) VALUES
(1, 2, 2, 1, 'Mild morning headache, occasional dizziness', 'Essential hypertension - controlled', 'Continue Amlodipine 5mg OD, reduce sodium intake.', CURRENT_DATE + 30)
ON CONFLICT (appointment_id) DO NOTHING;

INSERT INTO public.prescriptions (id, rx_code, patient_id, doctor_id, consultation_id, notes, status) VALUES
(1, 'RX-00001', 2, 1, 1, 'Take after breakfast with water', 'Pending'),
(2, 'RX-00002', 1, 7, NULL, 'Rescue inhaler + allergy care', 'Dispensed')
ON CONFLICT (rx_code) DO NOTHING;

INSERT INTO public.prescription_items (prescription_id, medicine_id, dosage, frequency, duration_days, quantity, instructions, dispensed_qty) VALUES
(1, 4, '5 mg', '1-0-0 (Once daily)', 30, 30, 'Morning after food', 0),
(1, 3, '20 mg', '0-0-1 (Bedtime)', 30, 30, 'Night after dinner', 0),
(2, 7, '2 puffs', 'SOS wheezing', 30, 1, 'Rinse mouth after use', 1)
ON CONFLICT DO NOTHING;

INSERT INTO public.lab_tests (id, test_code, patient_id, doctor_id, catalog_id, priority, status, clinical_notes) VALUES
(1, 'LAB-00001', 2, 1, 4, 'Routine', 'Completed', 'Annual lipid monitoring'),
(2, 'LAB-00002', 4, 1, 5, 'STAT', 'In Progress', 'Rule out acute myocardial injury'),
(3, 'LAB-00003', 3, 7, 3, 'Urgent', 'Requested', 'Quarterly glycaemic control check')
ON CONFLICT (test_code) DO NOTHING;

INSERT INTO public.lab_results (lab_test_id, result_value, unit, reference_range, is_abnormal, remarks, resulted_by) VALUES
(1, '188', 'mg/dL', 'Total < 200', false, 'Total cholesterol within optimal range; LDL 102 mg/dL.', 7)
ON CONFLICT (lab_test_id) DO NOTHING;

INSERT INTO public.admissions (id, adm_code, patient_id, doctor_id, bed_id, reason, status, admitted_by) VALUES
(1, 'ADM-00001', 4, 1, 10, 'Post-PCI cardiac telemetry monitoring', 'Admitted', 2),
(2, 'ADM-00002', 6, 5, 1, 'Right total knee arthroplasty recovery', 'Admitted', 2),
(3, 'ADM-00003', 2, 7, 5, 'Hypertensive urgency observation', 'Admitted', 2)
ON CONFLICT (adm_code) DO NOTHING;

INSERT INTO public.nursing_records (patient_id, admission_id, nurse_id, record_type, bp_systolic, bp_diastolic, temperature, pulse, spo2, notes) VALUES
(4, 1, 5, 'Vitals', 124, 78, 36.8, 72, 99, 'Normal sinus rhythm on telemetry, pain score 1/10.'),
(4, 1, 5, 'Vitals', 128, 80, 36.9, 75, 98, 'Stable after morning medications.'),
(6, 2, 5, 'Vitals', 132, 84, 37.1, 82, 97, 'Physiotherapy range-of-motion started.'),
(2, 3, 5, 'Vitals', 148, 92, 36.7, 88, 98, 'BP trending down following oral antihypertensive.')
ON CONFLICT DO NOTHING;

INSERT INTO public.surgeries (id, surgery_code, patient_id, surgeon_id, anaesthetist_id, procedure_name, operating_room, scheduled_start, duration_minutes, status, pre_op_notes, charge) VALUES
(1, 'SRG-00001', 6, 5, 8, 'Right Total Knee Arthroplasty (Follow-up Debridement)', 'OT-1 (Orthopaedic)', CURRENT_DATE + 1 + TIME '09:00', 120, 'Scheduled', 'NPO after midnight, 2 units PRBC cross-matched.', 65000),
(2, 'SRG-00002', 4, 1, 8, 'Coronary Angiography & Stent Check', 'Cath Lab 1', CURRENT_DATE + 2 + TIME '11:00', 90, 'Scheduled', 'Check renal function prior to contrast.', 42000)
ON CONFLICT (surgery_code) DO NOTHING;

INSERT INTO public.invoices (id, invoice_ref, patient_id, created_by, due_date, subtotal, discount, tax_percent, tax_amount, total, amount_paid, status, notes, is_demo) VALUES
(1, 'INV-00001', 2, 9, CURRENT_DATE + 7, 1600.00, 0, 5.00, 80.00, 1680.00, 1680.00, 'Paid', 'OPD consultation & lipid panel', true),
(2, 'INV-00002', 4, 9, CURRENT_DATE + 5, 18900.00, 500.00, 5.00, 920.00, 19320.00, 10000.00, 'Partially Paid', 'ICU telemetry advance & Troponin STAT', true)
ON CONFLICT (invoice_ref) DO NOTHING;

INSERT INTO public.invoice_items (invoice_id, item_type, description, quantity, unit_price, amount) VALUES
(1, 'Consultation', 'Cardiology Consultation - Dr. Ananya Sharma', 1, 900.00, 900.00),
(1, 'Laboratory', 'Lipid Profile (LAB-00001)', 1, 700.00, 700.00),
(2, 'Admission', 'ICU Telemetry Care (2 days)', 2, 9000.00, 18000.00),
(2, 'Laboratory', 'Troponin I STAT (LAB-00002)', 1, 900.00, 900.00)
ON CONFLICT DO NOTHING;

INSERT INTO public.payments (receipt_ref, invoice_id, amount, method, transaction_ref, received_by, note) VALUES
('RCT-00001', 1, 1680.00, 'UPI', 'UPI-AJH-998120', 9, 'Settled at front desk'),
('RCT-00002', 2, 10000.00, 'Card', 'CARD-AJH-441029', 9, 'ICU admission deposit')
ON CONFLICT (receipt_ref) DO NOTHING;

-- 11. Extra Modules Seed Data: Ambulances, Emergency Triage, Blood Bank, Telemedicine, Medical Equipment
INSERT INTO public.ambulances (id, vehicle_code, plate_number, ambulance_type, driver_name, paramedic_name, phone, status, current_zone) VALUES
(1, 'AMB-01', 'KA-01-G-4012', 'ALS (Cardiac ICU)', 'Mahesh Gowda', 'Ritu Verma (EMT-P)', '+91 98450 91101', 'Dispatched', 'Indiranagar 100ft Rd (ETA 4 min)'),
(2, 'AMB-02', 'KA-01-G-4088', 'BLS (Basic Life Support)', 'Santosh Kumar', 'Arjun Nair (EMT)', '+91 98450 91102', 'Available', 'Hospital Emergency Bay 1'),
(3, 'AMB-03', 'KA-01-G-4105', 'Neonatal', 'Vinay Shetty', 'Meera Das (NICU RN)', '+91 98450 91103', 'Available', 'Hospital Emergency Bay 2'),
(4, 'AMB-04', 'KA-01-G-4199', 'Air / Trauma', 'Prakash Rao', 'Vikram Sen (Paramedic)', '+91 98450 91104', 'Returning', 'Old Airport Rd Corridor')
ON CONFLICT (vehicle_code) DO NOTHING;

INSERT INTO public.emergency_cases (triage_code, patient_id, patient_name, age_gender, chief_complaint, esi_level, arrival_mode, ambulance_id, assigned_doctor, heart_rate, bp_reading, spo2, temperature, status, notes) VALUES
('ER-00001', 4, 'Karthik Shetty', '51Y / Male', 'Substernal chest tightness radiating to left arm', 1, 'Ambulance', 1, 8, 112, '154/96', 94, 37.0, 'Resuscitation', '12-lead ECG active, Troponin I STAT ordered.'),
('ER-00002', NULL, 'Rohan Kulkarni', '29Y / Male', 'Right ankle deformity after motorcycle fall', 3, 'Walk-In', NULL, 5, 92, '126/82', 99, 36.8, 'Under Observation', 'Analgesia administered, Ortho X-ray pending.'),
('ER-00003', 5, 'Ishita Banerjee', '10Y / Female', 'Acute bronchospasm & wheezing', 2, 'Ambulance', 4, 6, 118, '104/68', 92, 37.6, 'Triage', 'Nebulised salbutamol initiated in bay.')
ON CONFLICT (triage_code) DO NOTHING;

INSERT INTO public.blood_inventory (id, bag_code, blood_group, component, units_ml, donor_alias, expiry_date, status) VALUES
(1, 'BB-O-POS-101', 'O+', 'Packed RBC', 450, 'Donor #D8821', CURRENT_DATE + 25, 'Available'),
(2, 'BB-O-NEG-102', 'O-', 'Packed RBC', 450, 'Donor #D8834', CURRENT_DATE + 18, 'Available'),
(3, 'BB-A-POS-103', 'A+', 'Whole Blood', 450, 'Donor #D8849', CURRENT_DATE + 30, 'Available'),
(4, 'BB-B-POS-104', 'B+', 'Platelets', 300, 'Donor #D8855', CURRENT_DATE + 4, 'Available'),
(5, 'BB-AB-POS-105', 'AB+', 'Fresh Frozen Plasma', 250, 'Donor #D8860', CURRENT_DATE + 90, 'Available'),
(6, 'BB-B-NEG-106', 'B-', 'Packed RBC', 450, 'Donor #D8872', CURRENT_DATE + 21, 'Reserved')
ON CONFLICT (bag_code) DO NOTHING;

INSERT INTO public.blood_requests (request_code, patient_id, doctor_id, blood_group, component, units_needed, urgency, status, notes) VALUES
('BRQ-00001', 6, 5, 'B-', 'Packed RBC', 2, 'Urgent', 'Cross-Matched', 'Pre-operative standby for OT-1 knee revision'),
('BRQ-00002', 4, 1, 'AB+', 'Fresh Frozen Plasma', 1, 'STAT', 'Pending', 'Coagulation support standby')
ON CONFLICT (request_code) DO NOTHING;

INSERT INTO public.telemedicine_sessions (room_code, appointment_id, patient_id, doctor_id, scheduled_at, status, chief_note) VALUES
('TELE-AJH-801', 1, 1, 1, CURRENT_DATE + 1 + TIME '09:30', 'Waiting', 'Preventive lipid & ECG review over encrypted HD video'),
('TELE-AJH-802', 3, 3, 7, CURRENT_DATE + 1 + TIME '10:20', 'Waiting', 'Quarterly HbA1c insulin titration consultation')
ON CONFLICT (room_code) DO NOTHING;

INSERT INTO public.medical_equipment (asset_code, name, category, department_id, ward_id, manufacturer, status, last_calibrated, next_service) VALUES
('EQ-MRI-01', '1.5T Cardiac MRI Scanner', 'Radiology & Imaging', 1, NULL, 'Siemens Healthineers', 'Operational', CURRENT_DATE - 30, CURRENT_DATE + 150),
('EQ-VENT-04', 'Puritan Bennett 980 ICU Ventilator', 'Life Support', 8, 4, 'Medtronic', 'In Use', CURRENT_DATE - 15, CURRENT_DATE + 75),
('EQ-DEFIB-02', 'Biphasic Defibrillator & Telemetry', 'Cardiac Emergency', 8, 5, 'Philips Healthcare', 'Operational', CURRENT_DATE - 20, CURRENT_DATE + 160),
('EQ-LAB-09', 'Cobas Automated Immunoassay Analyzer', 'Diagnostics', 6, NULL, 'Roche Diagnostics', 'Calibration Due', CURRENT_DATE - 88, CURRENT_DATE + 2)
ON CONFLICT (asset_code) DO NOTHING;

-- 12. Hospital Info
INSERT INTO public.hospital_info (key, value, section, label) VALUES
('hospital_name', 'AJ Multispeciality Hospital', 'general', 'Hospital name'),
('tagline', 'Care that feels as advanced as it is human', 'general', 'Tagline'),
('welcome_message', 'Welcome to AJ Multispeciality Hospital — a modern cloud-connected clinical platform uniting 3D diagnostics, real-time vitals telemetry, automated pharmacy safety, and patient-first care.', 'general', 'Welcome message'),
('address', '100 Healthcare Innovation Corridor, Bengaluru, Karnataka 560001 (Demonstration)', 'contact', 'Address'),
('phone', '+91 80 0000 0000', 'contact', 'Phone'),
('emergency_phone', '+91 80 0000 0911', 'contact', 'Emergency phone'),
('email', 'contact@aj-hospital.example', 'contact', 'Email'),
('hours', E'OPD (Mon-Sat) | 09:00 - 17:30\nOPD (Sunday) | 10:00 - 12:00\nEmergency & Trauma | 24 x 7', 'contact', 'Operating hours'),
('story', 'AJ Multispeciality Hospital demonstrates a unified cloud-native Hospital Information System where emergency triage, clinicians, diagnostics, pharmacy, blood bank, and billing collaborate seamlessly.', 'about', 'Our story'),
('vision', 'To make connected digital healthcare safer, faster, and deeply transparent for patients and care teams.', 'about', 'Vision'),
('mission', 'Deliver accurate clinical telemetry, zero-conflict scheduling, and safe medication dispensing on a resilient cloud platform.', 'about', 'Mission'),
('highlights', E'24x7 | Emergency & ALS Dispatch\n10 | Role-Based Clinical Portals\nFEFO | Automated Batch Safety\nLive | ECG & Vitals Telemetry', 'home', 'Home highlights')
ON CONFLICT (key) DO NOTHING;

-- 13. Counters & Identity Sequence Sync
INSERT INTO public.counters (name, value) VALUES
('patient', 6), ('appointment', 4), ('prescription', 2), ('lab', 3), ('admission', 3), ('surgery', 2), ('invoice', 2), ('receipt', 2), ('emergency', 3), ('blood_request', 2)
ON CONFLICT (name) DO UPDATE SET value = GREATEST(public.counters.value, EXCLUDED.value);

SELECT setval(pg_get_serial_sequence('public.roles', 'id'), COALESCE((SELECT MAX(id) FROM public.roles), 1));
SELECT setval(pg_get_serial_sequence('public.departments', 'id'), COALESCE((SELECT MAX(id) FROM public.departments), 1));
SELECT setval(pg_get_serial_sequence('public.users', 'id'), COALESCE((SELECT MAX(id) FROM public.users), 1));
SELECT setval(pg_get_serial_sequence('public.doctors', 'id'), COALESCE((SELECT MAX(id) FROM public.doctors), 1));
SELECT setval(pg_get_serial_sequence('public.patients', 'id'), COALESCE((SELECT MAX(id) FROM public.patients), 1));
SELECT setval(pg_get_serial_sequence('public.wards', 'id'), COALESCE((SELECT MAX(id) FROM public.wards), 1));
SELECT setval(pg_get_serial_sequence('public.beds', 'id'), COALESCE((SELECT MAX(id) FROM public.beds), 1));
SELECT setval(pg_get_serial_sequence('public.medicines', 'id'), COALESCE((SELECT MAX(id) FROM public.medicines), 1));
SELECT setval(pg_get_serial_sequence('public.lab_catalog', 'id'), COALESCE((SELECT MAX(id) FROM public.lab_catalog), 1));
SELECT setval(pg_get_serial_sequence('public.appointments', 'id'), COALESCE((SELECT MAX(id) FROM public.appointments), 1));
SELECT setval(pg_get_serial_sequence('public.consultations', 'id'), COALESCE((SELECT MAX(id) FROM public.consultations), 1));
SELECT setval(pg_get_serial_sequence('public.prescriptions', 'id'), COALESCE((SELECT MAX(id) FROM public.prescriptions), 1));
SELECT setval(pg_get_serial_sequence('public.lab_tests', 'id'), COALESCE((SELECT MAX(id) FROM public.lab_tests), 1));
SELECT setval(pg_get_serial_sequence('public.admissions', 'id'), COALESCE((SELECT MAX(id) FROM public.admissions), 1));
SELECT setval(pg_get_serial_sequence('public.surgeries', 'id'), COALESCE((SELECT MAX(id) FROM public.surgeries), 1));
SELECT setval(pg_get_serial_sequence('public.invoices', 'id'), COALESCE((SELECT MAX(id) FROM public.invoices), 1));
SELECT setval(pg_get_serial_sequence('public.ambulances', 'id'), COALESCE((SELECT MAX(id) FROM public.ambulances), 1));
SELECT setval(pg_get_serial_sequence('public.blood_inventory', 'id'), COALESCE((SELECT MAX(id) FROM public.blood_inventory), 1));
