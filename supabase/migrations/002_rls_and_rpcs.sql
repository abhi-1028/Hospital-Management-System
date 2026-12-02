-- AJ Multispeciality Hospital - Row Level Security, Helper Functions, and Transactional RPCs for Supabase

-- ------------------------------------------------------------------ helper functions
CREATE OR REPLACE FUNCTION public.current_app_user_id()
RETURNS bigint
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT id FROM public.users WHERE auth_user_id = auth.uid() AND is_active = true LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_app_role()
RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT r.slug
  FROM public.users u
  JOIN public.roles r ON r.id = u.role_id
  WHERE u.auth_user_id = auth.uid() AND u.is_active = true
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_patient_id()
RETURNS bigint
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT p.id
  FROM public.patients p
  JOIN public.users u ON u.id = p.user_id
  WHERE u.auth_user_id = auth.uid()
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.current_doctor_id()
RETURNS bigint
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT d.id
  FROM public.doctors d
  JOIN public.users u ON u.id = d.user_id
  WHERE u.auth_user_id = auth.uid()
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.has_permission(p_code text)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.users u
    JOIN public.role_permissions rp ON rp.role_id = u.role_id
    JOIN public.permissions p ON p.id = rp.permission_id
    WHERE u.auth_user_id = auth.uid()
      AND u.is_active = true
      AND p.code = p_code
  );
$$;

CREATE OR REPLACE FUNCTION public.next_code(p_prefix text, p_counter text, p_width integer DEFAULT 5)
RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_val integer;
BEGIN
  INSERT INTO public.counters(name, value)
  VALUES (p_counter, 1)
  ON CONFLICT (name) DO UPDATE SET value = public.counters.value + 1
  RETURNING value INTO v_val;

  RETURN p_prefix || '-' || lpad(v_val::text, p_width, '0');
END;
$$;

CREATE OR REPLACE FUNCTION public.write_audit(p_action text, p_entity text, p_entity_id text, p_detail text)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.audit_log(user_id, action, entity, entity_id, detail)
  VALUES (public.current_app_user_id(), p_action, p_entity, p_entity_id, p_detail);
END;
$$;

CREATE OR REPLACE FUNCTION public.send_notification(p_user_id bigint, p_title text, p_message text, p_link text DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF p_user_id IS NOT NULL THEN
    INSERT INTO public.notifications(user_id, title, message, link)
    VALUES (p_user_id, p_title, p_message, p_link);
  END IF;
END;
$$;

-- ------------------------------------------------------------------ Transactional Business RPCs

-- 1. Available appointment slots (publicly callable for booking preview)
CREATE OR REPLACE FUNCTION public.rpc_get_available_slots(p_doctor_id bigint, p_date date)
RETURNS TABLE(start_time text, end_time text, is_free boolean)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_slot_mins integer;
  v_weekday integer;
  v_win record;
  v_cur time;
  v_end time;
  v_win_end time;
  v_start_str text;
  v_end_str text;
  v_is_past boolean;
  v_has_appt boolean;
  v_has_surgery boolean;
BEGIN
  SELECT slot_minutes INTO v_slot_mins FROM public.doctors WHERE id = p_doctor_id AND is_active = true;
  IF v_slot_mins IS NULL THEN
    RETURN;
  END IF;

  -- Postgres ISODOW: Monday=1..Sunday=7 -> subtract 1 for Monday=0..Sunday=6
  v_weekday := EXTRACT(ISODOW FROM p_date)::integer - 1;

  FOR v_win IN
    SELECT da.start_time, da.end_time
    FROM public.doctor_availability da
    WHERE da.doctor_id = p_doctor_id AND da.weekday = v_weekday
    ORDER BY da.start_time
  LOOP
    v_cur := v_win.start_time::time;
    v_win_end := v_win.end_time::time;
    WHILE (v_cur + make_interval(mins := v_slot_mins)) <= v_win_end LOOP
      v_end := v_cur + make_interval(mins := v_slot_mins);
      v_start_str := to_char(v_cur, 'HH24:MI');
      v_end_str := to_char(v_end, 'HH24:MI');

      v_is_past := (p_date < CURRENT_DATE) OR (p_date = CURRENT_DATE AND v_cur <= LOCALTIME);

      SELECT EXISTS(
        SELECT 1 FROM public.appointments a
        WHERE a.doctor_id = p_doctor_id
          AND a.appt_date = p_date
          AND a.status IN ('Pending','Confirmed')
          AND a.start_time < v_end_str
          AND a.end_time > v_start_str
      ) INTO v_has_appt;

      SELECT EXISTS(
        SELECT 1 FROM public.surgeries s
        WHERE (s.surgeon_id = p_doctor_id OR s.anaesthetist_id = p_doctor_id)
          AND s.status IN ('Scheduled','In Progress')
          AND s.scheduled_start < ((p_date::text || ' ' || v_end_str || ':00')::timestamptz)
          AND (s.scheduled_start + make_interval(mins := s.duration_minutes)) > ((p_date::text || ' ' || v_start_str || ':00')::timestamptz)
      ) INTO v_has_surgery;

      start_time := v_start_str;
      end_time := v_end_str;
      is_free := NOT (v_is_past OR v_has_appt OR v_has_surgery);
      RETURN NEXT;

      v_cur := v_end;
    END LOOP;
  END LOOP;
END;
$$;

-- 2. Atomic Appointment Booking (no double-booking)
CREATE OR REPLACE FUNCTION public.rpc_book_appointment(
  p_patient_id bigint,
  p_doctor_id bigint,
  p_appt_date date,
  p_start_time text,
  p_reason text DEFAULT '',
  p_auto_confirm boolean DEFAULT false
)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_user_id bigint := public.current_app_user_id();
  v_role text := public.current_app_role();
  v_doc record;
  v_pat record;
  v_end_time text;
  v_weekday integer;
  v_inside boolean;
  v_status text;
  v_code text;
  v_appt_id bigint;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;
  IF v_role = 'patient' THEN
    IF p_patient_id <> public.current_patient_id() THEN
      RAISE EXCEPTION 'Patients can only book for themselves';
    END IF;
  ELSIF NOT public.has_permission('appointments.book') THEN
    RAISE EXCEPTION 'Permission denied';
  END IF;

  SELECT * INTO v_doc FROM public.doctors WHERE id = p_doctor_id AND is_active = true FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Select a valid active doctor';
  END IF;
  SELECT * INTO v_pat FROM public.patients WHERE id = p_patient_id AND is_active = true;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Select a valid active patient';
  END IF;

  IF p_appt_date < CURRENT_DATE THEN
    RAISE EXCEPTION 'Appointments cannot be booked in the past';
  END IF;
  IF p_appt_date > CURRENT_DATE + 120 THEN
    RAISE EXCEPTION 'Appointments can only be booked up to 120 days ahead';
  END IF;
  IF p_appt_date = CURRENT_DATE AND p_start_time::time <= LOCALTIME THEN
    RAISE EXCEPTION 'That time slot has already passed today';
  END IF;

  v_end_time := to_char(p_start_time::time + make_interval(mins := v_doc.slot_minutes), 'HH24:MI');
  v_weekday := EXTRACT(ISODOW FROM p_appt_date)::integer - 1;

  SELECT EXISTS(
    SELECT 1 FROM public.doctor_availability da
    WHERE da.doctor_id = p_doctor_id AND da.weekday = v_weekday
      AND da.start_time <= p_start_time AND da.end_time >= v_end_time
  ) INTO v_inside;
  IF NOT v_inside THEN
    RAISE EXCEPTION 'The doctor is not available at that day/time';
  END IF;

  IF EXISTS(
    SELECT 1 FROM public.appointments a
    WHERE a.doctor_id = p_doctor_id AND a.appt_date = p_appt_date
      AND a.status IN ('Pending','Confirmed')
      AND a.start_time < v_end_time AND a.end_time > p_start_time
  ) THEN
    RAISE EXCEPTION 'Doctor already has an appointment in that time slot';
  END IF;

  IF EXISTS(
    SELECT 1 FROM public.surgeries s
    WHERE (s.surgeon_id = p_doctor_id OR s.anaesthetist_id = p_doctor_id)
      AND s.status IN ('Scheduled','In Progress')
      AND s.scheduled_start < ((p_appt_date::text || ' ' || v_end_time || ':00')::timestamptz)
      AND (s.scheduled_start + make_interval(mins := s.duration_minutes)) > ((p_appt_date::text || ' ' || p_start_time || ':00')::timestamptz)
  ) THEN
    RAISE EXCEPTION 'Doctor has a scheduled surgery overlapping this time slot';
  END IF;

  IF EXISTS(
    SELECT 1 FROM public.appointments a
    WHERE a.patient_id = p_patient_id AND a.appt_date = p_appt_date
      AND a.status IN ('Pending','Confirmed')
      AND a.start_time < v_end_time AND a.end_time > p_start_time
  ) THEN
    RAISE EXCEPTION 'Patient already has another overlapping appointment';
  END IF;

  v_status := CASE WHEN p_auto_confirm AND v_role <> 'patient' THEN 'Confirmed' ELSE 'Pending' END;
  v_code := public.next_code('APT', 'appointment', 5);

  INSERT INTO public.appointments(appt_code, patient_id, doctor_id, appt_date, start_time, end_time, reason, status, created_by)
  VALUES (v_code, p_patient_id, p_doctor_id, p_appt_date, p_start_time, v_end_time, left(coalesce(p_reason, ''), 300), v_status, v_user_id)
  RETURNING id INTO v_appt_id;

  PERFORM public.write_audit('appointment.book', 'appointment', v_appt_id::text, v_code || ' ' || p_appt_date || ' ' || p_start_time);
  PERFORM public.send_notification(v_doc.user_id, 'New appointment', v_code || ' on ' || p_appt_date || ' at ' || p_start_time, '/appointments');
  IF v_pat.user_id IS NOT NULL THEN
    PERFORM public.send_notification(v_pat.user_id, 'Appointment ' || lower(v_status), v_code || ' on ' || p_appt_date || ' at ' || p_start_time, '/appointments');
  END IF;

  RETURN jsonb_build_object('id', v_appt_id, 'appt_code', v_code, 'status', v_status);
END;
$$;

-- 3. Atomic Pharmacy Dispensing (FEFO, all-or-nothing, excludes expired batches)
CREATE OR REPLACE FUNCTION public.rpc_dispense_prescription(p_rx_id bigint)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_user_id bigint := public.current_app_user_id();
  v_rx record;
  v_item record;
  v_batch record;
  v_needed integer;
  v_avail integer;
  v_rem integer;
  v_take integer;
  v_pat_user bigint;
BEGIN
  IF NOT public.has_permission('pharmacy.dispense') THEN
    RAISE EXCEPTION 'Permission denied: pharmacy.dispense required';
  END IF;

  SELECT * INTO v_rx FROM public.prescriptions WHERE id = p_rx_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Prescription not found'; END IF;
  IF v_rx.status <> 'Pending' THEN
    RAISE EXCEPTION 'Prescription is already %', lower(v_rx.status);
  END IF;

  -- Check every item first (all-or-nothing)
  FOR v_item IN
    SELECT pi.*, m.name AS med_name
    FROM public.prescription_items pi
    JOIN public.medicines m ON m.id = pi.medicine_id
    WHERE pi.prescription_id = p_rx_id
  LOOP
    v_needed := v_item.quantity - v_item.dispensed_qty;
    IF v_needed > 0 THEN
      SELECT COALESCE(SUM(quantity), 0) INTO v_avail
      FROM public.pharmacy_inventory
      WHERE medicine_id = v_item.medicine_id
        AND quantity > 0
        AND expiry_date >= CURRENT_DATE;

      IF v_avail < v_needed THEN
        RAISE EXCEPTION 'Insufficient unexpired stock for %: need %, available %', v_item.med_name, v_needed, v_avail;
      END IF;
    END IF;
  END LOOP;

  -- Deduct FEFO
  FOR v_item IN
    SELECT * FROM public.prescription_items WHERE prescription_id = p_rx_id
  LOOP
    v_rem := v_item.quantity - v_item.dispensed_qty;
    IF v_rem > 0 THEN
      FOR v_batch IN
        SELECT * FROM public.pharmacy_inventory
        WHERE medicine_id = v_item.medicine_id
          AND quantity > 0
          AND expiry_date >= CURRENT_DATE
        ORDER BY expiry_date ASC, id ASC
        FOR UPDATE
      LOOP
        EXIT WHEN v_rem <= 0;
        v_take := LEAST(v_rem, v_batch.quantity);
        UPDATE public.pharmacy_inventory SET quantity = quantity - v_take WHERE id = v_batch.id;
        INSERT INTO public.stock_log(medicine_id, inventory_id, change_qty, reason, prescription_item_id, user_id)
        VALUES (v_item.medicine_id, v_batch.id, -v_take, 'Dispensed against ' || v_rx.rx_code || ' (batch ' || v_batch.batch_no || ')', v_item.id, v_user_id);
        v_rem := v_rem - v_take;
      END LOOP;

      UPDATE public.prescription_items SET dispensed_qty = quantity WHERE id = v_item.id;
    END IF;
  END LOOP;

  UPDATE public.prescriptions SET status = 'Dispensed', dispensed_at = now(), dispensed_by = v_user_id WHERE id = p_rx_id;
  PERFORM public.write_audit('pharmacy.dispense', 'prescription', p_rx_id::text, v_rx.rx_code);

  SELECT user_id INTO v_pat_user FROM public.patients WHERE id = v_rx.patient_id;
  PERFORM public.send_notification(v_pat_user, 'Medicines dispensed', v_rx.rx_code || ' has been dispensed by pharmacy.', '/pharmacy');

  RETURN jsonb_build_object('rx_code', v_rx.rx_code, 'status', 'Dispensed');
END;
$$;

-- 4. Atomic Ward Admission, Transfer, and Discharge
CREATE OR REPLACE FUNCTION public.rpc_admit_patient(
  p_patient_id bigint,
  p_doctor_id bigint,
  p_bed_id bigint,
  p_reason text
)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_user_id bigint := public.current_app_user_id();
  v_bed record;
  v_code text;
  v_adm_id bigint;
  v_pat_user bigint;
BEGIN
  IF NOT public.has_permission('admissions.manage') THEN
    RAISE EXCEPTION 'Permission denied';
  END IF;

  SELECT * INTO v_bed FROM public.beds WHERE id = p_bed_id FOR UPDATE;
  IF NOT FOUND OR v_bed.status <> 'Available' THEN
    RAISE EXCEPTION 'Selected bed is not available';
  END IF;

  IF EXISTS(SELECT 1 FROM public.admissions WHERE patient_id = p_patient_id AND status = 'Admitted') THEN
    RAISE EXCEPTION 'Patient already has an active admission';
  END IF;

  v_code := public.next_code('ADM', 'admission', 5);
  INSERT INTO public.admissions(adm_code, patient_id, doctor_id, bed_id, reason, admitted_by)
  VALUES (v_code, p_patient_id, p_doctor_id, p_bed_id, p_reason, v_user_id)
  RETURNING id INTO v_adm_id;

  UPDATE public.beds SET status = 'Occupied' WHERE id = p_bed_id;
  PERFORM public.write_audit('admission.admit', 'admission', v_adm_id::text, v_code);

  SELECT user_id INTO v_pat_user FROM public.patients WHERE id = p_patient_id;
  PERFORM public.send_notification(v_pat_user, 'Hospital admission recorded', 'Admission ' || v_code || ' assigned.', '/admissions');

  RETURN jsonb_build_object('id', v_adm_id, 'adm_code', v_code);
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_transfer_patient(p_admission_id bigint, p_new_bed_id bigint)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_user_id bigint := public.current_app_user_id();
  v_adm record;
  v_new_bed record;
BEGIN
  IF NOT public.has_permission('admissions.manage') THEN
    RAISE EXCEPTION 'Permission denied';
  END IF;
  SELECT * INTO v_adm FROM public.admissions WHERE id = p_admission_id FOR UPDATE;
  IF NOT FOUND OR v_adm.status <> 'Admitted' THEN
    RAISE EXCEPTION 'Only active admissions can be transferred';
  END IF;
  IF v_adm.bed_id = p_new_bed_id THEN
    RAISE EXCEPTION 'Patient is already in that bed';
  END IF;

  SELECT * INTO v_new_bed FROM public.beds WHERE id = p_new_bed_id FOR UPDATE;
  IF NOT FOUND OR v_new_bed.status <> 'Available' THEN
    RAISE EXCEPTION 'Target bed is not available';
  END IF;

  UPDATE public.beds SET status = 'Available' WHERE id = v_adm.bed_id;
  UPDATE public.admissions SET bed_id = p_new_bed_id WHERE id = p_admission_id;
  UPDATE public.beds SET status = 'Occupied' WHERE id = p_new_bed_id;
  INSERT INTO public.bed_transfers(admission_id, from_bed_id, to_bed_id, transferred_by)
  VALUES (p_admission_id, v_adm.bed_id, p_new_bed_id, v_user_id);

  PERFORM public.write_audit('admission.transfer', 'admission', p_admission_id::text, 'bed ' || v_adm.bed_id || ' -> ' || p_new_bed_id);
  RETURN jsonb_build_object('admission_id', p_admission_id, 'new_bed_id', p_new_bed_id);
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_discharge_patient(p_admission_id bigint, p_summary text)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_adm record;
BEGIN
  IF NOT public.has_permission('admissions.manage') THEN
    RAISE EXCEPTION 'Permission denied';
  END IF;
  SELECT * INTO v_adm FROM public.admissions WHERE id = p_admission_id FOR UPDATE;
  IF NOT FOUND OR v_adm.status <> 'Admitted' THEN
    RAISE EXCEPTION 'Admission is not active';
  END IF;

  UPDATE public.admissions
  SET status = 'Discharged', discharged_at = now(), discharge_summary = p_summary
  WHERE id = p_admission_id;

  UPDATE public.beds SET status = 'Available' WHERE id = v_adm.bed_id;
  PERFORM public.write_audit('admission.discharge', 'admission', p_admission_id::text, v_adm.adm_code);
  RETURN jsonb_build_object('adm_code', v_adm.adm_code, 'status', 'Discharged');
END;
$$;

-- 5. Atomic Billing & Simulated Payment RPCs
CREATE OR REPLACE FUNCTION public.rpc_record_payment(
  p_invoice_id bigint,
  p_amount numeric,
  p_method text,
  p_tx_ref text DEFAULT NULL,
  p_note text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_user_id bigint := public.current_app_user_id();
  v_inv record;
  v_balance numeric(12,2);
  v_paid numeric(12,2);
  v_status text;
  v_receipt text;
  v_pid bigint;
  v_pat_user bigint;
BEGIN
  IF NOT public.has_permission('billing.manage') THEN
    RAISE EXCEPTION 'Permission denied';
  END IF;
  IF p_amount <= 0 THEN RAISE EXCEPTION 'Payment amount must be positive'; END IF;

  SELECT * INTO v_inv FROM public.invoices WHERE id = p_invoice_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Invoice not found'; END IF;
  IF v_inv.status = 'Cancelled' THEN RAISE EXCEPTION 'Cancelled invoices cannot receive payments'; END IF;

  v_balance := ROUND(v_inv.total - v_inv.amount_paid, 2);
  IF v_balance <= 0.005 THEN RAISE EXCEPTION 'Invoice is already fully paid'; END IF;
  IF p_amount > v_balance + 0.005 THEN RAISE EXCEPTION 'Payment exceeds outstanding balance'; END IF;

  v_receipt := public.next_code('RCT', 'receipt', 5);
  INSERT INTO public.payments(receipt_ref, invoice_id, amount, method, transaction_ref, received_by, note)
  VALUES (v_receipt, p_invoice_id, p_amount, p_method, p_tx_ref, v_user_id, p_note)
  RETURNING id INTO v_pid;

  v_paid := ROUND(v_inv.amount_paid + p_amount, 2);
  v_status := CASE WHEN v_paid >= v_inv.total - 0.005 THEN 'Paid' ELSE 'Partially Paid' END;
  UPDATE public.invoices SET amount_paid = v_paid, status = v_status WHERE id = p_invoice_id;

  PERFORM public.write_audit('payment.record', 'invoice', p_invoice_id::text, v_receipt || ' ' || p_amount || ' ' || p_method);
  SELECT user_id INTO v_pat_user FROM public.patients WHERE id = v_inv.patient_id;
  PERFORM public.send_notification(v_pat_user, 'Payment received', v_receipt || ': INR ' || p_amount || ' towards ' || v_inv.invoice_ref, '/billing');

  RETURN jsonb_build_object('id', v_pid, 'receipt_ref', v_receipt, 'invoice_status', v_status);
END;
$$;

-- 6. Blood Bank Atomic Issue RPC
CREATE OR REPLACE FUNCTION public.rpc_issue_blood_unit(p_request_id bigint, p_bag_id bigint)
RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_req record;
  v_bag record;
BEGIN
  IF public.current_app_role() NOT IN ('super_admin', 'lab_technician', 'doctor', 'ward_manager') THEN
    RAISE EXCEPTION 'Permission denied';
  END IF;

  SELECT * INTO v_req FROM public.blood_requests WHERE id = p_request_id FOR UPDATE;
  IF NOT FOUND OR v_req.status IN ('Issued','Cancelled') THEN
    RAISE EXCEPTION 'Blood request is not open';
  END IF;

  SELECT * INTO v_bag FROM public.blood_inventory WHERE id = p_bag_id FOR UPDATE;
  IF NOT FOUND OR v_bag.status <> 'Available' OR v_bag.expiry_date < CURRENT_DATE THEN
    RAISE EXCEPTION 'Blood bag is not available or expired';
  END IF;
  IF v_bag.blood_group <> v_req.blood_group THEN
    RAISE EXCEPTION 'Blood group mismatch (% vs %)', v_bag.blood_group, v_req.blood_group;
  END IF;

  UPDATE public.blood_inventory SET status = 'Issued' WHERE id = p_bag_id;
  UPDATE public.blood_requests SET status = 'Issued', issued_bag_id = p_bag_id WHERE id = p_request_id;
  PERFORM public.write_audit('blood.issue', 'blood_request', p_request_id::text, v_bag.bag_code);

  RETURN jsonb_build_object('request_code', v_req.request_code, 'bag_code', v_bag.bag_code);
END;
$$;

-- ------------------------------------------------------------------ Row Level Security (RLS)
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoice_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consultations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pharmacy_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prescription_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lab_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lab_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lab_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.beds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bed_transfers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nurse_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nursing_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.surgeries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ambulances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.emergency_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blood_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blood_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.telemedicine_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medical_equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hospital_info ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

-- Public-readable catalog & hospital info
CREATE POLICY "Public read hospital_info" ON public.hospital_info FOR SELECT USING (true);
CREATE POLICY "Public read departments" ON public.departments FOR SELECT USING (true);
CREATE POLICY "Public read public doctors" ON public.doctors FOR SELECT USING (is_public = true OR auth.role() = 'authenticated');
CREATE POLICY "Public read doctor availability" ON public.doctor_availability FOR SELECT USING (true);
CREATE POLICY "Public read roles" ON public.roles FOR SELECT USING (true);
CREATE POLICY "Public read permissions" ON public.permissions FOR SELECT USING (true);
CREATE POLICY "Public read role_permissions" ON public.role_permissions FOR SELECT USING (true);
CREATE POLICY "Public read wards summary" ON public.wards FOR SELECT USING (true);
CREATE POLICY "Public read beds summary" ON public.beds FOR SELECT USING (true);
CREATE POLICY "Public insert contact_messages" ON public.contact_messages FOR INSERT WITH CHECK (true);

-- Authenticated staff/user policies
CREATE POLICY "Users read directory or self" ON public.users FOR SELECT TO authenticated USING (true);
CREATE POLICY "Super admin manage users" ON public.users FOR ALL TO authenticated USING (public.has_permission('users.manage'));
CREATE POLICY "Staff profiles read" ON public.staff_profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin update hospital_info" ON public.hospital_info FOR ALL TO authenticated USING (public.has_permission('settings.manage'));
CREATE POLICY "Admin manage departments" ON public.departments FOR ALL TO authenticated USING (public.has_permission('departments.manage'));
CREATE POLICY "Admin manage roles" ON public.role_permissions FOR ALL TO authenticated USING (public.has_permission('roles.manage'));
CREATE POLICY "Admin read contact_messages" ON public.contact_messages FOR ALL TO authenticated USING (public.has_permission('messages.view'));
CREATE POLICY "Admin read audit_log" ON public.audit_log FOR SELECT TO authenticated USING (public.has_permission('audit.view'));

-- Notifications: users read/update their own
CREATE POLICY "Own notifications select" ON public.notifications FOR SELECT TO authenticated USING (user_id = public.current_app_user_id());
CREATE POLICY "Own notifications update" ON public.notifications FOR UPDATE TO authenticated USING (user_id = public.current_app_user_id());

-- Patients: staff with patients.view OR self
CREATE POLICY "Patients select" ON public.patients FOR SELECT TO authenticated
  USING (public.has_permission('patients.view') OR user_id = public.current_app_user_id());
CREATE POLICY "Patients insert" ON public.patients FOR INSERT TO authenticated
  WITH CHECK (public.has_permission('patients.create'));
CREATE POLICY "Patients update" ON public.patients FOR UPDATE TO authenticated
  USING (public.has_permission('patients.edit') OR user_id = public.current_app_user_id());

-- Appointments & Consultations
CREATE POLICY "Appointments select" ON public.appointments FOR SELECT TO authenticated
  USING (public.has_permission('appointments.view') OR patient_id = public.current_patient_id());
CREATE POLICY "Appointments update" ON public.appointments FOR UPDATE TO authenticated
  USING (public.has_permission('appointments.manage') OR patient_id = public.current_patient_id());
CREATE POLICY "Consultations select" ON public.consultations FOR SELECT TO authenticated
  USING (public.has_permission('patients.clinical') OR patient_id = public.current_patient_id());
CREATE POLICY "Consultations write" ON public.consultations FOR ALL TO authenticated
  USING (public.has_permission('consultations.manage'));

-- Pharmacy
CREATE POLICY "Medicines read" ON public.medicines FOR SELECT TO authenticated USING (true);
CREATE POLICY "Medicines write" ON public.medicines FOR ALL TO authenticated USING (public.has_permission('pharmacy.manage'));
CREATE POLICY "Inventory read" ON public.pharmacy_inventory FOR SELECT TO authenticated USING (public.has_permission('pharmacy.view') OR public.has_permission('prescriptions.write'));
CREATE POLICY "Inventory write" ON public.pharmacy_inventory FOR ALL TO authenticated USING (public.has_permission('pharmacy.manage'));
CREATE POLICY "Stock log read" ON public.stock_log FOR SELECT TO authenticated USING (public.has_permission('pharmacy.view'));
CREATE POLICY "Prescriptions select" ON public.prescriptions FOR SELECT TO authenticated
  USING (public.has_permission('prescriptions.view') OR patient_id = public.current_patient_id());
CREATE POLICY "Prescriptions write" ON public.prescriptions FOR ALL TO authenticated USING (public.has_permission('prescriptions.write'));
CREATE POLICY "Prescription items select" ON public.prescription_items FOR SELECT TO authenticated USING (true);
CREATE POLICY "Prescription items write" ON public.prescription_items FOR ALL TO authenticated USING (public.has_permission('prescriptions.write'));

-- Lab
CREATE POLICY "Lab catalog read" ON public.lab_catalog FOR SELECT TO authenticated USING (true);
CREATE POLICY "Lab catalog write" ON public.lab_catalog FOR ALL TO authenticated USING (public.has_permission('lab.process'));
CREATE POLICY "Lab tests select" ON public.lab_tests FOR SELECT TO authenticated
  USING (public.has_permission('lab.view') OR patient_id = public.current_patient_id());
CREATE POLICY "Lab tests write" ON public.lab_tests FOR ALL TO authenticated
  USING (public.has_permission('lab.request') OR public.has_permission('lab.process'));
CREATE POLICY "Lab results select" ON public.lab_results FOR SELECT TO authenticated USING (true);
CREATE POLICY "Lab results write" ON public.lab_results FOR ALL TO authenticated USING (public.has_permission('lab.process'));

-- Wards, Admissions, Nursing, Surgery
CREATE POLICY "Wards write" ON public.wards FOR ALL TO authenticated USING (public.has_permission('wards.manage'));
CREATE POLICY "Beds write" ON public.beds FOR ALL TO authenticated USING (public.has_permission('wards.manage') OR public.has_permission('admissions.manage'));
CREATE POLICY "Admissions select" ON public.admissions FOR SELECT TO authenticated
  USING (public.has_permission('admissions.view') OR patient_id = public.current_patient_id());
CREATE POLICY "Bed transfers select" ON public.bed_transfers FOR SELECT TO authenticated USING (public.has_permission('admissions.view'));
CREATE POLICY "Nurse assignments read" ON public.nurse_assignments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Nursing records select" ON public.nursing_records FOR SELECT TO authenticated
  USING (public.has_permission('nursing.view') OR patient_id = public.current_patient_id());
CREATE POLICY "Nursing records write" ON public.nursing_records FOR ALL TO authenticated USING (public.has_permission('nursing.record'));
CREATE POLICY "Surgeries select" ON public.surgeries FOR SELECT TO authenticated
  USING (public.has_permission('surgery.view') OR patient_id = public.current_patient_id());
CREATE POLICY "Surgeries write" ON public.surgeries FOR ALL TO authenticated USING (public.has_permission('surgery.manage'));

-- Billing
CREATE POLICY "Invoices select" ON public.invoices FOR SELECT TO authenticated
  USING (public.has_permission('billing.view') OR patient_id = public.current_patient_id());
CREATE POLICY "Invoices write" ON public.invoices FOR ALL TO authenticated USING (public.has_permission('billing.manage'));
CREATE POLICY "Invoice items select" ON public.invoice_items FOR SELECT TO authenticated USING (true);
CREATE POLICY "Invoice items write" ON public.invoice_items FOR ALL TO authenticated USING (public.has_permission('billing.manage'));
CREATE POLICY "Payments select" ON public.payments FOR SELECT TO authenticated
  USING (public.has_permission('billing.view') OR EXISTS(SELECT 1 FROM public.invoices i WHERE i.id = invoice_id AND i.patient_id = public.current_patient_id()));

-- Extra modules (Emergency, Blood Bank, Telemedicine, Equipment)
CREATE POLICY "Ambulances read" ON public.ambulances FOR SELECT TO authenticated USING (true);
CREATE POLICY "Ambulances write" ON public.ambulances FOR ALL TO authenticated USING (public.current_app_role() IN ('super_admin','ward_manager','doctor','nurse','receptionist'));
CREATE POLICY "Emergency read" ON public.emergency_cases FOR SELECT TO authenticated USING (public.current_app_role() <> 'patient');
CREATE POLICY "Emergency write" ON public.emergency_cases FOR ALL TO authenticated USING (public.current_app_role() IN ('super_admin','doctor','nurse','receptionist','ward_manager'));
CREATE POLICY "Blood inventory read" ON public.blood_inventory FOR SELECT TO authenticated USING (true);
CREATE POLICY "Blood inventory write" ON public.blood_inventory FOR ALL TO authenticated USING (public.current_app_role() IN ('super_admin','lab_technician','ward_manager'));
CREATE POLICY "Blood requests read" ON public.blood_requests FOR SELECT TO authenticated USING (public.current_app_role() <> 'patient' OR patient_id = public.current_patient_id());
CREATE POLICY "Blood requests write" ON public.blood_requests FOR ALL TO authenticated USING (public.current_app_role() IN ('super_admin','doctor','lab_technician','ward_manager'));
CREATE POLICY "Telemedicine read" ON public.telemedicine_sessions FOR SELECT TO authenticated USING (public.current_app_role() <> 'patient' OR patient_id = public.current_patient_id());
CREATE POLICY "Telemedicine write" ON public.telemedicine_sessions FOR ALL TO authenticated USING (public.current_app_role() IN ('super_admin','doctor','receptionist') OR patient_id = public.current_patient_id());
CREATE POLICY "Equipment read" ON public.medical_equipment FOR SELECT TO authenticated USING (true);
CREATE POLICY "Equipment write" ON public.medical_equipment FOR ALL TO authenticated USING (public.current_app_role() IN ('super_admin','ward_manager','department_head','lab_technician'));
