import { Appointment, Transaction, Patient, SmartAlert, AppointmentStatus } from '../types';

export const calculateKPIs = (appointments: Appointment[], transactions: Transaction[], patients: Patient[]) => {
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpenses = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  
  const completedAppointments = appointments.filter(a => a.status === AppointmentStatus.Completed).length;
  const cancelledAppointments = appointments.filter(a => a.status === AppointmentStatus.Cancelled || a.status === AppointmentStatus.NoShow).length;
  const totalAppointments = appointments.length;

  const cancellationRate = totalAppointments > 0 ? (cancelledAppointments / totalAppointments) * 100 : 0;
  const avgRevenuePerPatient = completedAppointments > 0 ? totalIncome / completedAppointments : 0;

  return {
    netProfit: totalIncome - totalExpenses,
    cancellationRate: cancellationRate.toFixed(1),
    avgRevenuePerPatient: Math.round(avgRevenuePerPatient),
    patientGrowth: patients.length 
  };
};

export const generateSmartAlerts = (appointments: Appointment[], transactions: Transaction[]): SmartAlert[] => {
  const alerts: SmartAlert[] = [];

  // 1. Check Cancellation Rate Logic
  const cancelledCount = appointments.filter(a => a.status === AppointmentStatus.Cancelled).length;
  if (appointments.length > 5 && (cancelledCount / appointments.length) > 0.2) {
    alerts.push({
      id: 'alert-cancel',
      type: 'warning',
      title: 'ارتفاع معدل الإلغاء',
      message: 'لاحظنا ارتفاعاً في نسبة إلغاء المواعيد هذا الأسبوع (أكثر من 20%). يرجى مراجعة نظام التأكيد مع السكرتارية.',
      action: 'مراجعة المواعيد'
    });
  }

  // 2. Financial Logic
  const expenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const income = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  
  if (income > 0 && expenses > (income * 0.7)) {
    alerts.push({
      id: 'alert-finance',
      type: 'critical',
      title: 'تنبيه مالي',
      message: 'المصروفات تجاوزت 70% من الإيرادات. يجب مراجعة بنود الإنفاق لضمان الربحية.',
      action: 'الذهاب للحسابات'
    });
  }

  // 3. Busy Hours Logic
  const hoursMap: Record<string, number> = {};
  appointments.forEach(app => {
    const hour = app.time.split(':')[0];
    hoursMap[hour] = (hoursMap[hour] || 0) + 1;
  });
  
  const busiestHour = Object.keys(hoursMap).reduce((a, b) => hoursMap[a] > hoursMap[b] ? a : b, '');
  if (busiestHour) {
      alerts.push({
          id: 'alert-busy',
          type: 'info',
          title: 'وقت الذروة',
          message: `الوقت الأكثر ازدحاماً في عيادتك هو الساعة ${busiestHour}:00. ننصح بزيادة طاقم التمريض في هذا الوقت.`,
      });
  }

  return alerts;
};

export const getChartData = (transactions: Transaction[]) => {
    // 1. Generate last 6 month names
    const months: string[] = [];
    const revenue: number[] = [];
    
    const today = new Date();
    
    for (let i = 5; i >= 0; i--) {
        const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const monthName = d.toLocaleString('ar-EG', { month: 'short' }); // e.g., يناير
        const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; // YYYY-MM
        
        months.push(monthName);
        
        // Sum income for this specific month
        const monthlyTotal = transactions
            .filter(t => t.type === 'income' && t.date.startsWith(monthKey))
            .reduce((sum, t) => sum + t.amount, 0);
            
        revenue.push(monthlyTotal);
    }

    // Fallback if no data (just so the chart isn't empty in demo)
    if (revenue.every(r => r === 0)) {
        return {
            months: months,
            revenue: [0, 0, 0, 0, 0, 0] // Return zeros if empty to encourage input
        }
    }

    return { months, revenue };
};