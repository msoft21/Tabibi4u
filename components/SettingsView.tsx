import React, { useState } from 'react';
import { Save, Building, Clock, User, Database, ShieldCheck, Download, Upload, AlertCircle, CheckCircle2, Stethoscope, MapPin, Plus, Trash2, Activity, Grid, FileText, Scissors, Star, Printer, Scroll, DollarSign } from 'lucide-react';
import { ClinicSettings, SpecialtyType, CustomSpecialty, SYSTEM_SPECIALTY_CONFIG, DayOfWeekEnglish, WeeklySchedule } from '../types';

interface SettingsViewProps {
  settings: ClinicSettings;
  onSave: (newSettings: ClinicSettings) => void;
}

// Icon Mapping (Purely for UI, data comes from SYSTEM_SPECIALTY_CONFIG)
const SPECIALTY_ICONS: Record<string, any> = {
    general: Stethoscope,
    dental: Grid,
    physio: Activity,
    derma: User,
    surgery: Scissors
};

const DAYS_OF_WEEK: { key: DayOfWeekEnglish; label: string }[] = [
    { key: 'Saturday', label: 'السبت' },
    { key: 'Sunday', label: 'الأحد' },
    { key: 'Monday', label: 'الاثنين' },
    { key: 'Tuesday', label: 'الثلاثاء' },
    { key: 'Wednesday', label: 'الأربعاء' },
    { key: 'Thursday', label: 'الخميس' },
    { key: 'Friday', label: 'الجمعة' },
];

const DEFAULT_SCHEDULE: WeeklySchedule = {
    Saturday: { isOpen: true, start: '09:00', end: '17:00' },
    Sunday: { isOpen: true, start: '09:00', end: '17:00' },
    Monday: { isOpen: true, start: '09:00', end: '17:00' },
    Tuesday: { isOpen: true, start: '09:00', end: '17:00' },
    Wednesday: { isOpen: true, start: '09:00', end: '17:00' },
    Thursday: { isOpen: true, start: '09:00', end: '17:00' },
    Friday: { isOpen: false, start: '09:00', end: '17:00' },
};

export const SettingsView: React.FC<SettingsViewProps> = ({ settings, onSave }) => {
  const [formData, setFormData] = useState<ClinicSettings>(settings);
  const [newBranch, setNewBranch] = useState('');
  
  // Schedule Editing State
  const [selectedBranchForSchedule, setSelectedBranchForSchedule] = useState<string>(settings.branches[0] || '');

  // State for adding custom specialty
  const [isAddingSpecialty, setIsAddingSpecialty] = useState(false);
  const [newSpecialtyName, setNewSpecialtyName] = useState('');
  const [newSpecialtyFeature, setNewSpecialtyFeature] = useState('');
  const [tempFeatures, setTempFeatures] = useState<string[]>([]);

  const handleChange = (field: keyof ClinicSettings, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleLayoutChange = (field: keyof NonNullable<ClinicSettings['prescriptionLayout']>, value: any) => {
      setFormData(prev => {
          // Ensure we have a default object to merge into if it's undefined
          const currentLayout = prev.prescriptionLayout || {
              printHeader: true,
              printFooter: true,
              showRxSymbol: true,
              marginTop: 10,
              marginBottom: 10,
              paperSize: 'A5'
          };

          return {
              ...prev,
              prescriptionLayout: {
                  ...currentLayout,
                  [field]: value
              }
          };
      });
  };

  const handleAddBranch = () => {
      if (newBranch.trim() && !formData.branches.includes(newBranch.trim())) {
          const name = newBranch.trim();
          setFormData(prev => ({
              ...prev,
              branches: [...prev.branches, name],
              branchSchedules: {
                  ...prev.branchSchedules,
                  [name]: { ...DEFAULT_SCHEDULE } // Initialize with default
              }
          }));
          setNewBranch('');
          if (!selectedBranchForSchedule) setSelectedBranchForSchedule(name);
      }
  };

  const handleRemoveBranch = (branch: string) => {
      if (window.confirm(`هل أنت متأكد من حذف فرع ${branch}؟`)) {
          setFormData(prev => {
              const newSchedules = { ...prev.branchSchedules };
              delete newSchedules[branch];
              return {
                  ...prev,
                  branches: prev.branches.filter(b => b !== branch),
                  branchSchedules: newSchedules
              };
          });
          if (selectedBranchForSchedule === branch) {
              setSelectedBranchForSchedule(formData.branches.find(b => b !== branch) || '');
          }
      }
  };

  // Schedule Logic
  const handleScheduleChange = (day: DayOfWeekEnglish, field: 'start' | 'end' | 'isOpen', value: any) => {
      if (!selectedBranchForSchedule) return;

      setFormData(prev => {
          const currentSchedules = prev.branchSchedules || {};
          const branchSchedule = currentSchedules[selectedBranchForSchedule] || { ...DEFAULT_SCHEDULE };
          const daySchedule = branchSchedule[day];

          return {
              ...prev,
              branchSchedules: {
                  ...currentSchedules,
                  [selectedBranchForSchedule]: {
                      ...branchSchedule,
                      [day]: {
                          ...daySchedule,
                          [field]: value
                      }
                  }
              }
          };
      });
  };

  const getCurrentBranchSchedule = () => {
      if (!selectedBranchForSchedule) return DEFAULT_SCHEDULE;
      return formData.branchSchedules?.[selectedBranchForSchedule] || DEFAULT_SCHEDULE;
  };

  // Custom Specialty Logic
  const handleAddFeature = () => {
      if(newSpecialtyFeature.trim()) {
          setTempFeatures([...tempFeatures, newSpecialtyFeature.trim()]);
          setNewSpecialtyFeature('');
      }
  };

  const handleSaveSpecialty = () => {
      if(!newSpecialtyName.trim() || tempFeatures.length === 0) return;
      
      const newSpec: CustomSpecialty = {
          id: `custom_${Date.now()}`,
          label: newSpecialtyName,
          features: tempFeatures
      };

      setFormData(prev => ({
          ...prev,
          customSpecialties: [...(prev.customSpecialties || []), newSpec],
          specialtyType: newSpec.id // Auto select
      }));

      // Reset
      setIsAddingSpecialty(false);
      setNewSpecialtyName('');
      setTempFeatures([]);
  };

  // Determine current display features
  const getDisplayFeatures = () => {
      if (SYSTEM_SPECIALTY_CONFIG[formData.specialtyType]) {
          return {
              ...SYSTEM_SPECIALTY_CONFIG[formData.specialtyType],
              icon: SPECIALTY_ICONS[formData.specialtyType] || Star
          };
      }
      const custom = formData.customSpecialties?.find(s => s.id === formData.specialtyType);
      if (custom) {
          return { label: custom.label, icon: Star, features: custom.features };
      }
      return { ...SYSTEM_SPECIALTY_CONFIG['general'], icon: Stethoscope }; // Fallback
  };

  const currentFeatures = getDisplayFeatures();
  const SpecialtyIcon = currentFeatures.icon;
  const currentSchedule = getCurrentBranchSchedule();

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-10">
      
      {/* Header */}
      <div className="flex items-center gap-4 border-b border-slate-200 pb-6">
        <div className="w-16 h-16 bg-teal-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-teal-600/20">
            <Database size={32} />
        </div>
        <div>
            <h2 className="text-2xl font-bold text-slate-800">إعدادات العيادة</h2>
            <p className="text-slate-500">تخصيص النظام، إدارة الفروع، ونوع التخصص</p>
        </div>
      </div>

      {/* Specialty Configuration */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                  <Stethoscope size={24} />
              </div>
              <h3 className="text-lg font-bold text-slate-800">تخصص العيادة ونظام العمل</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">نوع التخصص (يحدد مميزات النظام)</label>
                      <select 
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
                        value={formData.specialtyType}
                        onChange={(e) => handleChange('specialtyType', e.target.value)}
                      >
                          <optgroup label="تخصصات النظام">
                            {Object.entries(SYSTEM_SPECIALTY_CONFIG).map(([key, val]) => (
                                <option key={key} value={key}>{val.label}</option>
                            ))}
                          </optgroup>
                          {formData.customSpecialties && formData.customSpecialties.length > 0 && (
                              <optgroup label="تخصصات مخصصة">
                                  {formData.customSpecialties.map(cs => (
                                      <option key={cs.id} value={cs.id}>{cs.label}</option>
                                  ))}
                              </optgroup>
                          )}
                      </select>
                      
                      {/* Add Custom Specialty Button */}
                      {!isAddingSpecialty ? (
                          <button 
                            onClick={() => setIsAddingSpecialty(true)}
                            className="text-xs text-teal-600 font-bold mt-2 flex items-center gap-1 hover:underline"
                          >
                              <Plus size={12} />
                              إضافة تخصص جديد غير موجود بالقائمة
                          </button>
                      ) : (
                          <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-200 animate-in fade-in slide-in-from-top-2">
                              <h4 className="font-bold text-sm mb-3 text-slate-700">تعريف تخصص جديد</h4>
                              <div className="space-y-3">
                                  <input 
                                    type="text" 
                                    placeholder="اسم التخصص (مثال: عيون)"
                                    className="w-full px-3 py-2 text-sm border rounded-lg"
                                    value={newSpecialtyName}
                                    onChange={e => setNewSpecialtyName(e.target.value)}
                                  />
                                  <div className="flex gap-2">
                                      <input 
                                        type="text" 
                                        placeholder="إضافة ميزة (مثال: قياس النظر)"
                                        className="flex-1 px-3 py-2 text-sm border rounded-lg"
                                        value={newSpecialtyFeature}
                                        onChange={e => setNewSpecialtyFeature(e.target.value)}
                                        onKeyDown={e => e.key === 'Enter' && handleAddFeature()}
                                      />
                                      <button onClick={handleAddFeature} className="bg-slate-200 p-2 rounded-lg text-slate-600 hover:bg-slate-300"><Plus size={16} /></button>
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                      {tempFeatures.map((f, i) => (
                                          <span key={i} className="bg-white px-2 py-1 rounded-md text-xs border border-slate-200">{f}</span>
                                      ))}
                                  </div>
                                  <div className="flex gap-2 pt-2">
                                      <button onClick={handleSaveSpecialty} className="bg-teal-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-teal-700">حفظ التخصص</button>
                                      <button onClick={() => setIsAddingSpecialty(false)} className="text-slate-500 px-3 py-1.5 text-xs">إلغاء</button>
                                  </div>
                              </div>
                          </div>
                      )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">اسم الطبيب المسؤول / المدير</label>
                    <div className="relative">
                        <User className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                        type="text"
                        className="w-full pr-10 pl-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
                        value={formData.doctorName}
                        onChange={(e) => handleChange('doctorName', e.target.value)}
                        />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">وصف التخصص (يظهر في التقارير)</label>
                    <input
                      type="text"
                      className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
                      value={formData.specialty}
                      onChange={(e) => handleChange('specialty', e.target.value)}
                    />
                  </div>
              </div>

              {/* Feature Preview Card */}
              <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 text-white relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16"></div>
                  <div className="relative z-10">
                      <div className="flex items-center gap-3 mb-4">
                          <SpecialtyIcon className="text-teal-400" size={32} />
                          <h4 className="text-xl font-bold">{currentFeatures.label}</h4>
                      </div>
                      <p className="text-slate-400 text-sm mb-4">المميزات المفعلة لهذا التخصص:</p>
                      <ul className="space-y-2">
                          {currentFeatures.features.map((feature, idx) => (
                              <li key={idx} className="flex items-center gap-2 text-sm">
                                  <CheckCircle2 size={16} className="text-teal-500" />
                                  {feature}
                              </li>
                          ))}
                      </ul>
                      <div className="mt-6 pt-4 border-t border-white/10 text-xs text-slate-500">
                          سيتم تحديث واجهة الكشف وملفات المرضى تلقائياً بناءً على هذا الاختيار.
                      </div>
                  </div>
              </div>
          </div>
      </div>

      {/* Branches Management */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                  <Building size={24} />
              </div>
              <h3 className="text-lg font-bold text-slate-800">إدارة الفروع والمواقع</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">إضافة فرع جديد</label>
                  <div className="flex gap-2 mb-4">
                      <input 
                        type="text" 
                        placeholder="اسم الفرع (مثال: التجمع الخامس)" 
                        className="flex-1 px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
                        value={newBranch}
                        onChange={(e) => setNewBranch(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddBranch()}
                      />
                      <button 
                        onClick={handleAddBranch}
                        className="bg-blue-600 text-white p-2 rounded-xl hover:bg-blue-700 transition-colors"
                      >
                          <Plus size={24} />
                      </button>
                  </div>
                  <p className="text-xs text-slate-500 mb-4">
                      يمكنك ربط الموظفين والتقارير بهذه الفروع.
                  </p>
              </div>

              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                  <h4 className="font-bold text-slate-700 mb-3 text-sm">الفروع الحالية ({formData.branches.length})</h4>
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                      {formData.branches.map((branch, idx) => (
                          <div key={idx} className="flex justify-between items-center bg-white p-3 rounded-lg border border-slate-100 shadow-sm group">
                              <div className="flex items-center gap-2">
                                  <MapPin size={16} className="text-blue-500" />
                                  <span className="font-medium text-slate-800">{branch}</span>
                              </div>
                              <button 
                                onClick={() => handleRemoveBranch(branch)}
                                className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                title="حذف الفرع"
                              >
                                  <Trash2 size={16} />
                              </button>
                          </div>
                      ))}
                      {formData.branches.length === 0 && (
                          <div className="text-center text-slate-400 text-sm py-4">لا توجد فروع مضافة</div>
                      )}
                  </div>
              </div>
          </div>
      </div>

      {/* Schedule Management */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-teal-50 text-teal-600 rounded-lg">
                  <Clock size={24} />
              </div>
              <div>
                  <h3 className="text-lg font-bold text-slate-800">إدارة جداول العيادات</h3>
                  <p className="text-xs text-slate-500">حدد ساعات العمل لكل فرع على حدة للتحكم في المواعيد المتاحة</p>
              </div>
          </div>
          
          <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">اختر الفرع للتعديل</label>
              <select 
                className="w-full md:w-1/2 px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
                value={selectedBranchForSchedule}
                onChange={(e) => setSelectedBranchForSchedule(e.target.value)}
              >
                  {formData.branches.map(branch => (
                      <option key={branch} value={branch}>{branch}</option>
                  ))}
              </select>
          </div>

          <div className="overflow-x-auto">
              <table className="w-full text-sm text-right">
                  <thead className="bg-slate-50 text-slate-600">
                      <tr>
                          <th className="p-3 rounded-r-lg">اليوم</th>
                          <th className="p-3">الحالة</th>
                          <th className="p-3">من</th>
                          <th className="p-3 rounded-l-lg">إلى</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                      {DAYS_OF_WEEK.map(day => {
                          const daySchedule = currentSchedule[day.key] || { isOpen: false, start: '', end: '' };
                          return (
                              <tr key={day.key} className="hover:bg-slate-50">
                                  <td className="p-3 font-medium">{day.label}</td>
                                  <td className="p-3">
                                      <label className="inline-flex items-center cursor-pointer">
                                          <input 
                                            type="checkbox" 
                                            className="sr-only peer"
                                            checked={daySchedule.isOpen}
                                            onChange={(e) => handleScheduleChange(day.key, 'isOpen', e.target.checked)}
                                          />
                                          <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-teal-600"></div>
                                          <span className="mr-2 text-xs">{daySchedule.isOpen ? 'مفتوح' : 'مغلق'}</span>
                                      </label>
                                  </td>
                                  <td className="p-3">
                                      <input 
                                        type="time" 
                                        disabled={!daySchedule.isOpen}
                                        value={daySchedule.start}
                                        onChange={(e) => handleScheduleChange(day.key, 'start', e.target.value)}
                                        className="bg-white border border-slate-200 rounded px-2 py-1 disabled:opacity-50 disabled:bg-slate-100"
                                      />
                                  </td>
                                  <td className="p-3">
                                      <input 
                                        type="time" 
                                        disabled={!daySchedule.isOpen}
                                        value={daySchedule.end}
                                        onChange={(e) => handleScheduleChange(day.key, 'end', e.target.value)}
                                        className="bg-white border border-slate-200 rounded px-2 py-1 disabled:opacity-50 disabled:bg-slate-100"
                                      />
                                  </td>
                              </tr>
                          );
                      })}
                  </tbody>
              </table>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8 pt-6 border-t border-slate-100">
            <div className="col-span-full">
                <h4 className="font-bold text-slate-800 mb-3">أسعار الخدمات الافتراضية</h4>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">سعر الكشف الجديد (ج.م)</label>
              <div className="relative">
                  <DollarSign className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    type="number"
                    className="w-full pr-10 pl-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none font-bold text-slate-800"
                    value={formData.consultationFee}
                    onChange={(e) => handleChange('consultationFee', Number(e.target.value))}
                  />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">سعر الإعادة / المتابعة (ج.م)</label>
              <div className="relative">
                  <DollarSign className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    type="number"
                    className="w-full pr-10 pl-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none font-bold text-slate-800"
                    value={formData.followupFee}
                    onChange={(e) => handleChange('followupFee', Number(e.target.value))}
                  />
              </div>
            </div>
          </div>
      </div>

      {/* Prescription & Printing Settings */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  <Printer size={24} />
              </div>
              <h3 className="text-lg font-bold text-slate-800">إعدادات الروشتة والطباعة</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-5">
                  <p className="text-sm text-slate-500">تحكم في شكل الروشتة المطبوعة (PDF). قم بإلغاء الترويسة والتذييل إذا كنت تستخدم ورقاً مطبوعاً مسبقاً.</p>
                  
                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-sm font-medium text-slate-700">طباعة الترويسة (Header)</span>
                      <label className="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="sr-only peer"
                            checked={formData.prescriptionLayout?.printHeader ?? true}
                            onChange={(e) => handleLayoutChange('printHeader', e.target.checked)}
                          />
                          <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
                      </label>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-sm font-medium text-slate-700">طباعة التذييل (Footer)</span>
                      <label className="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="sr-only peer"
                            checked={formData.prescriptionLayout?.printFooter ?? true}
                            onChange={(e) => handleLayoutChange('printFooter', e.target.checked)}
                          />
                          <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
                      </label>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-sm font-medium text-slate-700">إظهار رمز Rx</span>
                      <label className="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="sr-only peer"
                            checked={formData.prescriptionLayout?.showRxSymbol ?? true}
                            onChange={(e) => handleLayoutChange('showRxSymbol', e.target.checked)}
                          />
                          <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
                      </label>
                  </div>
              </div>

              <div className="space-y-4">
                  <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl">
                      <h4 className="font-bold text-indigo-900 mb-2 flex items-center gap-2">
                          <Scroll size={16} />
                          ضبط الهوامش (Margins)
                      </h4>
                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="block text-xs font-medium text-slate-600 mb-1">الهامش العلوي (مم)</label>
                              <input 
                                type="number" 
                                className="w-full px-3 py-2 bg-white border border-indigo-200 rounded-lg text-sm"
                                value={formData.prescriptionLayout?.marginTop ?? 10}
                                onChange={(e) => handleLayoutChange('marginTop', Number(e.target.value))}
                              />
                          </div>
                          <div>
                              <label className="block text-xs font-medium text-slate-600 mb-1">الهامش السفلي (مم)</label>
                              <input 
                                type="number" 
                                className="w-full px-3 py-2 bg-white border border-indigo-200 rounded-lg text-sm"
                                value={formData.prescriptionLayout?.marginBottom ?? 10}
                                onChange={(e) => handleLayoutChange('marginBottom', Number(e.target.value))}
                              />
                          </div>
                      </div>
                      <p className="text-[10px] text-indigo-700 mt-2">
                          استخدم الهوامش لضبط مكان الطباعة إذا كنت تستخدم ورقاً بـ Header جاهز (Letterhead).
                      </p>
                  </div>

                  <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">حجم الورق</label>
                      <select 
                        className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
                        value={formData.prescriptionLayout?.paperSize ?? 'A5'}
                        onChange={(e) => handleLayoutChange('paperSize', e.target.value)}
                      >
                          <option value="A5">A5 (نصف ورقة - شائع للروشتات)</option>
                          <option value="A4">A4 (ورقة كاملة - للتقارير)</option>
                      </select>
                  </div>
              </div>
          </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end pt-4">
        <button
          onClick={() => onSave(formData)}
          className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-teal-600/20 transition-all transform hover:scale-105"
        >
          <Save size={20} />
          حفظ التغييرات
        </button>
      </div>
    </div>
  );
};