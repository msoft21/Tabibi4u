export type ClinicLocation = string;

export const DefaultLocations = {
  Maadi: 'المعادي',
  NasrCity: 'مدينة نصر',
  Zayed: 'الشيخ زايد'
};

// --- User Roles & Permissions ---
export type UserRole = 'doctor' | 'receptionist' | 'radiology' | 'nurse' | 'manager';

export const RolePermissions: Record<UserRole, string[]> = {
    // Doctor & Manager see everything including Dashboard
    doctor: ['dashboard', 'waiting_room', 'appointments', 'patients', 'active_session', 'radiology', 'inventory', 'accounting', 'staff', 'reports', 'settings'],
    manager: ['dashboard', 'appointments', 'patients', 'inventory', 'accounting', 'staff', 'reports', 'settings'],
    
    // Receptionist starts at Appointments, NO Dashboard stats
    receptionist: ['appointments', 'waiting_room', 'patients', 'accounting'], 
    
    // Radiology sees only their queue
    radiology: ['radiology', 'patients'], 
    
    // Nurse focuses on triage/waiting room
    nurse: ['waiting_room', 'patients', 'inventory']
};

export const RoleLabels: Record<UserRole, string> = {
    doctor: 'طبيب / مدير طبي',
    manager: 'مدير إداري',
    receptionist: 'موظف استقبال / حجز',
    radiology: 'فني / مسؤول أشعة',
    nurse: 'ممرض / مساعد'
};
// -----------------------------

export enum AppointmentStatus {
  Scheduled = 'مجدول',
  Waiting = 'في الانتظار',
  InProgress = 'جاري الكشف',
  Completed = 'تم الكشف',
  Cancelled = 'ملغي',
  NoShow = 'لم يحضر'
}

export type AppointmentType = 'consultation' | 'followup' | 'checkup';

export const AppointmentTypeLabels: Record<AppointmentType, string> = {
    consultation: 'كشف جديد',
    followup: 'إعادة / متابعة',
    checkup: 'استشارة'
};

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  companyName?: string;
  address?: string;
  notes?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'medical' | 'medicine' | 'general';
  quantity: number;
  unit: string; 
  minThreshold: number; 
  expiryDate?: string;
  location?: string; // Branch name
  supplierId?: string; 
  costPrice?: number; 
  sellingPrice?: number; 
}

export interface MedicalService {
  id: string;
  name: string;
  price: number;
  category: 'consultation' | 'procedure' | 'lab';
  consumables?: { itemId: string; count: number }[]; 
}

export interface Vitals {
  bloodPressure: string;
  heartRate: string;
  temperature: string;
  weight: string;
  sugarLevel?: string;
}

// --- Dental Specific Types ---
export type ToothCondition = 'healthy' | 'decay' | 'filled' | 'missing' | 'crown' | 'root_canal' | 'implant';

export interface ToothData {
    id: number; // ISO format (11-48)
    condition: ToothCondition;
    notes?: string;
}

export type DentalChartData = Record<number, ToothData>;
// -----------------------------

export interface Patient {
  id: string;
  name: string;
  phone: string;
  age: number;
  gender: 'ذكر' | 'أنثى';
  lastVisit?: string;
  medicalHistory: string[];
  notes: string;
  files?: FileAttachment[];
  dentalChart?: DentalChartData; 
}

export interface FileAttachment {
  id: string;
  name: string;
  type: 'image' | 'pdf' | 'document';
  category?: 'general' | 'radiology' | 'lab'; 
  date: string;
  url?: string; 
  size: string;
  uploadedBy?: string; // Name of staff who uploaded
}

export interface RadiologyRequest {
  id: string;
  patientId: string;
  patientName: string;
  doctorName: string;
  title: string; 
  notes?: string;
  date: string;
  status: 'pending' | 'completed';
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string; 
  date: string; 
  time: string;
  clinic: string; // Branch Name
  type: AppointmentType; // New field
  amount: number; // New field
  status: AppointmentStatus;
  reason: string;
}

export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  description: string;
  date: string;
  clinic: string; // Branch Name
  category?: string; 
}

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}

export interface Prescription {
  id: string;
  patientId: string;
  doctorName: string;
  date: string;
  medications: Medication[];
  notes?: string;
}

export interface PrescriptionTemplate {
  id: string;
  name: string;
  medications: Medication[];
}

export interface Staff {
  id: string;
  name: string;
  role: string; // Display role text
  systemRole: UserRole; // System permission role
  phone: string;
  email?: string;
  joinDate: string;
  avatar?: string;
  location?: string; // Linked to Branch
}

// Relaxed type to allow custom strings
export type SpecialtyType = 'general' | 'dental' | 'physio' | 'derma' | 'surgery' | string;

export interface CustomSpecialty {
    id: string;
    label: string;
    features: string[];
}

// Shared System Configuration for Specialties to avoid duplication
export const SYSTEM_SPECIALTY_CONFIG: Record<string, { label: string, features: string[] }> = {
    general: {
        label: 'طب عام / باطنة / أطفال',
        features: ['مراجعة التاريخ المرضي', 'قياس العلامات الحيوية', 'الفحص السريري', 'التشخيص والعلاج', 'وصف الأدوية', 'طلب التحاليل']
    },
    dental: {
        label: 'طب الأسنان',
        features: ['فحص الأسنان', 'مخطط الأسنان (Odontogram)', 'تشخيص التسوس', 'الإجراءات العلاجية', 'حشوات وتركيبات']
    },
    physio: {
        label: 'علاج طبيعي',
        features: ['تقييم حركي', 'تمارين علاجية', 'استخدام الأجهزة', 'خطة التأهيل', 'متابعة الجلسات']
    },
    derma: {
        label: 'جلدية وتجميل',
        features: ['فحص الجلد', 'مقارنة الصور (قبل/بعد)', 'جلسات الليزر', 'وصفات العناية', 'الإجراءات التجميلية']
    },
    surgery: {
        label: 'جراحة عامة',
        features: ['تجهيز المريض', 'الإجراء الجراحي', 'متابعة الجرح', 'تعليمات ما بعد الجراحة', 'التخدير']
    }
};

export interface PrescriptionLayout {
    printHeader: boolean;
    printFooter: boolean;
    showRxSymbol: boolean;
    marginTop: number; // mm
    marginBottom: number; // mm
    paperSize: 'A4' | 'A5';
}

// --- Schedule Types ---
export type DayOfWeekEnglish = 'Saturday' | 'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';

export interface WorkDay {
    isOpen: boolean;
    start: string; // "09:00"
    end: string;   // "17:00"
}

export type WeeklySchedule = Record<DayOfWeekEnglish, WorkDay>;

export interface ClinicSettings {
  doctorName: string;
  specialty: string;
  specialtyType: SpecialtyType; // To toggle features
  // Removed legacy global hours
  // workingHoursStart: string; 
  // workingHoursEnd: string;
  consultationFee: number;
  followupFee: number; // New field
  branches: string[]; // List of active branches
  branchSchedules: Record<string, WeeklySchedule>; // Per-branch schedule
  customSpecialties?: CustomSpecialty[]; // List of user-defined specialties
  prescriptionLayout?: PrescriptionLayout; // Print Settings
}

export interface SmartAlert {
  id: string;
  type: 'info' | 'warning' | 'critical';
  title: string;
  message: string;
  action?: string;
}