import React, { useState } from 'react';
import { Staff, UserRole, RoleLabels } from '../../types';

interface StaffFormProps {
  initialData?: Staff | null;
  branches: string[];
  onSubmit: (staff: Staff) => void;
  onCancel: () => void;
}

export const StaffForm: React.FC<StaffFormProps> = ({ initialData, branches, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<Partial<Staff>>(initialData || {
    name: '',
    role: '',
    systemRole: 'receptionist', // Default
    phone: '',
    email: '',
    joinDate: new Date().toISOString().split('T')[0],
    location: branches[0] || ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) return;

    // Map system role to a default display title if empty
    const displayRole = formData.role || RoleLabels[formData.systemRole as UserRole];

    const staffMember: Staff = {
      id: initialData?.id || crypto.randomUUID(),
      name: formData.name!,
      role: displayRole,
      systemRole: formData.systemRole as UserRole,
      phone: formData.phone!,
      email: formData.email,
      joinDate: formData.joinDate!,
      avatar: formData.avatar,
      location: formData.location
    };

    onSubmit(staffMember);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">الاسم رباعي</label>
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
          <label className="block text-sm font-medium text-slate-700 mb-1">الصلاحية (نوع المستخدم)</label>
          <select
            className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
            value={formData.systemRole}
            onChange={e => setFormData({ ...formData, systemRole: e.target.value as UserRole })}
          >
            {Object.entries(RoleLabels).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
            ))}
          </select>
          <p className="text-[10px] text-slate-400 mt-1">يحدد هذا الخيار الشاشات التي يمكن للموظف الوصول إليها.</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">المسمى الوظيفي (للعرض)</label>
          <input
            type="text"
            placeholder="مثال: مسؤول استقبال أول"
            className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
            value={formData.role}
            onChange={e => setFormData({ ...formData, role: e.target.value })}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">الفرع التابع له</label>
        <select
            className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
            value={formData.location}
            onChange={e => setFormData({ ...formData, location: e.target.value })}
        >
            <option value="">غير محدد</option>
            {branches.map(branch => (
                <option key={branch} value={branch}>{branch}</option>
            ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">تاريخ التعيين</label>
            <input
                type="date"
                required
                className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
                value={formData.joinDate}
                onChange={e => setFormData({ ...formData, joinDate: e.target.value })}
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

      <div className="pt-4 flex gap-3">
        <button
          type="submit"
          className="flex-1 bg-teal-600 text-white py-2 rounded-xl hover:bg-teal-700 transition-colors font-bold shadow-lg shadow-teal-600/20"
        >
          {initialData ? 'حفظ التعديلات' : 'إضافة الموظف'}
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