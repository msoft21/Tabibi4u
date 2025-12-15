import React, { useMemo } from 'react';
import { Users, Calendar, DollarSign, Activity, TrendingUp, Clock, AlertTriangle, Lightbulb, Check, X, MessageCircle } from 'lucide-react';
import { Appointment, ClinicLocation, Transaction, Patient, AppointmentStatus } from '../types';
import { generateSmartAlerts, calculateKPIs } from '../services/analyticsEngine';

interface DashboardViewProps {
  appointments: Appointment[];
  transactions: Transaction[];
  patients: Patient[];
  currentClinic: ClinicLocation | 'all';
  onNewAppointment: () => void;
  onNewPatient: () => void;
  onChangeView: (view: string) => void;
  onUpdateStatus?: (id: string, status: AppointmentStatus) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ 
    appointments, 
    transactions, 
    patients,
    currentClinic,
    onNewAppointment,
    onNewPatient,
    onChangeView,
    onUpdateStatus
}) => {
  
  // 1. Data Filtering
  const filteredAppointments = useMemo(() => currentClinic === 'all' 
    ? appointments 
    : appointments.filter(a => a.clinic === currentClinic), [appointments, currentClinic]);

  const filteredTransactions = useMemo(() => currentClinic === 'all'
    ? transactions
    : transactions.filter(t => t.clinic === currentClinic), [transactions, currentClinic]);

  // 2. Real-time Calculation using Internal Engine
  const kpis = useMemo(() => calculateKPIs(filteredAppointments, filteredTransactions, patients), [filteredAppointments, filteredTransactions, patients]);
  const smartAlerts = useMemo(() => generateSmartAlerts(filteredAppointments, filteredTransactions), [filteredAppointments, filteredTransactions]);

  // 3. Today's Context
  const todayAppointments = filteredAppointments
        .filter(a => new Date(a.date).toDateString() === new Date().toDateString())
        .sort((a, b) => a.time.localeCompare(b.time));
        
  const pendingAppointments = todayAppointments.filter(a => a.status === AppointmentStatus.Scheduled).length;

  const getPatientPhone = (id: string) => patients.find(p => p.id === id)?.phone;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Smart Alerts Section - Shows only if alerts exist */}
      {smartAlerts.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {smartAlerts.map(alert => (
                  <div key={alert.id} className={`p-4 rounded-2xl border flex items-start gap-4 ${
                      alert.type === 'critical' ? 'bg-red-50 border-red-200 text-red-800' : 
                      alert.type === 'warning' ? 'bg-amber-50 border-amber-200 text-amber-800' : 
                      'bg-blue-50 border-blue-200 text-blue-800'
                  }`}>
                      <div className={`p-2 rounded-full shrink-0 ${
                          alert.type === 'critical' ? 'bg-red-100' : 
                          alert.type === 'warning' ? 'bg-amber-100' : 'bg-blue-100'
                      }`}>
                          {alert.type === 'critical' ? <AlertTriangle size={20} /> : <Lightbulb size={20} />}
                      </div>
                      <div className="flex-1">
                          <h4 className="font-bold text-sm mb-1">{alert.title}</h4>
                          <p className="text-sm opacity-90 leading-relaxed">{alert.message}</p>
                          {alert.action && (
                              <button 
                                onClick={() => onChangeView(alert.action === 'الذهاب للحسابات' ? 'accounting' : 'appointments')}
                                className="text-xs font-bold underline mt-2 hover:opacity-75"
                              >
                                {alert.action}
                              </button>
                          )}
                      </div>
                  </div>
              ))}
          </div>
      )}

      {/* Main KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between hover:shadow-md transition-shadow">
            <div>
                <p className="text-slate-500 text-sm mb-1">مواعيد اليوم</p>
                <h3 className="text-3xl font-bold text-slate-800">{todayAppointments.length}</h3>
                <span className="text-xs text-orange-500 font-medium">{pendingAppointments} في الانتظار</span>
            </div>
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center">
                <Calendar size={24} />
            </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between hover:shadow-md transition-shadow">
            <div>
                <p className="text-slate-500 text-sm mb-1">صافي الربح</p>
                <h3 className="text-3xl font-bold text-emerald-600">{kpis.netProfit.toLocaleString()}</h3>
                <span className="text-xs text-slate-400">العملة: ج.م</span>
            </div>
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center">
                <DollarSign size={24} />
            </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between hover:shadow-md transition-shadow">
            <div>
                <p className="text-slate-500 text-sm mb-1">معدل الإلغاء</p>
                <h3 className={`text-3xl font-bold ${Number(kpis.cancellationRate) > 20 ? 'text-red-500' : 'text-slate-800'}`}>
                    {kpis.cancellationRate}%
                </h3>
                <span className="text-xs text-slate-400">المعدل الطبيعي: 15%</span>
            </div>
            <div className="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center">
                <TrendingUp size={24} className="rotate-180" />
            </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between hover:shadow-md transition-shadow">
            <div>
                <p className="text-slate-500 text-sm mb-1">العائد/مريض</p>
                <h3 className="text-3xl font-bold text-indigo-600">{kpis.avgRevenuePerPatient}</h3>
                <span className="text-xs text-slate-400">متوسط قيمة الكشف</span>
            </div>
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center">
                <Activity size={24} />
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Schedule */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <h2 className="font-bold text-lg text-slate-800">جدول اليوم</h2>
                <button onClick={() => onChangeView('appointments')} className="text-teal-600 text-sm hover:underline">عرض الجدول الكامل</button>
            </div>
            <div className="divide-y divide-slate-50 max-h-[400px] overflow-y-auto">
                {todayAppointments.length > 0 ? todayAppointments.map(app => {
                    const phone = getPatientPhone(app.patientId);
                    return (
                        <div key={app.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors group">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 font-bold shrink-0">
                                    {app.patientName.charAt(0)}
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-800 flex items-center gap-2">
                                        {app.patientName}
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full ${app.type === 'consultation' ? 'bg-blue-50 text-blue-600' : 'bg-orange-50 text-orange-600'}`}>
                                            {app.type === 'consultation' ? 'كشف' : 'إعادة'}
                                        </span>
                                    </h4>
                                    <div className="flex items-center gap-2 text-sm text-slate-500">
                                        <Clock size={14} />
                                        <span>{app.time}</span>
                                        <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                                        <span>{app.clinic}</span>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-2">
                                {/* Quick Actions */}
                                {app.status === AppointmentStatus.Scheduled && (
                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                        {phone && (
                                            <a 
                                                href={`https://wa.me/2${phone}?text=أهلاً بك في عيادة د. محمد. نذكرك بموعدك اليوم الساعة ${app.time}.`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="w-8 h-8 rounded-full bg-green-50 text-green-600 hover:bg-green-100 flex items-center justify-center"
                                                title="إرسال تذكير واتساب"
                                            >
                                                <MessageCircle size={16} />
                                            </a>
                                        )}
                                        {onUpdateStatus && (
                                            <>
                                                <button 
                                                    onClick={() => onUpdateStatus(app.id, AppointmentStatus.Completed)}
                                                    className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 hover:bg-emerald-100 flex items-center justify-center"
                                                    title="إتمام الكشف"
                                                >
                                                    <Check size={16} />
                                                </button>
                                                <button 
                                                    onClick={() => onUpdateStatus(app.id, AppointmentStatus.Cancelled)}
                                                    className="w-8 h-8 rounded-full bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center"
                                                    title="إلغاء الموعد"
                                                >
                                                    <X size={16} />
                                                </button>
                                            </>
                                        )}
                                    </div>
                                )}

                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                    app.status === AppointmentStatus.Scheduled ? 'bg-blue-50 text-blue-600' :
                                    app.status === AppointmentStatus.Completed ? 'bg-emerald-50 text-emerald-600' : 
                                    app.status === AppointmentStatus.Cancelled ? 'bg-red-50 text-red-600' :
                                    'bg-orange-50 text-orange-600'
                                }`}>
                                    {app.status}
                                </span>
                            </div>
                        </div>
                    );
                }) : (
                    <div className="p-12 flex flex-col items-center justify-center text-slate-400 gap-2">
                        <Calendar size={48} className="text-slate-200" />
                        <p>لا توجد مواعيد متبقية لليوم</p>
                        <button onClick={onNewAppointment} className="mt-2 text-teal-600 font-bold text-sm hover:underline">إضافة موعد</button>
                    </div>
                )}
            </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 h-fit">
            <h3 className="font-bold text-slate-800 mb-4">إجراءات سريعة</h3>
            <div className="grid grid-cols-2 gap-3">
                <button 
                    onClick={onNewAppointment}
                    className="p-3 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors flex flex-col items-center justify-center gap-2 text-sm font-medium"
                >
                    <Calendar size={20} />
                    حجز جديد
                </button>
                <button 
                    onClick={onNewPatient}
                    className="p-3 rounded-xl bg-purple-50 text-purple-600 hover:bg-purple-100 transition-colors flex flex-col items-center justify-center gap-2 text-sm font-medium"
                >
                    <Users size={20} />
                    إضافة مريض
                </button>
                <button 
                    onClick={() => onChangeView('accounting')}
                    className="p-3 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors flex flex-col items-center justify-center gap-2 text-sm font-medium"
                >
                    <DollarSign size={20} />
                    تسجيل إيراد
                </button>
                <button 
                    onClick={() => onChangeView('reports')}
                    className="p-3 rounded-xl bg-orange-50 text-orange-600 hover:bg-orange-100 transition-colors flex flex-col items-center justify-center gap-2 text-sm font-medium"
                >
                    <TrendingUp size={20} />
                    تقرير
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};