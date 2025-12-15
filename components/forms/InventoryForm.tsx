import React, { useState } from 'react';
import { InventoryItem, Supplier } from '../../types';

interface InventoryFormProps {
  initialData?: InventoryItem | null;
  suppliers: Supplier[];
  branches: string[];
  onSubmit: (item: InventoryItem) => void;
  onCancel: () => void;
}

export const InventoryForm: React.FC<InventoryFormProps> = ({ initialData, suppliers, branches, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<Partial<InventoryItem>>(initialData || {
    name: '',
    category: 'medical',
    quantity: 0,
    unit: 'قطعة',
    minThreshold: 10,
    expiryDate: '',
    location: branches[0] || '',
    costPrice: 0,
    supplierId: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    const newItem: InventoryItem = {
      id: initialData?.id || crypto.randomUUID(),
      name: formData.name!,
      category: formData.category || 'medical',
      quantity: Number(formData.quantity),
      unit: formData.unit || 'قطعة',
      minThreshold: Number(formData.minThreshold),
      expiryDate: formData.expiryDate,
      location: formData.location,
      costPrice: Number(formData.costPrice),
      supplierId: formData.supplierId
    };

    onSubmit(newItem);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">اسم الصنف</label>
        <input
          type="text"
          required
          placeholder="مثال: سرنجات 5سم، شاش، قفازات..."
          className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
          value={formData.name}
          onChange={e => setFormData({ ...formData, name: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">التصنيف</label>
          <select
            className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
            value={formData.category}
            onChange={e => setFormData({ ...formData, category: e.target.value as any })}
          >
            <option value="medical">مستلزمات طبية</option>
            <option value="medicine">أدوية</option>
            <option value="general">عام / مكتبية</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">الموقع / الفرع</label>
          <select
            className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
            value={formData.location}
            onChange={e => setFormData({ ...formData, location: e.target.value })}
          >
            <option value="">غير محدد</option>
            {branches.map(loc => (
                <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">الكمية الحالية</label>
          <input
            type="number"
            required
            className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none font-bold"
            value={formData.quantity}
            onChange={e => setFormData({ ...formData, quantity: Number(e.target.value) })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">الوحدة</label>
          <input
            type="text"
            placeholder="علبة، قطعة..."
            className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
            value={formData.unit}
            onChange={e => setFormData({ ...formData, unit: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">الحد الأدنى</label>
          <input
            type="number"
            title="سيظهر تنبيه عندما تقل الكمية عن هذا الرقم"
            className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none text-red-600"
            value={formData.minThreshold}
            onChange={e => setFormData({ ...formData, minThreshold: Number(e.target.value) })}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">سعر التكلفة (للوحدة)</label>
            <input
                type="number"
                className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
                value={formData.costPrice}
                onChange={e => setFormData({ ...formData, costPrice: Number(e.target.value) })}
            />
        </div>
        <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">تاريخ الصلاحية</label>
            <input
                type="date"
                className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
                value={formData.expiryDate}
                onChange={e => setFormData({ ...formData, expiryDate: e.target.value })}
            />
        </div>
      </div>

      <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">المورد</label>
          <select
            className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
            value={formData.supplierId}
            onChange={e => setFormData({ ...formData, supplierId: e.target.value })}
          >
              <option value="">بدون مورد</option>
              {suppliers.map(s => (
                  <option key={s.id} value={s.id}>{s.name} {s.companyName ? `(${s.companyName})` : ''}</option>
              ))}
          </select>
      </div>

      <div className="pt-4 flex gap-3">
        <button
          type="submit"
          className="flex-1 bg-teal-600 text-white py-2 rounded-xl hover:bg-teal-700 transition-colors font-bold shadow-lg shadow-teal-600/20"
        >
          {initialData ? 'حفظ التعديلات' : 'إضافة الصنف'}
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