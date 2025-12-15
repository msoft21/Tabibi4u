import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { PatientsView } from './components/PatientsView';
import { CalendarView } from './components/CalendarView';
import { StaffView } from './components/StaffView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { WaitingRoomView } from './components/WaitingRoomView'; 
import { ActiveSessionView } from './components/ActiveSessionView';
import { RadiologyView } from './components/RadiologyView';
import { InventoryView } from './components/InventoryView';
import { AccountingView } from './components/AccountingView'; 
import { ClinicLocation, Appointment, Patient, Transaction, AppointmentStatus, Prescription, Staff, ClinicSettings, MedicalService, RadiologyRequest, FileAttachment, InventoryItem, Supplier, DentalChartData, DefaultLocations, RolePermissions, RoleLabels, WeeklySchedule } from './types';
import { Plus, Filter, Calendar as CalendarIcon, List as ListIcon, DollarSign, Check, X as XIcon, Trash2, RotateCcw, XCircle, LogIn, Lock } from 'lucide-react';
import { Modal } from './components/ui/Modal';
import { PatientForm } from './components/forms/PatientForm';
import { AppointmentForm } from './components/forms/AppointmentForm';
import { TransactionForm } from './components/forms/TransactionForm';
import { PrescriptionForm } from './components/forms/PrescriptionForm';
import { StaffForm } from './components/forms/StaffForm';
import { InventoryForm } from './components/forms/InventoryForm';
import { SupplierForm } from './components/forms/SupplierForm';
import { ToastContainer, ToastMessage } from './components/ui/Toast';

// --- Placeholder Data Generators ---
const generateAppointments = (): Appointment[] => [
  { id: '1', patientId: 'p1', patientName: 'أحمد محمد', date: new Date().toISOString(), time: '10:00', clinic: DefaultLocations.Maadi, type: 'consultation', amount: 200, status: AppointmentStatus.Scheduled, reason: 'حشو عصب' },
  { id: '2', patientId: 'p2', patientName: 'سارة علي', date: new Date().toISOString(), time: '10:30', clinic: DefaultLocations.Maadi, type: 'followup', amount: 50, status: AppointmentStatus.Completed, reason: 'تنظيف جير' },
  { id: '3', patientId: 'p3', patientName: 'محمود حسن', date: new Date().toISOString(), time: '12:00', clinic: DefaultLocations.NasrCity, type: 'consultation', amount: 200, status: AppointmentStatus.Scheduled, reason: 'خلع ضرس' },
  { id: '4', patientId: 'p1', patientName: 'أحمد محمد', date: new Date().toISOString(), time: '11:00', clinic: DefaultLocations.Maadi, type: 'checkup', amount: 0, status: AppointmentStatus.Cancelled, reason: 'ظرف طارئ' },
];

const generatePatients = (): Patient[] => [
  { id: 'p1', name: 'أحمد محمد', phone: '01012345678', age: 35, gender: 'ذكر', medicalHistory: ['سكري'], notes: 'حساسية بنج', dentalChart: { 46: { id: 46, condition: 'decay', notes: 'deep cavity' } } },
  { id: 'p2', name: 'سارة علي', phone: '01198765432', age: 28, gender: 'أنثى', medicalHistory: [], notes: 'أسنان حساسة' },
  { id: 'p3', name: 'محمود حسن', phone: '01234567891', age: 50, gender: 'ذكر', medicalHistory: ['ضغط'], notes: '' },
];

const generateTransactions = (): Transaction[] => [
    { id: 't1', type: 'income', amount: 500, description: 'كشف أحمد محمد', date: new Date().toISOString(), clinic: DefaultLocations.Maadi },
    { id: 't2', type: 'expense', amount: 200, description: 'أدوات تعقيم', date: new Date().toISOString(), clinic: DefaultLocations.Maadi },
    { id: 't3', type: 'income', amount: 350, description: 'كشف سارة علي', date: new Date().toISOString(), clinic: DefaultLocations.Maadi },
];

const generateStaff = (): Staff[] => [
    { id: 's1', name: 'د. محمد علي', role: 'طبيب أسنان', systemRole: 'doctor', phone: '0100000001', joinDate: '2023-01-15' },
    { id: 's2', name: 'منى أحمد', role: 'ممرضة', systemRole: 'nurse', phone: '0100000002', joinDate: '2023-03-10' },
    { id: 's3', name: 'كريم محمود', role: 'مسؤول استقبال', systemRole: 'receptionist', phone: '0100000003', joinDate: '2023-05-01' },
    { id: 's4', name: 'هدى حسن', role: 'فني أشعة', systemRole: 'radiology', phone: '0100000004', joinDate: '2023-06-01' },
];

const generateInventory = (): InventoryItem[] => [
    { id: 'inv1', name: 'بنج أسنان (Articaine)', category: 'medical', quantity: 50, unit: 'أمبول', minThreshold: 20, location: DefaultLocations.Maadi, costPrice: 20 },
    { id: 'inv2', name: 'قفازات طبية (Gloves)', category: 'medical', quantity: 100, unit: 'زوج', minThreshold: 20, location: DefaultLocations.Maadi, costPrice: 5 },
    { id: 'inv3', name: 'قطن طبي (Cotton Rolls)', category: 'medical', quantity: 500, unit: 'قطعة', minThreshold: 100, location: DefaultLocations.Maadi, costPrice: 0.5 },
    { id: 'inv4', name: 'إبر بنج (Short)', category: 'medical', quantity: 100, unit: 'إبرة', minThreshold: 30, location: DefaultLocations.Maadi, costPrice: 2 },
    { id: 'inv5', name: 'حشوات كومبوزيت (A2)', category: 'medical', quantity: 5, unit: 'سرنجة', minThreshold: 1, location: DefaultLocations.Maadi, costPrice: 300 },
    { id: 'inv6', name: 'Cataflam 50mg', category: 'medicine', quantity: 20, unit: 'علبة', minThreshold: 5, location: DefaultLocations.Maadi, costPrice: 45 },
    { id: 'inv7', name: 'Augmentin 1g', category: 'medicine', quantity: 20, unit: 'علبة', minThreshold: 5, location: DefaultLocations.Maadi, costPrice: 90 },
];

const generateSuppliers = (): Supplier[] => [
    { id: 'sup1', name: 'محمد دنتال', phone: '01011111111', companyName: 'دنتال جروب', address: 'القصر العيني', notes: 'مستلزمات الأسنان' }
];

const defaultWeekSchedule: WeeklySchedule = {
    Saturday: { isOpen: true, start: '09:00', end: '17:00' },
    Sunday: { isOpen: true, start: '09:00', end: '17:00' },
    Monday: { isOpen: true, start: '09:00', end: '17:00' },
    Tuesday: { isOpen: true, start: '09:00', end: '17:00' },
    Wednesday: { isOpen: true, start: '09:00', end: '17:00' },
    Thursday: { isOpen: true, start: '09:00', end: '17:00' },
    Friday: { isOpen: false, start: '09:00', end: '17:00' },
};

const defaultSettings: ClinicSettings = {
    doctorName: 'د. محمد',
    specialty: 'طبيب أسنان',
    specialtyType: 'dental',
    consultationFee: 200,
    followupFee: 50,
    branches: [DefaultLocations.Maadi, DefaultLocations.NasrCity, DefaultLocations.Zayed],
    branchSchedules: {
        [DefaultLocations.Maadi]: defaultWeekSchedule,
        [DefaultLocations.NasrCity]: defaultWeekSchedule,
        [DefaultLocations.Zayed]: defaultWeekSchedule,
    },
    prescriptionLayout: {
        printHeader: true,
        printFooter: true,
        showRxSymbol: true,
        marginTop: 10,
        marginBottom: 10,
        paperSize: 'A5'
    }
};

const defaultServices: MedicalService[] = [
    { id: 's1', name: 'كشف (Consultation)', price: 200, category: 'consultation', consumables: [{ itemId: 'inv2', count: 1 }] },
    { id: 's2', name: 'تنظيف جير (Scaling)', price: 400, category: 'procedure', consumables: [{ itemId: 'inv2', count: 1 }, { itemId: 'inv3', count: 4 }] },
    { id: 's3', name: 'خلع بسيط (Simple Extraction)', price: 500, category: 'procedure', consumables: [{ itemId: 'inv1', count: 1 }, { itemId: 'inv4', count: 1 }, { itemId: 'inv2', count: 1 }] },
    { id: 's4', name: 'حشو عصب (Root Canal)', price: 1500, category: 'procedure', consumables: [{ itemId: 'inv1', count: 2 }, { itemId: 'inv4', count: 2 }] },
    { id: 's5', name: 'حشو تجميلي (Composite)', price: 600, category: 'procedure', consumables: [{ itemId: 'inv5', count: 0.2 }, { itemId: 'inv2', count: 1 }] },
];

// --- Persistence Hook with Object Merging ---
function useStickyState<T>(defaultValue: T, key: string): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    try {
      const stickyValue = window.localStorage.getItem(key);
      if (stickyValue !== null) {
          const parsed = JSON.parse(stickyValue);
          // Special handling: if default is object, merge with parsed to ensure new fields (like prescriptionLayout) exist
          if (typeof defaultValue === 'object' && defaultValue !== null && !Array.isArray(defaultValue)) {
              return { ...defaultValue, ...parsed };
          }
          return parsed;
      }
      return defaultValue;
    } catch (error) {
        console.error("Storage Error", error);
        return defaultValue;
    }
  });

  useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}

const App: React.FC = () => {
  // Login & Role State
  const [currentUser, setCurrentUser] = useState<Staff | null>(null);

  const [currentView, setCurrentView] = useState('dashboard');
  const [currentClinic, setCurrentClinic] = useState<string>('all');
  
  // Data State with Persistence
  const [appointments, setAppointments] = useStickyState<Appointment[]>(generateAppointments(), 'tabibi_appointments');
  const [patients, setPatients] = useStickyState<Patient[]>(generatePatients(), 'tabibi_patients');
  const [transactions, setTransactions] = useStickyState<Transaction[]>(generateTransactions(), 'tabibi_transactions');
  const [prescriptions, setPrescriptions] = useStickyState<Prescription[]>([], 'tabibi_prescriptions');
  const [staff, setStaff] = useStickyState<Staff[]>(generateStaff(), 'tabibi_staff');
  const [settings, setSettings] = useStickyState<ClinicSettings>(defaultSettings, 'tabibi_settings');
  const [services, setServices] = useStickyState<MedicalService[]>(defaultServices, 'tabibi_services');
  const [radiologyRequests, setRadiologyRequests] = useStickyState<RadiologyRequest[]>([], 'tabibi_radiology_requests');
  const [inventory, setInventory] = useStickyState<InventoryItem[]>(generateInventory(), 'tabibi_inventory');
  const [suppliers, setSuppliers] = useStickyState<Supplier[]>(generateSuppliers(), 'tabibi_suppliers');

  // UI State
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'addPatient' | 'editPatient' | 'addAppointment' | 'addTransaction' | 'addPrescription' | 'addStaff' | 'editStaff' | 'addInventory' | 'editInventory' | 'addSupplier' | 'editSupplier' | null>(null);
  const [selectedPatientForEdit, setSelectedPatientForEdit] = useState<Patient | null>(null);
  const [selectedStaffForEdit, setSelectedStaffForEdit] = useState<Staff | null>(null);
  const [selectedPatientForPrescription, setSelectedPatientForPrescription] = useState<Patient | null>(null);
  const [selectedInventoryForEdit, setSelectedInventoryForEdit] = useState<InventoryItem | null>(null);
  const [selectedSupplierForEdit, setSelectedSupplierForEdit] = useState<Supplier | null>(null);

  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [selectedDateFilter, setSelectedDateFilter] = useState<string | null>(null);

  // Active Session State
  const [activeAppointmentId, setActiveAppointmentId] = useState<string | null>(null);

  // --- Helpers ---
  const addToast = (message: string, type: 'success' | 'error' | 'warning' = 'success') => {
    const id = crypto.randomUUID();
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // --- Handlers ---
  const handleLogin = (staffMember: Staff) => {
      setCurrentUser(staffMember);
      
      // Redirect to appropriate first view based on role
      const allowed = RolePermissions[staffMember.systemRole];
      if (allowed && allowed.length > 0) {
          // If dashboard is allowed, go there, otherwise go to first allowed page
          setCurrentView(allowed.includes('dashboard') ? 'dashboard' : allowed[0]);
      } else {
          setCurrentView('dashboard'); // Fallback
      }
  };

  const handleLogout = () => {
      setCurrentUser(null);
      setCurrentView('dashboard');
  };

  const handleAddPatient = (p: Patient) => {
    setPatients([...patients, p]);
    setIsModalOpen(false);
    addToast('تم إضافة المريض بنجاح');
  };

  const handleUpdatePatient = (p: Patient) => {
    setPatients(patients.map(pat => pat.id === p.id ? p : pat));
    if (modalType === 'editPatient') {
        setIsModalOpen(false);
        setSelectedPatientForEdit(null);
    }
    addToast('تم تحديث البيانات');
  };

  const handleDeletePatient = (id: string) => {
    setPatients(patients.filter(p => p.id !== id));
    setAppointments(appointments.filter(a => a.patientId !== id));
    addToast('تم حذف المريض', 'warning');
  };

  const handleAddAppointment = (app: Appointment) => {
    setAppointments([...appointments, app]);
    setIsModalOpen(false);
    addToast('تم حجز الموعد');
  };

  const handleUpdateAppointmentStatus = (id: string, status: AppointmentStatus) => {
      setAppointments(appointments.map(a => a.id === id ? { ...a, status } : a));
      
      let msg = '';
      if(status === AppointmentStatus.Completed) {
          msg = 'تم إتمام الكشف';
      } else if (status === AppointmentStatus.Cancelled) {
          msg = 'تم إلغاء الموعد';
      } else if (status === AppointmentStatus.InProgress) {
          msg = 'بدء الكشف';
          // START ACTIVE SESSION LOGIC
          setActiveAppointmentId(id);
          setCurrentView('active_session');
      } else {
          msg = 'تم تحديث الحالة';
      }
      addToast(msg, status === AppointmentStatus.Cancelled ? 'warning' : 'success');
  };

  const handleDeleteAppointment = (id: string) => {
      if(window.confirm('هل أنت متأكد من حذف هذا الموعد نهائياً؟')) {
          setAppointments(appointments.filter(a => a.id !== id));
          addToast('تم حذف الموعد', 'warning');
      }
  };

  const handleAddTransaction = (t: Transaction) => {
      setTransactions([...transactions, t]);
      setIsModalOpen(false);
      addToast('تم تسجيل المعاملة');
  };

  const handleAddPrescription = (p: Prescription) => {
      const pWithDoc = { ...p, doctorName: currentUser?.name || settings.doctorName };
      setPrescriptions([pWithDoc, ...prescriptions]);
      setIsModalOpen(false);
      addToast('تم حفظ الروشتة');
  };

  const handleAddStaff = (s: Staff) => {
      setStaff([...staff, s]);
      setIsModalOpen(false);
      addToast('تم إضافة الموظف بنجاح');
  };

  const handleUpdateStaff = (s: Staff) => {
      setStaff(staff.map(st => st.id === s.id ? s : st));
      setIsModalOpen(false);
      setSelectedStaffForEdit(null);
      addToast('تم تحديث بيانات الموظف');
  };

  const handleDeleteStaff = (id: string) => {
      setStaff(staff.filter(s => s.id !== id));
      addToast('تم حذف الموظف', 'warning');
  };

  // Inventory Handlers
  const handleAddInventory = (item: InventoryItem) => {
      setInventory([...inventory, item]);
      setIsModalOpen(false);
      addToast('تم إضافة الصنف للمخزون');
  };

  const handleUpdateInventory = (item: InventoryItem) => {
      setInventory(inventory.map(i => i.id === item.id ? item : i));
      setIsModalOpen(false);
      setSelectedInventoryForEdit(null);
      addToast('تم تحديث بيانات الصنف');
  };

  const handleDeleteInventory = (id: string) => {
      setInventory(inventory.filter(i => i.id !== id));
      addToast('تم حذف الصنف', 'warning');
  };

  // Supplier Handlers
  const handleAddSupplier = (supplier: Supplier) => {
      setSuppliers([...suppliers, supplier]);
      setIsModalOpen(false);
      addToast('تم إضافة المورد');
  };

  const handleUpdateSupplier = (supplier: Supplier) => {
      setSuppliers(suppliers.map(s => s.id === supplier.id ? supplier : s));
      setIsModalOpen(false);
      setSelectedSupplierForEdit(null);
      addToast('تم تحديث بيانات المورد');
  };

  const handleDeleteSupplier = (id: string) => {
      setSuppliers(suppliers.filter(s => s.id !== id));
      addToast('تم حذف المورد', 'warning');
  };

  const handleSaveSettings = (newSettings: ClinicSettings) => {
      setSettings(newSettings);
      addToast('تم حفظ الإعدادات');
  };

  // Radiology Handlers
  const handleRequestRadiology = (title: string, notes: string) => {
      if (!activeAppointmentId) return;
      const app = appointments.find(a => a.id === activeAppointmentId);
      if (!app) return;

      const newRequest: RadiologyRequest = {
          id: crypto.randomUUID(),
          patientId: app.patientId,
          patientName: app.patientName,
          doctorName: currentUser?.name || settings.doctorName,
          title: title,
          notes: notes,
          date: new Date().toISOString(),
          status: 'pending'
      };

      setRadiologyRequests([...radiologyRequests, newRequest]);
      addToast('تم إرسال طلب الأشعة للقسم المختص');
  };

  const handleCompleteRadiologyRequest = (requestId: string, files: FileAttachment[]) => {
      setRadiologyRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: 'completed' } : r));

      const request = radiologyRequests.find(r => r.id === requestId);
      if (request) {
          const patient = patients.find(p => p.id === request.patientId);
          if (patient) {
              const updatedPatient = {
                  ...patient,
                  files: [...(patient.files || []), ...files]
              };
              setPatients(prev => prev.map(p => p.id === patient.id ? updatedPatient : p));
          }
      }

      addToast('تم إتمام الطلب وإرسال النتائج لملف المريض');
  };

  // Active Session Handler (With Inventory Deduction & Dental Chart Save)
  const handleFinishSession = (data: { vitals: any, notes: string, selectedServices: MedicalService[], totalCost: number, dentalChart: DentalChartData }) => {
      if (!activeAppointmentId) return;

      const appointment = appointments.find(a => a.id === activeAppointmentId);
      if (!appointment) return;

      const patient = patients.find(p => p.id === appointment.patientId);
      
      // 1. Update Appointment Status
      handleUpdateAppointmentStatus(activeAppointmentId, AppointmentStatus.Completed);

      // 2. Update Patient Notes AND Dental Chart
      if (patient) {
          const updatedPatient = { 
              ...patient, 
              notes: data.notes,
              dentalChart: data.dentalChart // Save latest dental chart
          };
          handleUpdatePatient(updatedPatient);
      }

      // 3. Create Transaction
      // BETTER LOGIC: If no specific services selected, but it's a consultation, transaction should be the appointment amount.
      const finalAmount = data.totalCost > 0 ? data.totalCost : (appointment.amount || 0);

      if (finalAmount > 0) {
          const description = `كشف: ${patient?.name} - ${data.selectedServices.length > 0 ? data.selectedServices.map(s => s.name).join(', ') : appointment.type}`;
          const newTransaction: Transaction = {
              id: crypto.randomUUID(),
              type: 'income',
              amount: finalAmount,
              description: description,
              clinic: appointment.clinic,
              date: new Date().toISOString()
          };
          setTransactions(prev => [...prev, newTransaction]);
      }

      // 4. Deduct Inventory (Auto-Consumption Logic)
      const newInventory = [...inventory];
      let deductedCount = 0;

      data.selectedServices.forEach(service => {
          if (service.consumables) {
              service.consumables.forEach(consumable => {
                  const itemIndex = newInventory.findIndex(i => i.id === consumable.itemId);
                  if (itemIndex > -1) {
                      newInventory[itemIndex] = {
                          ...newInventory[itemIndex],
                          quantity: Math.max(0, newInventory[itemIndex].quantity - consumable.count)
                      };
                      deductedCount++;
                  }
              });
          }
      });

      if (deductedCount > 0) {
          setInventory(newInventory);
          addToast(`تم تحديث المخزون وخصم المستلزمات المستخدمة`);
      }

      addToast(`تم إنهاء الجلسة بنجاح. الفاتورة: ${finalAmount} ج.م`);
      
      // Reset
      setActiveAppointmentId(null);
      setCurrentView('waiting_room');
  };

  // Calendar Logic
  const handleDateSelect = (date: string) => {
      setSelectedDateFilter(date);
      setViewMode('list');
      addToast(`تم عرض مواعيد يوم ${date}`, 'success');
  };

  // Modals Openers
  const openAddPrescription = (patient: Patient) => {
      setSelectedPatientForPrescription(patient);
      setModalType('addPrescription');
      setIsModalOpen(true);
  };

  // --- Login Screen ---
  if (!currentUser) {
      return (
          <div className="h-screen bg-slate-50 flex items-center justify-center p-4 font-sans text-slate-900" dir="rtl">
              <div className="bg-white p-8 rounded-3xl shadow-2xl max-w-md w-full border border-slate-100 text-center animate-fade-in">
                  <div className="w-16 h-16 bg-teal-600 rounded-2xl flex items-center justify-center text-white font-bold text-3xl shadow-lg shadow-teal-600/20 mx-auto mb-6">
                      ط
                  </div>
                  <h1 className="text-2xl font-bold text-slate-800 mb-2">مرحباً بك في طبيبي</h1>
                  <p className="text-slate-500 mb-8">يرجى اختيار حسابك للدخول إلى النظام</p>

                  <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                      {staff.map(member => (
                          <button
                              key={member.id}
                              onClick={() => handleLogin(member)}
                              className="w-full flex items-center gap-4 p-4 rounded-xl border border-slate-200 hover:border-teal-500 hover:bg-teal-50 hover:shadow-md transition-all group"
                          >
                              <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 font-bold group-hover:bg-white group-hover:text-teal-600">
                                  {member.avatar ? <img src={member.avatar} alt={member.name} className="w-full h-full object-cover rounded-full" /> : member.name.charAt(0)}
                              </div>
                              <div className="text-right flex-1">
                                  <h3 className="font-bold text-slate-800">{member.name}</h3>
                                  <p className="text-xs text-slate-500">{member.role}</p>
                              </div>
                              <LogIn size={18} className="text-slate-300 group-hover:text-teal-500" />
                          </button>
                      ))}
                      {staff.length === 0 && (
                           <div className="text-center text-red-500 p-4 border border-dashed border-red-300 rounded-xl bg-red-50">
                               تنبيه: لا يوجد موظفين مسجلين.
                               <br/>
                               يرجى إعادة ضبط البيانات أو إضافة موظف يدوياً.
                           </div>
                      )}
                  </div>
              </div>
          </div>
      );
  }

  // Views Renderer
  const renderView = () => {
    // Basic Permission Check
    const allowed = RolePermissions[currentUser.systemRole];
    if (!allowed.includes(currentView) && currentView !== 'active_session') {
        return (
            <div className="flex flex-col items-center justify-center h-full text-slate-400">
                <Lock size={64} className="mb-4 text-slate-300" />
                <h2 className="text-xl font-bold text-slate-600">غير مصرح لك بالدخول</h2>
                <p>ليس لديك صلاحية للوصول إلى هذه الصفحة.</p>
                <button onClick={() => setCurrentView(allowed[0] || 'dashboard')} className="mt-4 text-teal-600 font-bold hover:underline">
                    العودة للصفحة الرئيسية
                </button>
            </div>
        );
    }

    switch(currentView) {
      case 'dashboard':
        return (
            <DashboardView 
                appointments={appointments} 
                transactions={transactions} 
                patients={patients}
                currentClinic={currentClinic} 
                onNewAppointment={() => { setModalType('addAppointment'); setIsModalOpen(true); }}
                onNewPatient={() => { setModalType('addPatient'); setIsModalOpen(true); }}
                onChangeView={setCurrentView}
                onUpdateStatus={handleUpdateAppointmentStatus}
            />
        );
      case 'waiting_room':
        return (
            <WaitingRoomView 
                appointments={appointments}
                currentClinic={currentClinic}
                onUpdateStatus={handleUpdateAppointmentStatus}
            />
        );
      case 'active_session':
          const activeApp = appointments.find(a => a.id === activeAppointmentId);
          const activePatient = activeApp ? patients.find(p => p.id === activeApp.patientId) : null;
          
          if (!activeApp || !activePatient) {
              return <div className="text-center p-10">خطأ: لا توجد جلسة نشطة</div>;
          }

          return (
              <div className="absolute inset-0 bg-white z-20">
                  <ActiveSessionView 
                    appointment={activeApp}
                    patient={activePatient}
                    settings={settings}
                    availableServices={services}
                    inventory={inventory}
                    onFinishSession={handleFinishSession}
                    onCancel={() => { setCurrentView('waiting_room'); setActiveAppointmentId(null); }}
                    onOpenPrescription={() => openAddPrescription(activePatient)}
                    onSavePrescription={handleAddPrescription}
                    onRequestRadiology={handleRequestRadiology}
                  />
              </div>
          );
      case 'inventory':
          return (
              <InventoryView 
                  inventory={inventory}
                  suppliers={suppliers}
                  onAddItem={() => { setModalType('addInventory'); setIsModalOpen(true); }}
                  onEditItem={(item) => { setSelectedInventoryForEdit(item); setModalType('editInventory'); setIsModalOpen(true); }}
                  onDeleteItem={handleDeleteInventory}
                  onAddSupplier={() => { setModalType('addSupplier'); setIsModalOpen(true); }}
                  onEditSupplier={(s) => { setSelectedSupplierForEdit(s); setModalType('editSupplier'); setIsModalOpen(true); }}
                  onDeleteSupplier={handleDeleteSupplier}
              />
          );
      case 'radiology':
          return (
            <RadiologyView 
                requests={radiologyRequests} 
                onCompleteRequest={handleCompleteRadiologyRequest} 
                currentUser={currentUser}
            />
          );
      case 'patients':
        return (
            <PatientsView 
                patients={patients} 
                prescriptions={prescriptions}
                appointments={appointments}
                specialtyType={settings.specialtyType}
                onAddPatient={() => { setModalType('addPatient'); setIsModalOpen(true); }} 
                onUpdatePatient={handleUpdatePatient}
                onDeletePatient={handleDeletePatient}
                onEditPatient={(p) => { setSelectedPatientForEdit(p); setModalType('editPatient'); setIsModalOpen(true); }}
                onAddPrescription={openAddPrescription}
            />
        );
      case 'appointments':
        let filteredApps = appointments.filter(a => currentClinic === 'all' || a.clinic === currentClinic);
        
        if (selectedDateFilter) {
            filteredApps = filteredApps.filter(a => a.date.startsWith(selectedDateFilter));
        }

        const sortedApps = [...filteredApps].sort((a, b) => new Date(b.date + 'T' + b.time).getTime() - new Date(a.date + 'T' + a.time).getTime());

        return (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 animate-fade-in">
                <div className="flex justify-between items-center mb-6">
                    <div className="flex items-center gap-4">
                        <h2 className="text-2xl font-bold">المواعيد</h2>
                        <div className="flex bg-slate-100 p-1 rounded-lg">
                            <button onClick={() => setViewMode('list')} className={`p-2 rounded-md transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-teal-600' : 'text-slate-500'}`}><ListIcon size={20} /></button>
                            <button onClick={() => setViewMode('calendar')} className={`p-2 rounded-md transition-all ${viewMode === 'calendar' ? 'bg-white shadow-sm text-teal-600' : 'text-slate-500'}`}><CalendarIcon size={20} /></button>
                        </div>
                    </div>
                    <button 
                        onClick={() => { setModalType('addAppointment'); setIsModalOpen(true); }}
                        className="bg-teal-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 text-sm hover:bg-teal-700 transition-all shadow-lg shadow-teal-600/20"
                    >
                        <Plus size={16} />
                        موعد جديد
                    </button>
                </div>

                {selectedDateFilter && viewMode === 'list' && (
                    <div className="mb-4 flex items-center justify-between bg-blue-50 text-blue-800 px-4 py-3 rounded-xl border border-blue-100">
                        <span className="font-bold flex items-center gap-2">
                             <CalendarIcon size={18} />
                             عرض مواعيد يوم: {selectedDateFilter}
                        </span>
                        <button onClick={() => setSelectedDateFilter(null)} className="text-sm hover:underline flex items-center gap-1 hover:text-blue-900">
                            <XCircle size={16} />
                            عرض الكل
                        </button>
                    </div>
                )}
                
                {viewMode === 'list' ? (
                    <div className="space-y-3">
                        {sortedApps.length > 0 ? sortedApps.map(app => (
                            <div key={app.id} className="p-4 border border-slate-100 rounded-xl flex justify-between items-center hover:bg-slate-50 transition-colors group">
                                <div className="flex items-center gap-4">
                                    <div className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center border ${
                                        app.status === AppointmentStatus.Completed ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 
                                        app.status === AppointmentStatus.Cancelled ? 'bg-red-50 text-red-600 border-red-100' :
                                        app.status === AppointmentStatus.InProgress ? 'bg-purple-50 text-purple-600 border-purple-100' :
                                        'bg-blue-50 text-blue-600 border-blue-100'
                                    }`}>
                                        <span className="text-xs font-bold">{new Date(app.date).getDate()}</span>
                                        <span className="text-[10px] uppercase">{new Date(app.date).toLocaleString('en-US', { month: 'short' })}</span>
                                    </div>
                                    <div>
                                        <div className="font-bold text-slate-800">{app.patientName}</div>
                                        <div className="text-sm text-slate-500">{app.time} - {app.reason}</div>
                                        {/* Display Appointment Type */}
                                        <div className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                                            <span className={`px-2 py-0.5 rounded-full ${app.type === 'consultation' ? 'bg-blue-100 text-blue-700' : app.type === 'followup' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-600'}`}>
                                                {app.type === 'consultation' ? 'كشف' : app.type === 'followup' ? 'إعادة' : 'استشارة'}
                                            </span>
                                            {app.amount > 0 && <span>{app.amount} ج.م</span>}
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="flex items-center gap-3">
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                        app.status === AppointmentStatus.Scheduled ? 'bg-blue-50 text-blue-600' :
                                        app.status === AppointmentStatus.Completed ? 'bg-emerald-50 text-emerald-600' : 
                                        app.status === AppointmentStatus.Waiting ? 'bg-orange-50 text-orange-600' :
                                        app.status === AppointmentStatus.InProgress ? 'bg-purple-50 text-purple-600' :
                                        'bg-red-50 text-red-600'
                                    }`}>
                                        {app.status}
                                    </span>
                                    
                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        {app.status !== AppointmentStatus.Completed && (
                                            <button 
                                                onClick={() => handleUpdateAppointmentStatus(app.id, AppointmentStatus.Completed)}
                                                className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg"
                                                title="إتمام الكشف"
                                            >
                                                <Check size={18} />
                                            </button>
                                        )}
                                        {app.status !== AppointmentStatus.Cancelled && (
                                            <button 
                                                onClick={() => handleUpdateAppointmentStatus(app.id, AppointmentStatus.Cancelled)}
                                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                                                title="إلغاء"
                                            >
                                                <XIcon size={18} />
                                            </button>
                                        )}
                                        <button 
                                            onClick={() => handleDeleteAppointment(app.id)}
                                            className="p-2 text-slate-400 hover:bg-slate-100 hover:text-red-500 rounded-lg"
                                            title="حذف"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )) : <div className="text-center py-10 text-slate-400">لا توجد مواعيد</div>}
                    </div>
                ) : (
                    <CalendarView appointments={appointments} onSelectDate={handleDateSelect} />
                )}
            </div>
        );
      case 'accounting':
          return (
              <AccountingView 
                transactions={transactions}
                onAddTransaction={() => { setModalType('addTransaction'); setIsModalOpen(true); }}
              />
          );
      case 'staff':
          return <StaffView 
              staff={staff} 
              onAddStaff={() => { setModalType('addStaff'); setIsModalOpen(true); }}
              onEditStaff={(s) => { setSelectedStaffForEdit(s); setModalType('editStaff'); setIsModalOpen(true); }}
              onDeleteStaff={handleDeleteStaff}
          />;
      case 'reports':
          return <ReportsView transactions={transactions} appointments={appointments} patients={patients} inventory={inventory} />;
      case 'settings':
          return <SettingsView settings={settings} onSave={handleSaveSettings} />;
      default:
        return <div className="p-10 text-center text-slate-500">جاري العمل...</div>;
    }
  }

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900" dir="rtl">
      {currentView !== 'active_session' && <Sidebar currentView={currentView} setCurrentView={setCurrentView} currentUser={currentUser} onLogout={handleLogout} />}
      
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Top Header - Hide in Active Session */}
        {currentView !== 'active_session' && (
            <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-8 shrink-0 z-10">
                <h2 className="text-xl font-bold text-slate-800">
                    {currentView === 'dashboard' ? 'لوحة التحكم' : 
                     currentView === 'waiting_room' ? 'غرفة الانتظار' :
                     currentView === 'patients' ? 'ملفات المرضى' :
                     currentView === 'appointments' ? 'المواعيد' :
                     currentView === 'accounting' ? 'الحسابات' : 
                     currentView === 'staff' ? 'فريق العمل' : 
                     currentView === 'radiology' ? 'قسم الأشعة' :
                     currentView === 'inventory' ? 'المخزون والموردين' :
                     currentView === 'reports' ? 'التقارير' : 
                     currentView === 'settings' ? 'الإعدادات' : 'صفحة'}
                </h2>

                <div className="flex items-center gap-4">
                    <div className="relative">
                        <select 
                            value={currentClinic} 
                            onChange={(e) => setCurrentClinic(e.target.value)}
                            className="appearance-none bg-slate-50 border border-slate-200 text-slate-700 py-2 pl-4 pr-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer text-sm font-medium transition-all hover:bg-slate-100"
                        >
                            <option value="all">جميع العيادات</option>
                            {settings.branches.map((loc) => (
                                <option key={loc} value={loc}>{loc}</option>
                            ))}
                        </select>
                        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                    </div>
                    <div className="w-10 h-10 bg-teal-50 text-teal-700 rounded-full flex items-center justify-center font-bold border border-teal-100 shadow-sm" title={`مرحباً ${currentUser.name}`}>
                        {currentUser.name.charAt(0)}
                    </div>
                </div>
            </header>
        )}

        {/* Content Area */}
        <div className={`flex-1 overflow-y-auto relative scroll-smooth ${currentView === 'active_session' ? 'p-0' : 'p-8'}`}>
            {renderView()}
        </div>

        {/* Global Modals */}
        <Modal 
          isOpen={isModalOpen && modalType === 'addPatient'} 
          onClose={() => setIsModalOpen(false)}
          title="إضافة مريض جديد"
        >
          <PatientForm onSubmit={handleAddPatient} onCancel={() => setIsModalOpen(false)} />
        </Modal>

        <Modal 
          isOpen={isModalOpen && modalType === 'editPatient'} 
          onClose={() => setIsModalOpen(false)}
          title="تعديل بيانات مريض"
        >
          <PatientForm initialData={selectedPatientForEdit} onSubmit={handleUpdatePatient} onCancel={() => setIsModalOpen(false)} />
        </Modal>

        <Modal 
          isOpen={isModalOpen && modalType === 'addAppointment'} 
          onClose={() => setIsModalOpen(false)}
          title="حجز موعد جديد"
        >
            <AppointmentForm patients={patients} branches={settings.branches} settings={settings} onSubmit={handleAddAppointment} onCancel={() => setIsModalOpen(false)} />
        </Modal>

        <Modal 
          isOpen={isModalOpen && modalType === 'addTransaction'} 
          onClose={() => setIsModalOpen(false)}
          title="تسجيل معاملة مالية"
        >
            <TransactionForm branches={settings.branches} onSubmit={handleAddTransaction} onCancel={() => setIsModalOpen(false)} />
        </Modal>

        <Modal 
          isOpen={isModalOpen && modalType === 'addPrescription'} 
          onClose={() => setIsModalOpen(false)}
          title="روشتة طبية"
        >
            {selectedPatientForPrescription && (
                <PrescriptionForm patient={selectedPatientForPrescription} inventory={inventory} settings={settings} onSubmit={handleAddPrescription} onCancel={() => setIsModalOpen(false)} />
            )}
        </Modal>

        <Modal 
          isOpen={isModalOpen && modalType === 'addStaff'} 
          onClose={() => setIsModalOpen(false)}
          title="إضافة موظف جديد"
        >
            <StaffForm branches={settings.branches} onSubmit={handleAddStaff} onCancel={() => setIsModalOpen(false)} />
        </Modal>

        <Modal 
          isOpen={isModalOpen && modalType === 'editStaff'} 
          onClose={() => setIsModalOpen(false)}
          title="تعديل بيانات موظف"
        >
            <StaffForm initialData={selectedStaffForEdit} branches={settings.branches} onSubmit={handleUpdateStaff} onCancel={() => setIsModalOpen(false)} />
        </Modal>

        <Modal 
          isOpen={isModalOpen && modalType === 'addInventory'} 
          onClose={() => setIsModalOpen(false)}
          title="إضافة صنف للمخزون"
        >
            <InventoryForm suppliers={suppliers} branches={settings.branches} onSubmit={handleAddInventory} onCancel={() => setIsModalOpen(false)} />
        </Modal>

        <Modal 
          isOpen={isModalOpen && modalType === 'editInventory'} 
          onClose={() => setIsModalOpen(false)}
          title="تعديل صنف"
        >
            <InventoryForm initialData={selectedInventoryForEdit} suppliers={suppliers} branches={settings.branches} onSubmit={handleUpdateInventory} onCancel={() => setIsModalOpen(false)} />
        </Modal>

        <Modal 
          isOpen={isModalOpen && modalType === 'addSupplier'} 
          onClose={() => setIsModalOpen(false)}
          title="إضافة مورد جديد"
        >
            <SupplierForm onSubmit={handleAddSupplier} onCancel={() => setIsModalOpen(false)} />
        </Modal>

        <Modal 
          isOpen={isModalOpen && modalType === 'editSupplier'} 
          onClose={() => setIsModalOpen(false)}
          title="تعديل بيانات المورد"
        >
            <SupplierForm initialData={selectedSupplierForEdit} onSubmit={handleUpdateSupplier} onCancel={() => setIsModalOpen(false)} />
        </Modal>

        {/* Global Toasts */}
        <ToastContainer toasts={toasts} onDismiss={removeToast} />

      </main>
    </div>
  );
};

export default App;