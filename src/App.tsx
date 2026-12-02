import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { PortalLayout } from './components/layout/PortalLayout'
import { PublicLayout } from './components/layout/PublicLayout'
import { HospitalProvider, useHospital } from './context/HospitalContext'
import { AboutPage, ContactPage, DepartmentsPage, DoctorsPage } from './pages/public/PublicPages'
import { HomePage } from './pages/public/HomePage'
import { LoginPage } from './pages/public/LoginPage'
import { DashboardPage } from './pages/portal/DashboardPage'
import { DoctorsPortalPage, PatientsPage } from './pages/portal/PatientsDoctorsPages'
import { AppointmentsPage } from './pages/portal/AppointmentsPage'
import { PharmacyPage, PrescriptionsPage } from './pages/portal/PharmacyPrescriptionsPages'
import { AdmissionsPage, LaboratoryPage, NursingPage } from './pages/portal/LabAdmissionsNursingPages'
import { EmergencyPage } from './pages/portal/EmergencyPage'
import { BloodBankPage } from './pages/portal/BloodBankPage'
import { EquipmentPage, TelemedicinePage } from './pages/portal/TelemedicineEquipmentPages'
import { BillingPage, SurgeryPage } from './pages/portal/SurgeryBillingPages'
import { AdminPage, ReportsPage } from './pages/portal/ReportsAdminPages'

function ToastBanner() {
  const { toast } = useHospital()
  if (!toast) return null
  const tone =
    toast.type === 'error'
      ? 'bg-rose-600 text-white'
      : toast.type === 'success'
        ? 'bg-emerald-600 text-white'
        : 'bg-slate-900 text-white'
  return (
    <div className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-2xl text-xs font-semibold ${tone}`}>
      {toast.message}
    </div>
  )
}

export function App() {
  return (
    <HospitalProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/departments" element={<DepartmentsPage />} />
            <Route path="/doctors" element={<DoctorsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<LoginPage />} />
          </Route>

          <Route path="/portal" element={<PortalLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="emergency" element={<EmergencyPage />} />
            <Route path="patients" element={<PatientsPage />} />
            <Route path="appointments" element={<AppointmentsPage />} />
            <Route path="telemedicine" element={<TelemedicinePage />} />
            <Route path="doctors" element={<DoctorsPortalPage />} />
            <Route path="admissions" element={<AdmissionsPage />} />
            <Route path="nursing" element={<NursingPage />} />
            <Route path="pharmacy" element={<PharmacyPage />} />
            <Route path="prescriptions" element={<PrescriptionsPage />} />
            <Route path="laboratory" element={<LaboratoryPage />} />
            <Route path="blood-bank" element={<BloodBankPage />} />
            <Route path="surgery" element={<SurgeryPage />} />
            <Route path="equipment" element={<EquipmentPage />} />
            <Route path="billing" element={<BillingPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="admin" element={<AdminPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastBanner />
      </BrowserRouter>
    </HospitalProvider>
  )
}

export default App
