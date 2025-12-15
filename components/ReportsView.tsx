import React, { useState, useMemo } from 'react';
import { BarChart3, PieChart, TrendingUp, Download, Sparkles, RefreshCw, FileText, Printer, Filter } from 'lucide-react';
import { Transaction, Appointment, Patient, InventoryItem } from '../types';
import { generateClinicReport } from '../services/geminiService';
import { getChartData } from '../services/analyticsEngine';

interface ReportsViewProps {
  transactions: Transaction[];
  appointments: Appointment[];
  patients: Patient[];
  inventory?: InventoryItem[];
}

export const ReportsView: React.FC<ReportsViewProps> = ({ transactions, appointments, patients, inventory = [] }) => {
  const [aiReport, setAiReport] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<string>('all');

  // Extract unique branches from transactions for the filter
  const availableBranches = useMemo(() => {
      const branches = new Set(transactions.map(t => t.clinic));
      return Array.from(branches);
  }, [transactions]);

  // Filter Data
  const filteredTransactions = useMemo(() => 
      selectedBranch === 'all' ? transactions : transactions.filter(t => t.clinic === selectedBranch),
  [transactions, selectedBranch]);

  const filteredAppointments = useMemo(() => 
      selectedBranch === 'all' ? appointments : appointments.filter(a => a.clinic === selectedBranch),
  [appointments, selectedBranch]);

  // Local Analytics Calculation
  const totalIncome = filteredTransactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpenses = filteredTransactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const netProfit = totalIncome - totalExpenses;
  const profitMargin = totalIncome > 0 ? Math.round((netProfit / totalIncome) * 100) : 0;
  
  const chartData = useMemo(() => getChartData(filteredTransactions), [filteredTransactions]);
  const maxRevenue = Math.max(...chartData.revenue) || 1;
  const normalizedRevenue = chartData.revenue.map(r => (r / maxRevenue) * 100);

  const handleGenerateReport = async () => {
      setIsLoading(true);
      const stats = {
          patients: patients.length,
          appointments: filteredAppointments.length,
          income: totalIncome,
          expenses: totalExpenses
      };
      const report = await generateClinicReport(stats);
      setAiReport(report);
      setIsLoading(false);
  };

  const printDetailedReport = (type: 'financial' | 'inventory' | 'patients') => {
      const printWindow = window.open('', '_blank');
      if (!printWindow) return;

      const dateStr = new Date().toLocaleDateString('ar-EG');
      let title = "";
      let content = "";
      const branchLabel = selectedBranch === 'all' ? 'جميع الفروع' : selectedBranch;

      if (type === 'financial') {
          title = `تقرير مالي مفصل - ${branchLabel}`;
          const sortedTrans = [...filteredTransactions].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
          content = `
            <div class="summary-box">
                <div><strong>إجمالي الإيرادات:</strong> ${totalIncome.toLocaleString()} ج.م</div>
                <div><strong>إجمالي المصروفات:</strong> ${totalExpenses.toLocaleString()} ج.م</div>
                <div><strong>صافي الربح:</strong> ${netProfit.toLocaleString()} ج.م</div>
            </div>
            <table>
                <thead>
                    <tr><th>التاريخ</th><th>النوع</th><th>الوصف</th><th>المبلغ</th><th>الفرع</th></tr>
                </thead>
                <tbody>
                    ${sortedTrans.map(t => `
                        <tr>
                            <td>${t.date.split('T')[0]}</td>
                            <td>${t.type === 'income' ? 'إيراد' : 'مصروف'}</td>
                            <td>${t.description}</td>
                            <td class="${t.type}">${t.amount.toLocaleString()}</td>
                             <td>${t.clinic}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
          `;
      } else if (type === 'inventory') {
          title = "تقرير المخزون والموردين";
          // Inventory might be filtered if location is available in inventory items
          const displayInv = selectedBranch === 'all' ? inventory : inventory.filter(i => i.location === selectedBranch);
          
          content = `
             <div class="summary-box">
                <div><strong>الفرع:</strong> ${branchLabel}</div>
                <div><strong>عدد الأصناف:</strong> ${displayInv.length}</div>
                <div><strong>قيمة المخزون:</strong> ${displayInv.reduce((sum, i) => sum + (i.costPrice || 0) * i.quantity, 0).toLocaleString()} ج.م</div>
            </div>
            <table>
                <thead>
                    <tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th><th>الفرع</th></tr>
                </thead>
                <tbody>
                    ${displayInv.map(i => `
                        <tr>
                            <td>${i.name}</td>
                            <td>${i.quantity} ${i.unit}</td>
                            <td>${i.costPrice || 0}</td>
                            <td>${((i.costPrice || 0) * i.quantity).toLocaleString()}</td>
                            <td>${i.location || '-'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
          `;
      }

      const html = `
        <!DOCTYPE html>
        <html dir="rtl" lang="ar">
        <head>
            <title>${title}</title>
            <style>
                @import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@400;700&display=swap');
                body { font-family: 'Tajawal', sans-serif; padding: 40px; }
                h1 { text-align: center; color: #0f766e; }
                .date { text-align: center; color: #64748b; margin-bottom: 30px; }
                .summary-box { display: flex; justify-content: space-around; background: #f1f5f9; padding: 20px; border-radius: 10px; margin-bottom: 30px; border: 1px solid #e2e8f0; }
                table { width: 100%; border-collapse: collapse; }
                th { background: #0f766e; color: white; padding: 10px; text-align: right; }
                td { padding: 10px; border-bottom: 1px solid #e2e8f0; }
                .income { color: green; font-weight: bold; }
                .expense { color: red; font-weight: bold; }
                @media print {
                    button { display: none; }
                }
            </style>
        </head>
        <body>
            <h1>${title}</h1>
            <p class="date">تاريخ التقرير: ${dateStr}</p>
            ${content}
            <script>window.print();</script>
        </body>
        </html>
      `;

      printWindow.document.write(html);
      printWindow.document.close();
  };

  return (
    <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
                <h2 className="text-2xl font-bold text-slate-800">التقارير والتحليلات</h2>
                <p className="text-slate-500 text-sm">تحليلات دقيقة وتقارير قابلة للطباعة</p>
            </div>
            
            {/* Branch Filter */}
            <div className="relative">
                <select 
                    value={selectedBranch}
                    onChange={(e) => setSelectedBranch(e.target.value)}
                    className="appearance-none bg-white border border-slate-200 text-slate-700 py-2 pl-4 pr-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer text-sm font-medium shadow-sm"
                >
                    <option value="all">جميع الفروع</option>
                    {availableBranches.map(b => (
                        <option key={b} value={b}>{b}</option>
                    ))}
                </select>
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
            </div>
        </div>

        {/* Print Actions */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="font-bold text-slate-800 mb-4">تصدير وطباعة التقارير</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button onClick={() => printDetailedReport('financial')} className="flex items-center justify-center gap-3 p-4 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100 hover:bg-emerald-100 transition-colors font-bold">
                    <FileText size={20} />
                    طباعة التقرير المالي
                </button>
                <button onClick={() => printDetailedReport('inventory')} className="flex items-center justify-center gap-3 p-4 bg-blue-50 text-blue-700 rounded-xl border border-blue-100 hover:bg-blue-100 transition-colors font-bold">
                    <Printer size={20} />
                    طباعة تقرير المخزون
                </button>
                <button onClick={() => window.print()} className="flex items-center justify-center gap-3 p-4 bg-slate-50 text-slate-700 rounded-xl border border-slate-200 hover:bg-slate-100 transition-colors font-bold">
                    <Download size={20} />
                    طباعة الشاشة الحالية
                </button>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                        <TrendingUp size={20} className="text-teal-600" />
                        نمو الإيرادات - {selectedBranch === 'all' ? 'كلي' : selectedBranch}
                    </h3>
                </div>
                <div className="h-64 flex items-end justify-between gap-2 px-2">
                    {normalizedRevenue.map((height, index) => (
                        <div key={index} className="flex-1 flex flex-col items-center gap-2 group">
                            <div className="w-full relative">
                                <div 
                                    className="w-full bg-teal-100 rounded-t-lg group-hover:bg-teal-200 transition-all duration-500 relative overflow-hidden"
                                    style={{ height: `${height}%` }}
                                >
                                    <div className="absolute bottom-0 w-full bg-teal-500/20 h-full"></div>
                                </div>
                                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                    {chartData.revenue[index].toLocaleString()} ج.م
                                </div>
                            </div>
                            <span className="text-xs text-slate-400 font-medium">{chartData.months[index]}</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-center items-center text-center hover:shadow-md transition-all group">
                    <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <PieChart size={32} />
                    </div>
                    <h4 className="text-slate-500 text-sm mb-1">إجمالي المرضى</h4>
                    <p className="text-3xl font-bold text-slate-800">{patients.length}</p>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-center items-center text-center hover:shadow-md transition-all group">
                    <div className="w-16 h-16 bg-orange-50 text-orange-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <BarChart3 size={32} />
                    </div>
                    <h4 className="text-slate-500 text-sm mb-1">هامش الربح</h4>
                    <p className="text-3xl font-bold text-slate-800">{profitMargin}%</p>
                </div>

                <div className="col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <h4 className="font-bold text-slate-800 mb-4">كفاءة العيادات</h4>
                    <div className="space-y-4">
                        {availableBranches.map(branch => {
                             const branchApps = appointments.filter(a => a.clinic === branch);
                             const completed = branchApps.filter(a => a.status === 'تم الكشف').length;
                             const rate = branchApps.length > 0 ? Math.round((completed / branchApps.length) * 100) : 0;
                             
                             return (
                                <div key={branch}>
                                    <div className="flex justify-between text-sm text-slate-600 mb-1">
                                        <span>{branch}</span>
                                        <span>{rate}% اكتمال</span>
                                    </div>
                                    <div className="w-full bg-slate-100 rounded-full h-2">
                                        <div className="bg-teal-500 h-2 rounded-full" style={{ width: `${rate}%` }}></div>
                                    </div>
                                </div>
                             );
                        })}
                        {availableBranches.length === 0 && (
                            <p className="text-center text-slate-400 text-sm">لا توجد بيانات للفروع بعد</p>
                        )}
                    </div>
                </div>
            </div>
        </div>

        {/* AI Analysis */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
            
            <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                        <Sparkles className="text-teal-400" size={24} />
                        <div>
                            <h3 className="text-xl font-bold">التحليل الذكي للأداء</h3>
                            <p className="text-slate-400 text-sm">تحليل فوري باستخدام الذكاء الاصطناعي</p>
                        </div>
                    </div>
                    <button 
                        onClick={handleGenerateReport} 
                        disabled={isLoading}
                        className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors disabled:opacity-50"
                    >
                        {isLoading ? <RefreshCw className="animate-spin" size={16} /> : <Sparkles size={16} />}
                        {isLoading ? 'جاري التحليل...' : 'إنشاء تقرير ذكي'}
                    </button>
                </div>
                
                <div className="bg-white/5 rounded-xl p-6 border border-white/10 min-h-[150px]">
                    {aiReport ? (
                        <div className="prose prose-invert prose-sm max-w-none">
                            <p className="whitespace-pre-line leading-relaxed">{aiReport}</p>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-slate-400">
                            <Sparkles size={32} className="mb-2 opacity-50" />
                            <p>اضغط على زر التحليل للحصول على رؤى حول أداء العيادة</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    </div>
  );
};