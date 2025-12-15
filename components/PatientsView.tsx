import React, { useState, useRef } from 'react';
import { Search, Plus, FileText, Activity, Brain, X, Save, Users, Edit, Trash2, ShieldAlert, Pill, CalendarClock, Mic, MicOff, Image as ImageIcon, File, UploadCloud, Download, Eye, Grid, Building2 } from 'lucide-react';
import { Patient, Prescription, Appointment, FileAttachment, SpecialtyType } from '../types';
import { generatePatientSummary } from '../services/geminiService';
import { DentalChartView } from './DentalChartView';

interface PatientsViewProps {
  patients: Patient[];
  prescriptions: Prescription[];
  appointments: Appointment[];
  specialtyType: SpecialtyType;
  onAddPatient: () => void;
  onUpdatePatient: (patient: Patient) => void;
  onDeletePatient: (id: string) => void;
  onEditPatient: (patient: Patient) => void;
  onAddPrescription: (patient: Patient) => void;
}

export const PatientsView: React.FC<PatientsViewProps> = ({ 
    patients, 
    prescriptions,
    appointments,
    specialtyType,
    onAddPatient, 
    onUpdatePatient, 
    onDeletePatient, 
    onEditPatient,
    onAddPrescription
}) => {
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'dental_chart' | 'prescriptions' | 'visits' | 'files'>('overview');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiSummary, setAiSummary] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [isListening, setIsListening] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredPatients = patients.filter(p => 
    p.name.includes(searchTerm) || p.phone.includes(searchTerm)
  );

  const patientPrescriptions = selectedPatient ? prescriptions.filter(p => p.patientId === selectedPatient.id) : [];
  const patientAppointments = selectedPatient ? appointments.filter(a => a.patientId === selectedPatient.id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()) : [];

  const handleAiAnalysis = async (patient: Patient) => {
    setIsAiLoading(true);
    setAiSummary("");
    const summary = await generatePatientSummary(patient, patient.notes);
    setAiSummary(summary);
    setIsAiLoading(false);
  };

  const handleSaveNotes = (newNotes: string) => {
      if (selectedPatient) {
          const updated = { ...selectedPatient, notes: newNotes };
          onUpdatePatient(updated);
          setSelectedPatient(updated);
      }
  }

  const handleDelete = () => {
    if (selectedPatient && window.confirm('هل أنت متأكد من حذف ملف هذا المريض؟')) {
        onDeletePatient(selectedPatient.id);
        setSelectedPatient(null);
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file || !selectedPatient) return;

      const newFile: FileAttachment = {
          id: crypto.randomUUID(),
          name: file.name,
          type: file.type.startsWith('image/') ? 'image' : file.type.includes('pdf') ? 'pdf' : 'document',
          size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
          date: new Date().toISOString(),
          url: URL.createObjectURL(file) 
      };

      const updatedPatient = {
          ...selectedPatient,
          files: [...(selectedPatient.files || []), newFile]
      };

      onUpdatePatient(updatedPatient);
      setSelectedPatient(updatedPatient);
      if(fileInputRef.current) fileInputRef.current.value = '';
  };

  const deleteFile = (fileId: string) => {
      if (!selectedPatient) return;
      if (!window.confirm('حذف هذا الملف؟')) return;

      const updatedPatient = {
          ...selectedPatient,
          files: selectedPatient.files?.filter(f => f.id !== fileId)
      };
      
      onUpdatePatient(updatedPatient);
      setSelectedPatient(updatedPatient);
  };

  const toggleDictation = () => {
      if (isListening) {
          setIsListening(false);
          return;
      }

      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
          const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
          const recognition = new SpeechRecognition();
          recognition.lang = 'ar-EG';
          recognition.continuous = false;
          recognition.interimResults = false;

          recognition.onstart = () => setIsListening(true);
          recognition.onend = () => setIsListening(false);
          recognition.onerror = () => setIsListening(false);
          
          recognition.onresult = (event: any) => {
              const transcript = event.results[0][0].transcript;
              if (selectedPatient) {
                  const newNotes = selectedPatient.notes ? selectedPatient.notes + '\n' + transcript : transcript;
                  handleSaveNotes(newNotes);
              }
          };
          
          recognition.start();
      } else {
          alert('عذراً، متصفحك لا يدعم خاصية الإملاء الصوتي.');
      }
  };

  const isDental = specialtyType === 'dental';

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-6 animate-fade-in">
      {/* Patient List */}
      <div className="w-1/3 bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-100">
            <div className="relative mb-4">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                    type="text" 
                    placeholder="بحث باسم المريض..." 
                    className="w-full pl-4 pr-10 py-2 rounded-xl bg-slate-50 border-none focus:ring-2 focus:ring-teal-500 outline-none text-sm transition-all"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <button 
                onClick={onAddPatient}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white py-2 rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
                <Plus size={18} />
                <span>إضافة مريض جديد</span>
            </button>
        </div>
        <div className="overflow-y-auto flex-1 p-2 space-y-2">
            {filteredPatients.map(patient => (
                <div 
                    key={patient.id}
                    onClick={() => { setSelectedPatient(patient); setAiSummary(""); setActiveTab('overview'); }}
                    className={`p-4 rounded-xl cursor-pointer transition-all border group relative ${
                        selectedPatient?.id === patient.id 
                        ? 'bg-teal-50 border-teal-200 shadow-sm' 
                        : 'bg-white border-transparent hover:bg-slate-50'
                    }`}
                >
                    <div className="flex justify-between items-start">
                        <h4 className="font-bold text-slate-800">{patient.name}</h4>
                        {patient.medicalHistory.length > 0 && (
                             <ShieldAlert size={16} className="text-red-400" />
                        )}
                    </div>
                    <div className="flex justify-between mt-1 text-xs text-slate-500">
                        <span>{patient.phone}</span>
                        <span>{patient.age} سنة</span>
                    </div>
                </div>
            ))}
        </div>
      </div>

      {/* Patient Details */}
      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col overflow-hidden relative">
        {selectedPatient ? (
            <>
                {/* Header */}
                <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <div className="flex items-center gap-3 mb-1">
                                <h2 className="text-2xl font-bold text-slate-800">{selectedPatient.name}</h2>
                                <span className="bg-blue-100 text-blue-700 text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1">
                                    <Building2 size={10} />
                                    ملف موحد
                                </span>
                                {selectedPatient.medicalHistory.length > 0 && (
                                    <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full font-bold">حالة مزمنة</span>
                                )}
                            </div>
                            <div className="flex gap-4 text-sm text-slate-500">
                                <span>{selectedPatient.gender}</span>
                                <span>•</span>
                                <span>{selectedPatient.age} سنة</span>
                                <span>•</span>
                                <span>{selectedPatient.phone}</span>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button onClick={() => onEditPatient(selectedPatient)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"><Edit size={20} /></button>
                            <button onClick={handleDelete} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={20} /></button>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-6 border-b border-slate-200">
                        <button onClick={() => setActiveTab('overview')} className={`pb-2 text-sm font-medium transition-colors relative ${activeTab === 'overview' ? 'text-teal-600' : 'text-slate-500 hover:text-slate-800'}`}>
                            نظرة عامة
                            {activeTab === 'overview' && <span className="absolute bottom-0 right-0 w-full h-0.5 bg-teal-600 rounded-t-full"></span>}
                        </button>
                        
                        {isDental && (
                            <button onClick={() => setActiveTab('dental_chart')} className={`pb-2 text-sm font-medium transition-colors relative flex items-center gap-1 ${activeTab === 'dental_chart' ? 'text-teal-600' : 'text-slate-500 hover:text-slate-800'}`}>
                                <Grid size={14} />
                                مخطط الأسنان
                                {activeTab === 'dental_chart' && <span className="absolute bottom-0 right-0 w-full h-0.5 bg-teal-600 rounded-t-full"></span>}
                            </button>
                        )}

                        <button onClick={() => setActiveTab('prescriptions')} className={`pb-2 text-sm font-medium transition-colors relative ${activeTab === 'prescriptions' ? 'text-teal-600' : 'text-slate-500 hover:text-slate-800'}`}>
                            الروشتات ({patientPrescriptions.length})
                            {activeTab === 'prescriptions' && <span className="absolute bottom-0 right-0 w-full h-0.5 bg-teal-600 rounded-t-full"></span>}
                        </button>
                        <button onClick={() => setActiveTab('visits')} className={`pb-2 text-sm font-medium transition-colors relative ${activeTab === 'visits' ? 'text-teal-600' : 'text-slate-500 hover:text-slate-800'}`}>
                            الزيارات ({patientAppointments.length})
                            {activeTab === 'visits' && <span className="absolute bottom-0 right-0 w-full h-0.5 bg-teal-600 rounded-t-full"></span>}
                        </button>
                        <button onClick={() => setActiveTab('files')} className={`pb-2 text-sm font-medium transition-colors relative ${activeTab === 'files' ? 'text-teal-600' : 'text-slate-500 hover:text-slate-800'}`}>
                            الملفات والمرفقات
                            {activeTab === 'files' && <span className="absolute bottom-0 right-0 w-full h-0.5 bg-teal-600 rounded-t-full"></span>}
                        </button>
                    </div>
                </div>

                {/* Tab Content */}
                <div className="flex-1 overflow-y-auto p-6 bg-slate-50/30">
                    {activeTab === 'overview' && (
                        <div className="space-y-6 animate-fade-in">
                            {/* AI Summary Card */}
                            <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-5 text-slate-100 shadow-lg relative overflow-hidden group">
                                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-500"></div>
                                <div className="flex justify-between items-start mb-3">
                                    <h3 className="font-bold flex items-center gap-2">
                                        <Brain size={20} className="text-purple-400" />
                                        ملخص الذكاء الاصطناعي
                                    </h3>
                                    <button 
                                        onClick={() => handleAiAnalysis(selectedPatient)}
                                        disabled={isAiLoading}
                                        className="text-xs bg-white/10 hover:bg-white/20 px-3 py-1 rounded-lg transition-colors"
                                    >
                                        {isAiLoading ? 'جاري التحليل...' : 'تحليل الحالة'}
                                    </button>
                                </div>
                                <p className="text-sm opacity-80 leading-relaxed whitespace-pre-line">
                                    {aiSummary || "اضغط على زر التحليل للحصول على ملخص طبي شامل للحالة بناءً على الملاحظات والتاريخ المرضي."}
                                </p>
                            </div>

                            {/* Medical History */}
                            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                                <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                                    <Activity size={18} className="text-teal-600" />
                                    التاريخ المرضي
                                </h3>
                                {selectedPatient.medicalHistory.length > 0 ? (
                                    <div className="flex flex-wrap gap-2">
                                        {selectedPatient.medicalHistory.map((item, idx) => (
                                            <span key={idx} className="bg-red-50 text-red-700 px-3 py-1 rounded-lg text-sm font-medium border border-red-100">
                                                {item}
                                            </span>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-slate-400">لا يوجد سجل للأمراض المزمنة</p>
                                )}
                            </div>

                            {/* Notes with Voice Dictation */}
                            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                                <div className="flex justify-between items-center mb-3">
                                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                        <FileText size={18} className="text-teal-600" />
                                        ملاحظات الطبيب
                                    </h3>
                                    <button 
                                        onClick={toggleDictation}
                                        className={`p-2 rounded-full transition-all ${isListening ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                                        title="الإملاء الصوتي"
                                    >
                                        {isListening ? <MicOff size={16} /> : <Mic size={16} />}
                                    </button>
                                </div>
                                <textarea 
                                    className="w-full h-40 p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none resize-none text-sm leading-relaxed"
                                    placeholder="اكتب ملاحظاتك هنا..."
                                    value={selectedPatient.notes}
                                    onChange={(e) => handleSaveNotes(e.target.value)}
                                ></textarea>
                            </div>
                        </div>
                    )}

                    {activeTab === 'dental_chart' && isDental && (
                        <div className="space-y-4 animate-fade-in bg-white p-6 rounded-2xl border border-slate-100 shadow-sm min-h-[500px]">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="font-bold text-slate-800">الحالة الحالية للأسنان</h3>
                                <span className="text-xs text-slate-400">للتعديل، يرجى فتح جلسة كشف جديدة</span>
                            </div>
                            <DentalChartView chartData={selectedPatient.dentalChart} readOnly />
                        </div>
                    )}

                    {activeTab === 'prescriptions' && (
                        <div className="space-y-4 animate-fade-in">
                            <div className="flex justify-between items-center mb-2">
                                <h3 className="font-bold text-slate-800">سجل الروشتات</h3>
                                <button 
                                    onClick={() => onAddPrescription(selectedPatient)}
                                    className="text-teal-600 bg-teal-50 hover:bg-teal-100 px-3 py-1 rounded-lg text-sm font-bold transition-colors flex items-center gap-2"
                                >
                                    <Plus size={16} />
                                    روشتة جديدة
                                </button>
                            </div>
                            {patientPrescriptions.length > 0 ? (
                                patientPrescriptions.map(pres => (
                                    <div key={pres.id} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                                        <div className="flex justify-between items-start mb-3 border-b border-slate-50 pb-2">
                                            <div className="flex items-center gap-2 text-slate-500 text-sm">
                                                <CalendarClock size={16} />
                                                <span>{new Date(pres.date).toLocaleDateString('ar-EG')}</span>
                                            </div>
                                            <span className="text-xs bg-slate-100 px-2 py-1 rounded text-slate-500">{pres.doctorName}</span>
                                        </div>
                                        <div className="space-y-2">
                                            {pres.medications.map((med, idx) => (
                                                <div key={idx} className="flex items-center gap-2">
                                                    <Pill size={14} className="text-teal-500 shrink-0" />
                                                    <span className="font-bold text-slate-800">{med.name}</span>
                                                    <span className="text-sm text-slate-400">- {med.dosage} ({med.frequency})</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-10 text-slate-400 bg-white rounded-xl border border-dashed border-slate-200">
                                    لا توجد روشتات سابقة
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'visits' && (
                        <div className="space-y-4 animate-fade-in">
                             {patientAppointments.length > 0 ? (
                                patientAppointments.map(app => (
                                    <div key={app.id} className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between">
                                        <div>
                                            <div className="font-bold text-slate-800 mb-1">{app.reason}</div>
                                            <div className="text-sm text-slate-500 flex items-center gap-2">
                                                <span>{new Date(app.date).toLocaleDateString('ar-EG')}</span>
                                                <span>•</span>
                                                <span>{app.time}</span>
                                                <span>•</span>
                                                <span className={`px-2 py-0.5 rounded text-[10px] ${
                                                    app.status === 'تم الكشف' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'
                                                }`}>{app.status}</span>
                                            </div>
                                        </div>
                                        <div className="text-sm font-bold text-slate-400">{app.clinic}</div>
                                    </div>
                                ))
                             ) : (
                                <div className="text-center py-10 text-slate-400 bg-white rounded-xl border border-dashed border-slate-200">
                                    لا توجد زيارات مسجلة
                                </div>
                             )}
                        </div>
                    )}

                    {activeTab === 'files' && (
                        <div className="space-y-6 animate-fade-in">
                            {/* Upload Area */}
                            <div 
                                onClick={() => fileInputRef.current?.click()}
                                className="border-2 border-dashed border-slate-300 rounded-xl p-8 flex flex-col items-center justify-center text-slate-400 hover:border-teal-500 hover:bg-teal-50/30 hover:text-teal-600 transition-all cursor-pointer group"
                            >
                                <UploadCloud size={40} className="mb-3 group-hover:scale-110 transition-transform" />
                                <p className="font-bold">اضغط لرفع ملفات أو صور أشعة</p>
                                <p className="text-sm opacity-70">JPEG, PNG, PDF (Max 10MB)</p>
                                <input 
                                    type="file" 
                                    ref={fileInputRef} 
                                    className="hidden" 
                                    onChange={handleFileUpload} 
                                />
                            </div>

                            {/* Files List */}
                            <div className="space-y-3">
                                {selectedPatient.files && selectedPatient.files.length > 0 ? (
                                    selectedPatient.files.map(file => (
                                        <div key={file.id} className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl hover:shadow-sm transition-shadow">
                                            <div className="flex items-center gap-4">
                                                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${file.type === 'image' ? 'bg-purple-100 text-purple-600' : 'bg-red-100 text-red-600'}`}>
                                                    {file.type === 'image' ? <ImageIcon size={24} /> : <File size={24} />}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800">{file.name}</p>
                                                    <div className="flex gap-3 text-xs text-slate-500 mt-1">
                                                        <span>{file.size}</span>
                                                        <span>•</span>
                                                        <span>{new Date(file.date).toLocaleDateString('ar-EG')}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {file.url && (
                                                    <a 
                                                        href={file.url} 
                                                        target="_blank" 
                                                        rel="noreferrer"
                                                        className="p-2 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"
                                                        title="عرض"
                                                    >
                                                        <Eye size={18} />
                                                    </a>
                                                )}
                                                <button 
                                                    onClick={() => deleteFile(file.id)}
                                                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="حذف"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-8 text-slate-400">
                                        لا توجد ملفات مرفقة
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </>
        ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-4 opacity-50">
                <Users size={64} className="text-slate-300" />
                <p className="text-xl font-medium">اختر مريضاً من القائمة لعرض التفاصيل</p>
            </div>
        )}
      </div>
    </div>
  );
};