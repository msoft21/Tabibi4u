import React, { useState } from 'react';
import { Transaction } from '../../types';

interface TransactionFormProps {
  branches: string[];
  onSubmit: (transaction: Transaction) => void;
  onCancel: () => void;
}

export const TransactionForm: React.FC<TransactionFormProps> = ({ branches, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    type: 'income' as 'income' | 'expense',
    amount: '',
    description: '',
    clinic: branches[0] || '',
    date: new Date().toISOString().split('T')[0],
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.amount || !formData.description || !formData.clinic) return;

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      type: formData.type,
      amount: Number(formData.amount),
      description: formData.description,
      clinic: formData.clinic,
      date: formData.date,
    };

    onSubmit(newTransaction);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <label className={`cursor-pointer rounded-xl border-2 p-4 text-center font-bold transition-all ${formData.type === 'income' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-200 text-slate-500'}`}>
            <input type="radio" name="type" value="income" className="hidden" checked={formData.type === 'income'} onChange={() => setFormData({...formData, type: 'income'})} />
            إيراد (Income)
        </label>
        <label className={`cursor-pointer rounded-xl border-2 p-4 text-center font-bold transition-all ${formData.type === 'expense' ? 'border-red-500 bg-red-50 text-red-700' : 'border-slate-200 text-slate-500'}`}>
            <input type="radio" name="type" value="expense" className="hidden" checked={formData.type === 'expense'} onChange={() => setFormData({...formData, type: 'expense'})} />
            مصروف (Expense)
        </label>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">المبلغ (ج.م)</label>
        <input
          type="number"
          required
          min="0"
          className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none font-bold text-lg"
          value={formData.amount}
          onChange={e => setFormData({ ...formData, amount: e.target.value })}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">الوصف</label>
        <input
          type="text"
          required
          placeholder="مثال: كشف، فاتورة كهرباء، صيانة..."
          className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
          value={formData.description}
          onChange={e => setFormData({ ...formData, description: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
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
        <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">التاريخ</label>
            <input
            type="date"
            required
            className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none"
            value={formData.date}
            onChange={e => setFormData({ ...formData, date: e.target.value })}
            />
        </div>
      </div>

      <div className="pt-4 flex gap-3">
        <button
          type="submit"
          className="flex-1 bg-teal-600 text-white py-2 rounded-xl hover:bg-teal-700 transition-colors font-bold shadow-lg shadow-teal-600/20"
        >
          حفظ المعاملة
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