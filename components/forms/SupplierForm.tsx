import React, { useState } from 'react';
import { Supplier } from '../../types';

interface SupplierFormProps {
  initialData?: Supplier | null;
  onSubmit: (supplier: Supplier) => void;
  onCancel: () => void;
}

export const SupplierForm: React.FC<SupplierFormProps> = ({ initialData, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<Partial<Supplier>>(initialData || {
    name: '',
    phone: '',
    companyName: '',
    address: '',
    notes: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) return;

    const newSupplier: Supplier = {
      id: initialData?.id || crypto.randomUUID(),
      name: formData.name!,
      phone: formData.phone!,
      companyName: formData.companyName,
      address: formData.address,
      notes: formData.notes
    };

    onSubmit(newSupplier);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">اسم المورد (الشخص المسؤول)</label>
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
            <label className="block text-sm font-medium text-slate-700 mb-1">اسم الشركة</label>
            <input
            type="text"
            className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
            value={formData.companyName}
            onChange={e => setFormData({ ...formData, companyName: e.target.value })}
            />
        </div>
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
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">العنوان</label>
        <input
          type="text"
          className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
          value={formData.address}
          onChange={e => setFormData({ ...formData, address: e.target.value })}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">ملاحظات</label>
        <textarea
          className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none h-20 resize-none"
          value={formData.notes}
          onChange={e => setFormData({ ...formData, notes: e.target.value })}
        ></textarea>
      </div>

      <div className="pt-4 flex gap-3">
        <button
          type="submit"
          className="flex-1 bg-teal-600 text-white py-2 rounded-xl hover:bg-teal-700 transition-colors font-bold shadow-lg shadow-teal-600/20"
        >
          {initialData ? 'حفظ التعديلات' : 'إضافة مورد'}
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