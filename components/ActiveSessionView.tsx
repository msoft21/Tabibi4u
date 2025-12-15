import React, { useState, useEffect } from 'react';
import { Patient, Appointment, MedicalService, Vitals, Transaction, AppointmentStatus, ToothCondition, DentalChartData, ClinicSettings, SYSTEM_SPECIALTY_CONFIG, Prescription, InventoryItem } from '../types';
import { Timer, Activity, CheckCircle2, Pill, Stethoscope, ChevronLeft, ScanLine, FileText, ListChecks } from 'lucide-react';
import { DentalChartView } from './DentalChartView';
import { PrescriptionForm } from './forms/PrescriptionForm';

interface ActiveSessionViewProps {
  appointment: Appointment;
  patient: Patient;
  settings: ClinicSettings; 
  availableServices: MedicalService[];
  inventory?: InventoryItem[];
  onFinishSession: (data: { vitals: Vitals, notes: string, selectedServices: MedicalService[], totalCost: number, dentalChart: DentalChartData }) => void;
  onCancel: () => void;
  onOpenPrescription: () => void;
  onSavePrescription?: (prescription: Prescription) => void;
  onRequestRadiology: (title: string, notes: string) => void;
}

export const ActiveSessionView: React.FC<ActiveSessionViewProps> = ({ 
    appointment, 
    patient, 
    settings,
    availableServices, 
    inventory,
    onFinishSession, 
    onCancel,
    onOpenPrescription,
    onSavePrescription,
    onRequestRadiology
}) => {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [vitals, setVitals] = useState<Vitals>({ bloodPressure: '', heartRate: '', temperature: '', weight: '' });
  const [clinicalNotes, setClinicalNotes] = useState(patient.notes || '');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [dentalChart, setDentalChart] = useState<DentalChartData>(patient.dentalChart || {});
  
  // Custom Feature Checklist State
  const [checkedFeatures, setCheckedFeatures] = useState<Record<string, boolean>>({});

  const isDental = settings.specialtyType === 'dental';
  
  // Resolve Features using shared config or custom settings
  const getFeatures = () => {
      if (SYSTEM_SPECIALTY_CONFIG[settings.specialtyType]) {
          return SYSTEM_SPECIALTY_CONFIG[settings.specialtyType].features;
      }
      const custom = settings.customSpecialties?.find(s => s.id === settings.specialtyType);
      return custom ? custom.features : [];
  };
  
  const features = getFeatures();

  const [activeTab, setActiveTab] = useState<'chart' | 'notes' | 'prescription'>(isDental ? 'chart' : 'notes');
  
  // Timer effect
  useEffect(() => {
    const timer = setInterval(() => setElapsedSeconds(s => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleService = (id: string) => {
      setSelectedServices(prev => 
        prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
      );
  };

  const calculateTotal = () => {
      return selectedServices.reduce((sum, id) => {
          const service = availableServices.find(s => s.id === id);
          return sum + (service?.price || 0);
      }, 0);
  };

  const handleFinish = () => {
      // Append completed features to notes if customized
      let finalNotes = clinicalNotes;
      if (Object.keys(checkedFeatures).length > 0) {
          const completedSteps = Object.entries(checkedFeatures)
              .filter(([_, checked]) => checked)
              .map(([feat]) => feat)
              .join('، ');
          if (completedSteps) {
              finalNotes += `\n\n[تم إجراء الخطوات التالية: ${completedSteps}]`;
          }
      }

      const servicesObjects = selectedServices.map(id => availableServices.find(s => s.id === id)!);
      onFinishSession({
          vitals,
          notes: finalNotes,
          selectedServices: servicesObjects,
          totalCost: calculateTotal(),
          dentalChart: dentalChart
      });
  };

  const handleToothUpdate = (toothId: number, condition: ToothCondition, notes?: string) => {
      setDentalChart(prev => ({
          ...prev,
          [toothId]: { 
              id: toothId, 
              condition, 
              notes: notes !== undefined ? notes : prev[toothId]?.notes || '' 
          }
      }));
  };

  const handleRadiologyClick = () => {
      const title = prompt("نوع الأشعة المطلوبة:");
      if (title) {
          const notes = prompt("ملاحظات لفني الأشعة (اختياري):") || "";
          onRequestRadiology(title, notes);
      }
  };

  return (
    <div className="h-full flex flex-col animate-in fade-in zoom-in duration-300">
        {/* Top Header */}
        <div className="bg-slate-900 text-white p-4 rounded-t-2xl flex justify-between items-center shadow-lg shrink-0">
            <div className="flex items-center gap-4">
                <button onClick={onCancel} className="p-2 hover:bg-slate-700 rounded-full transition-colors"><ChevronLeft /></button>
                <div>
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <Stethoscope className="text-teal-400" />
                        جلسة كشف نشطة
                        {settings.specialty && <span className="text-sm bg-slate-700 px-2 py-0.5 rounded text-slate-300 font-normal">{settings.specialty}</span>}
                    </h2>
                    <p className="text-slate-400 text-sm">المريض: {patient.name} ({patient.age} سنة)</p>
                </div>
            </div>
            
            <div className="flex items-center gap-6">
                 <div className="bg-slate-800 px-4 py-2 rounded-xl flex items-center gap-2 border border-slate-700">
                     <Timer className="text-teal-400 animate-pulse" size={20} />
                     <span className="font-mono text-xl font-bold">{formatTime(elapsedSeconds)}</span>
                 </div>
                 <button 
                    onClick={handleFinish}
                    className="bg-teal-600 hover:bg-teal-50 text-white px-6 py-2 rounded-xl font-bold shadow-lg shadow-teal-600/20 flex items-center gap-2 transition-all"
                 >
                     <CheckCircle2 />
                     إنهاء وحفظ الفاتورة
                 </button>
            </div>
        </div>

        {/* Main Workspace */}
        <div className="flex-1 bg-slate-50 p-6 overflow-y-auto grid grid-cols-12 gap-6">
            
            {/* Left Col: Vitals & History (3 cols) */}
            <div className="col-span-12 lg:col-span-3 space-y-4">
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                    <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <Activity size={18} className="text-rose-500" />
                        المؤشرات الحيوية
                    </h3>
                    <div className="space-y-3">
                        <div>
                            <label className="text-xs text-slate-500 mb-1 block">ضغط الدم</label>
                            <input 
                                type="text" 
                                placeholder="120/80" 
                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-1 focus:ring-teal-500 outline-none"
                                value={vitals.bloodPressure}
                                onChange={e => setVitals({...vitals, bloodPressure: e.target.value})}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <label className="text-xs text-slate-500 mb-1 block">الحرارة</label>
                                <input 
                                    type="text" 
                                    placeholder="37" 
                                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-1 focus:ring-teal-500 outline-none"
                                    value={vitals.temperature}
                                    onChange={e => setVitals({...vitals, temperature: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="text-xs text-slate-500 mb-1 block">الوزن (kg)</label>
                                <input 
                                    type="text" 
                                    placeholder="70" 
                                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-1 focus:ring-teal-500 outline-none"
                                    value={vitals.weight}
                                    onChange={e => setVitals({...vitals, weight: e.target.value})}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Features Checklist (Dynamic) */}
                {!isDental && features.length > 0 && (
                    <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                        <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2 text-sm">
                            <ListChecks size={18} className="text-purple-500" />
                            خطوات الكشف ({features.length})
                        </h3>
                        <div className="space-y-2">
                            {features.map((feature, idx) => (
                                <label key={idx} className="flex items-center gap-2 cursor-pointer group">
                                    <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${checkedFeatures[feature] ? 'bg-purple-500 border-purple-500' : 'border-slate-300 bg-slate-50 group-hover:border-purple-300'}`}>
                                        {checkedFeatures[feature] && <CheckCircle2 size={14} className="text-white" />}
                                    </div>
                                    <input 
                                        type="checkbox" 
                                        className="hidden" 
                                        checked={!!checkedFeatures[feature]}
                                        onChange={() => setCheckedFeatures(prev => ({ ...prev, [feature]: !prev[feature] }))}
                                    />
                                    <span className={`text-sm ${checkedFeatures[feature] ? 'text-purple-700 line-through decoration-purple-300' : 'text-slate-600'}`}>
                                        {feature}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </div>
                )}

                {/* Services Selection */}
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                    <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                        <FileText size={18} className="text-blue-500" />
                        الخدمات والإجراءات
                    </h3>
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                        {availableServices.map(service => (
                            <div 
                                key={service.id} 
                                onClick={() => toggleService(service.id)}
                                className={`p-3 rounded-xl border cursor-pointer transition-all flex justify-between items-center ${
                                    selectedServices.includes(service.id) 
                                    ? 'bg-blue-50 border-blue-200 shadow-inner' 
                                    : 'bg-slate-50 border-transparent hover:bg-slate-100'
                                }`}
                            >
                                <div>
                                    <p className={`text-sm font-bold ${selectedServices.includes(service.id) ? 'text-blue-700' : 'text-slate-700'}`}>{service.name}</p>
                                    <p className="text-xs text-slate-400">{service.price} ج.م</p>
                                </div>
                                {selectedServices.includes(service.id) && <CheckCircle2 size={16} className="text-blue-600" />}
                            </div>
                        ))}
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between items-center">
                        <span className="font-bold text-slate-600">الإجمالي:</span>
                        <span className="font-bold text-xl text-emerald-600">{calculateTotal()} ج.م</span>
                    </div>
                </div>
            </div>

            {/* Center Col: Main Chart/Notes/Prescription (6 cols) */}
            <div className="col-span-12 lg:col-span-6 flex flex-col gap-4">
                 <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex-1 flex flex-col min-h-[500px]">
                     
                     {/* Tabs */}
                     <div className="flex border-b border-slate-100">
                         {isDental && (
                             <button 
                                onClick={() => setActiveTab('chart')} 
                                className={`flex-1 py-3 text-sm font-bold transition-colors ${activeTab === 'chart' ? 'bg-teal-50 text-teal-700 border-b-2 border-teal-500' : 'text-slate-500 hover:bg-slate-50'}`}
                             >
                                 مخطط الأسنان
                             </button>
                         )}
                         <button 
                            onClick={() => setActiveTab('notes')} 
                            className={`flex-1 py-3 text-sm font-bold transition-colors ${activeTab === 'notes' ? 'bg-teal-50 text-teal-700 border-b-2 border-teal-500' : 'text-slate-500 hover:bg-slate-50'}`}
                         >
                             ملاحظات وتشخيص
                         </button>
                         <button 
                            onClick={() => setActiveTab('prescription')} 
                            className={`flex-1 py-3 text-sm font-bold transition-colors flex items-center justify-center gap-2 ${activeTab === 'prescription' ? 'bg-teal-50 text-teal-700 border-b-2 border-teal-500' : 'text-slate-500 hover:bg-slate-50'}`}
                         >
                             <Pill size={16} />
                             كتابة روشتة
                         </button>
                     </div>
                     
                     <div className="p-4 flex-1 bg-slate-50/30 overflow-y-auto">
                         {activeTab === 'chart' && isDental ? (
                             <div className="h-full flex flex-col justify-center">
                                <DentalChartView 
                                    chartData={dentalChart} 
                                    onUpdate={handleToothUpdate} 
                                />
                             </div>
                         ) : activeTab === 'notes' ? (
                             <textarea 
                                className="w-full h-full p-6 bg-yellow-50/50 border border-yellow-100 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none resize-none leading-relaxed text-slate-700 min-h-[300px] text-lg"
                                placeholder="اكتب تفاصيل الكشف والتشخيص هنا..."
                                value={clinicalNotes}
                                onChange={e => setClinicalNotes(e.target.value)}
                             ></textarea>
                         ) : (
                             // Prescription Tab Content
                             <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 h-full overflow-y-auto">
                                 <PrescriptionForm 
                                    patient={patient} 
                                    inventory={inventory} 
                                    settings={settings}
                                    onSubmit={(p) => {
                                        if (onSavePrescription) {
                                            onSavePrescription(p);
                                            setActiveTab('notes'); // Return to notes after saving
                                        }
                                    }}
                                    onCancel={() => setActiveTab('notes')}
                                 />
                             </div>
                         )}
                     </div>

                     {activeTab !== 'prescription' && (
                        <div className="p-4 border-t border-slate-100 flex gap-3 bg-white">
                            <button 
                                onClick={() => setActiveTab('prescription')}
                                className="flex-1 py-3 bg-teal-50 text-teal-700 font-bold rounded-xl hover:bg-teal-100 transition-colors flex items-center justify-center gap-2 border border-teal-100"
                            >
                                <Pill size={18} />
                                كتابة روشتة
                            </button>
                            <button 
                                onClick={handleRadiologyClick}
                                className="flex-1 py-3 bg-slate-50 text-slate-700 font-bold rounded-xl hover:bg-slate-100 transition-colors flex items-center justify-center gap-2 border border-slate-200"
                            >
                                <ScanLine size={18} />
                                طلب أشعة
                            </button>
                        </div>
                     )}
                 </div>
            </div>

            {/* Right Col: History (3 cols) */}
             <div className="col-span-12 lg:col-span-3 space-y-4">
                 <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                     <h3 className="font-bold text-slate-800 mb-3 text-sm">آخر الملاحظات</h3>
                     <div className="p-3 bg-slate-50 rounded-xl text-sm text-slate-600 h-32 overflow-y-auto">
                         {patient.notes || 'لا توجد ملاحظات سابقة'}
                     </div>
                 </div>
                 
                 {isDental && (
                    <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
                        <h4 className="font-bold text-blue-800 mb-2 text-sm">نصيحة مساعدة</h4>
                        <p className="text-xs text-blue-600 leading-relaxed">
                            تذكر تحديث مخطط الأسنان قبل إنهاء الجلسة.
                        </p>
                    </div>
                 )}
             </div>
        </div>
    </div>
  );
};