import React, { useState, useEffect } from 'react';
import { Patient } from '../../types';

interface PatientFormProps {
  initialData?: Patient | null;
  onSubmit: (patient: Patient) => void;
  onCancel: () => void;
}

export const PatientForm: React.FC<PatientFormProps> = ({ initialData, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<Partial<Patient>>({
    name: '',
    phone: '',
    age: 0,
    gender: 'ذكر',
    medicalHistory: [],
    notes: '',
  });

  const [historyInput, setHistoryInput] = useState('');

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Basic validation
    if (!formData.name || !formData.phone) return;

    const patientToSubmit = {
      ...formData,
      id: initialData?.id || crypto.randomUUID(), // Generate ID if new
      medicalHistory: formData.medicalHistory || [],
    } as Patient;

    onSubmit(patientToSubmit);
  };

  const addHistoryItem = () => {
    if (historyInput.trim()) {
      setFormData({
        ...formData,
        medicalHistory: [...(formData.medicalHistory || []), historyInput.trim()]
      });
      setHistoryInput('');
    }
  };

  const removeHistoryItem = (index: number) => {
    const newHistory = [...(formData.medicalHistory || [])];
    newHistory.splice(index, 1);
    setFormData({ ...formData, medicalHistory: newHistory });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">اسم المريض</label>
        <input
          type="text"
          required
          className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
          value={formData.name}
          onChange={e => setFormData({ ...formData, name: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">رقم الهاتف</label>
          <input
            type="tel"
            required
            className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
            value={formData.phone}
            onChange={e => setFormData({ ...formData, phone: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">العمر</label>
          <input
            type="number"
            required
            className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
            value={formData.age || ''}
            onChange={e => setFormData({ ...formData, age: Number(e.target.value) })}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">النوع</label>
        <div className="flex gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="gender"
              value="ذكر"
              checked={formData.gender === 'ذكر'}
              onChange={() => setFormData({ ...formData, gender: 'ذكر' })}
              className="text-teal-600 focus:ring-teal-500"
            />
            <span>ذكر</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="gender"
              value="أنثى"
              checked={formData.gender === 'أنثى'}
              onChange={() => setFormData({ ...formData, gender: 'أنثى' })}
              className="text-teal-600 focus:ring-teal-500"
            />
            <span>أنثى</span>
          </label>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">التاريخ المرضي (مزمن)</label>
        <div className="flex gap-2 mb-2">
            <input 
                type="text" 
                value={historyInput}
                onChange={e => setHistoryInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addHistoryItem())}
                placeholder="مثال: سكري، ضغط..."
                className="flex-1 px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
            />
            <button 
                type="button" 
                onClick={addHistoryItem}
                className="bg-slate-200 text-slate-700 px-4 py-2 rounded-xl hover:bg-slate-300 transition-colors"
            >
                إضافة
            </button>
        </div>
        <div className="flex flex-wrap gap-2">
            {formData.medicalHistory?.map((item, idx) => (
                <span key={idx} className="bg-red-50 text-red-600 px-3 py-1 rounded-full text-sm flex items-center gap-1 border border-red-100">
                    {item}
                    <button type="button" onClick={() => removeHistoryItem(idx)} className="hover:text-red-800">×</button>
                </span>
            ))}
        </div>
      </div>
      
      <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">ملاحظات عامة</label>
          <textarea
              className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none resize-none h-24"
              value={formData.notes}
              onChange={e => setFormData({ ...formData, notes: e.target.value })}
          ></textarea>
      </div>

      <div className="pt-4 flex gap-3">
        <button
          type="submit"
          className="flex-1 bg-teal-600 text-white py-2 rounded-xl hover:bg-teal-700 transition-colors font-bold shadow-lg shadow-teal-600/20"
        >
          {initialData ? 'حفظ التعديلات' : 'إضافة المريض'}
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