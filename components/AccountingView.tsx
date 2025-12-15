import React, { useState } from 'react';
import { Transaction, ClinicLocation } from '../types';
import { DollarSign, ArrowUpRight, ArrowDownLeft, Filter, Wallet, Calendar, Plus } from 'lucide-react';

interface AccountingViewProps {
  transactions: Transaction[];
  onAddTransaction: () => void;
}

export const AccountingView: React.FC<AccountingViewProps> = ({ transactions, onAddTransaction }) => {
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [filterDate, setFilterDate] = useState<string>('');

  const filteredTransactions = transactions.filter(t => {
      const matchType = filterType === 'all' || t.type === filterType;
      const matchDate = !filterDate || t.date.startsWith(filterDate);
      return matchType && matchDate;
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const income = filteredTransactions.reduce((acc, t) => t.type === 'income' ? acc + t.amount : acc, 0);
  const expenses = filteredTransactions.reduce((acc, t) => t.type === 'expense' ? acc + t.amount : acc, 0);

  return (
    <div className="animate-fade-in space-y-6">
        {/* Header Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-emerald-600 text-white p-6 rounded-2xl shadow-lg shadow-emerald-500/20 relative overflow-hidden">
                <div className="relative z-10">
                    <p className="text-emerald-100 mb-2 flex items-center gap-2">
                        <ArrowUpRight size={18} />
                        إجمالي الإيرادات
                    </p>
                    <h3 className="text-3xl font-bold">{income.toLocaleString()} <span className="text-sm opacity-70">ج.م</span></h3>
                </div>
                <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
            </div>

            <div className="bg-rose-600 text-white p-6 rounded-2xl shadow-lg shadow-rose-500/20 relative overflow-hidden">
                <div className="relative z-10">
                    <p className="text-rose-100 mb-2 flex items-center gap-2">
                        <ArrowDownLeft size={18} />
                        إجمالي المصروفات
                    </p>
                    <h3 className="text-3xl font-bold">{expenses.toLocaleString()} <span className="text-sm opacity-70">ج.م</span></h3>
                </div>
                <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-center">
                <p className="text-slate-500 mb-2 flex items-center gap-2">
                    <Wallet size={18} className="text-blue-500" />
                    صافي الربح
                </p>
                <h3 className={`text-3xl font-bold ${income - expenses >= 0 ? 'text-slate-800' : 'text-red-600'}`}>
                    {(income - expenses).toLocaleString()} <span className="text-sm text-slate-400 font-normal">ج.م</span>
                </h3>
            </div>
        </div>

        {/* Filters & Actions */}
        <div className="bg-white p-4 rounded-2xl border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4 flex-1 w-full md:w-auto">
                 <div className="flex bg-slate-100 p-1 rounded-xl">
                    <button onClick={() => setFilterType('all')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${filterType === 'all' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500'}`}>الكل</button>
                    <button onClick={() => setFilterType('income')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${filterType === 'income' ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-500'}`}>إيرادات</button>
                    <button onClick={() => setFilterType('expense')} className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${filterType === 'expense' ? 'bg-white shadow-sm text-rose-600' : 'text-slate-500'}`}>مصروفات</button>
                 </div>
                 <div className="relative">
                     <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                     <input 
                        type="month" 
                        className="pl-4 pr-10 py-2 rounded-xl bg-slate-50 border-none focus:ring-2 focus:ring-teal-500 outline-none text-sm text-slate-600"
                        value={filterDate}
                        onChange={(e) => setFilterDate(e.target.value)}
                     />
                 </div>
            </div>
            
            <button 
                onClick={onAddTransaction}
                className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-xl flex items-center gap-2 font-bold shadow-lg shadow-slate-800/20 transition-all"
            >
                <Plus size={18} />
                تسجيل معاملة
            </button>
        </div>

        {/* Transactions Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
             <table className="w-full text-right">
                 <thead className="text-slate-500 text-sm bg-slate-50 font-medium">
                     <tr>
                         <th className="p-4 rounded-r-lg">نوع المعاملة</th>
                         <th className="p-4">الوصف</th>
                         <th className="p-4">العيادة</th>
                         <th className="p-4">التاريخ</th>
                         <th className="p-4 rounded-l-lg text-left">المبلغ</th>
                     </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-50">
                     {filteredTransactions.length > 0 ? filteredTransactions.map(t => (
                         <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                             <td className="p-4">
                                 <span className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1 ${t.type === 'income' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                     {t.type === 'income' ? <ArrowUpRight size={12} /> : <ArrowDownLeft size={12} />}
                                     {t.type === 'income' ? 'إيراد' : 'مصروف'}
                                 </span>
                             </td>
                             <td className="p-4 text-slate-700 font-medium">{t.description}</td>
                             <td className="p-4 text-sm text-slate-500">{t.clinic}</td>
                             <td className="p-4 text-sm text-slate-500 font-mono">{t.date.split('T')[0]}</td>
                             <td className="p-4 text-left">
                                 <span className={`font-bold text-lg ${t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                                     {t.type === 'expense' ? '-' : '+'}{t.amount.toLocaleString()}
                                 </span>
                             </td>
                         </tr>
                     )) : (
                         <tr>
                             <td colSpan={5} className="p-10 text-center text-slate-400">لا توجد معاملات مسجلة في هذه الفترة</td>
                         </tr>
                     )}
                 </tbody>
             </table>
        </div>
    </div>
  );
};