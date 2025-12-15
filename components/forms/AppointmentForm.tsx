import React, { useState, useEffect } from 'react';
import { Appointment, AppointmentStatus, Patient, ClinicSettings, AppointmentType, AppointmentTypeLabels, DayOfWeekEnglish } from '../../types';
import { Calendar, DollarSign, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';

interface AppointmentFormProps {
  patients: Patient[];
  branches: string[];
  settings?: ClinicSettings;
  onSubmit: (appointment: Appointment) => void;
  onCancel: () => void;
}

export const AppointmentForm: React.FC<AppointmentFormProps> = ({ patients, branches, settings, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    patientId: '',
    date: new Date().toISOString().split('T')[0],
    time: '10:00',
    clinic: branches[0] || '',
    type: 'consultation' as AppointmentType,
    amount: settings?.consultationFee || 0,
    reason: '',
  });

  const [scheduleStatus, setScheduleStatus] = useState<{ isValid: boolean; message: string; isOpen: boolean }>({ isValid: true, message: '', isOpen: true });

  // Auto-update price when type changes
  useEffect(() => {
      if (settings) {
          if (formData.type === 'consultation') {
              setFormData(prev => ({ ...prev, amount: settings.consultationFee }));
          } else if (formData.type === 'followup') {
              setFormData(prev => ({ ...prev, amount: settings.followupFee }));
          } else {
              setFormData(prev => ({ ...prev, amount: 0 }));
          }
      }
  }, [formData.type, settings]);

  // Validate Schedule whenever date, time, or clinic changes
  useEffect(() => {
      if (!settings?.branchSchedules || !formData.clinic || !formData.date) return;

      const dateObj = new Date(formData.date);
      const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'long' }) as DayOfWeekEnglish;
      
      const branchSchedule = settings.branchSchedules[formData.clinic];
      
      // Fallback if no specific schedule found
      if (!branchSchedule) {
          setScheduleStatus({ isValid: true, message: 'لا يوجد جدول محدد لهذا الفرع', isOpen: true });
          return;
      }

      const daySchedule = branchSchedule[dayName];

      if (!daySchedule || !daySchedule.isOpen) {
          setScheduleStatus({ isValid: false, message: `العيادة مغلقة يوم ${dayName === 'Friday' ? 'الجمعة' : dayName === 'Saturday' ? 'السبت' : dayName}`, isOpen: false });
          return;
      }

      // Check Time Range
      if (formData.time) {
          if (formData.time < daySchedule.start || formData.time > daySchedule.end) {
              setScheduleStatus({ 
                  isValid: false, 
                  message: `خارج ساعات العمل (${daySchedule.start} - ${daySchedule.end})`, 
                  isOpen: true 
              });
          } else {
              setScheduleStatus({ 
                  isValid: true, 
                  message: `متاح (${daySchedule.start} - ${daySchedule.end})`, 
                  isOpen: true 
              });
          }
      } else {
          setScheduleStatus({ isValid: true, message: '', isOpen: true });
      }

  }, [formData.date, formData.time, formData.clinic, settings]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.patientId || !formData.clinic) return;
    
    // Prevent submission if schedule is invalid (unless forced? no, let's block it for now)
    if (!scheduleStatus.isValid) {
        alert(scheduleStatus.message);
        return;
    }

    const selectedPatient = patients.find(p => p.id === formData.patientId);
    if (!selectedPatient) return;

    const newAppointment: Appointment = {
      id: crypto.randomUUID(),
      patientId: formData.patientId,
      patientName: selectedPatient.name,
      date: formData.date,
      time: formData.time,
      clinic: formData.clinic,
      type: formData.type,
      amount: Number(formData.amount),
      status: AppointmentStatus.Scheduled,
      reason: formData.reason,
    };

    onSubmit(newAppointment);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">المريض</label>
        <select
          required
          className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
          value={formData.patientId}
          onChange={e => setFormData({ ...formData, patientId: e.target.value })}
        >
          <option value="">اختر المريض...</option>
          {patients.map(p => (
            <option key={p.id} value={p.id}>{p.name} - {p.phone}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">الفرع</label>
        <select
          required
          className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
          value={formData.clinic}
          onChange={e => setFormData({ ...formData, clinic: e.target.value })}
        >
          {branches.map(loc => (
            <option key={loc} value={loc}>{loc}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">التاريخ</label>
          <div className="relative">
              <input
                type="date"
                required
                className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
                value={formData.date}
                onChange={e => setFormData({ ...formData, date: e.target.value })}
              />
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">الوقت</label>
          <div className="relative">
              <input
                type="time"
                required
                className={`w-full px-4 py-2 rounded-xl bg-slate-50 border focus:ring-2 outline-none ${!scheduleStatus.isValid ? 'border-red-300 focus:ring-red-200' : 'border-slate-200 focus:ring-teal-500'}`}
                value={formData.time}
                onChange={e => setFormData({ ...formData, time: e.target.value })}
              />
              <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
          </div>
        </div>
      </div>

      {/* Schedule Availability Indicator */}
      {formData.clinic && (
          <div className={`text-xs px-3 py-2 rounded-lg flex items-center gap-2 ${scheduleStatus.isValid ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
              {scheduleStatus.isValid ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
              {scheduleStatus.message}
          </div>
      )}

      <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">نوع الزيارة</label>
            <select
                required
                className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none font-medium"
                value={formData.type}
                onChange={e => setFormData({ ...formData, type: e.target.value as AppointmentType })}
            >
                <option value="consultation">{AppointmentTypeLabels['consultation']}</option>
                <option value="followup">{AppointmentTypeLabels['followup']}</option>
                <option value="checkup">{AppointmentTypeLabels['checkup']}</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">المبلغ (ج.م)</label>
            <div className="relative">
                <input
                    type="number"
                    required
                    className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none font-bold text-slate-800"
                    value={formData.amount}
                    onChange={e => setFormData({ ...formData, amount: Number(e.target.value) })}
                />
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
            </div>
          </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">سبب الزيارة (اختياري)</label>
        <input
            type="text"
            placeholder="مثال: ألم أسنان، حشو..."
            className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
            value={formData.reason}
            onChange={e => setFormData({ ...formData, reason: e.target.value })}
        />
      </div>

      <div className="pt-4 flex gap-3">
        <button
          type="submit"
          disabled={!scheduleStatus.isValid}
          className="flex-1 bg-teal-600 text-white py-2 rounded-xl hover:bg-teal-700 transition-colors font-bold shadow-lg shadow-teal-600/20 disabled:bg-slate-300 disabled:shadow-none disabled:cursor-not-allowed"
        >
          حجز الموعد
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-6 bg-slate-100 text-slate-600 py-2 rounded-xl hover:bg-slate-200 transition-colors font-medium"
        >
          إلغاء
        </button>
      </div>
    </form>
  );
};