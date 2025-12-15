import React, { useState } from 'react';
import { ChevronRight, ChevronLeft, Clock } from 'lucide-react';
import { Appointment } from '../types';

interface CalendarViewProps {
  appointments: Appointment[];
  onSelectDate: (date: string) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ appointments, onSelectDate }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay(); // 0 = Sun
  
  // Adjust for RTL (Sunday start is standard, but display might need tweaking if Monday start desired. Keep standard Sun-Sat)
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blanks = Array.from({ length: firstDayOfMonth }, (_, i) => i);

  const monthNames = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const getAppointmentsForDay = (day: number) => {
    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return appointments.filter(a => a.date.split('T')[0] === dateStr);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden animate-fade-in">
      <div className="p-4 flex items-center justify-between border-b border-slate-100 bg-slate-50">
        <button onClick={prevMonth} className="p-2 hover:bg-white rounded-full transition-colors"><ChevronRight /></button>
        <h3 className="text-lg font-bold text-slate-800">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </h3>
        <button onClick={nextMonth} className="p-2 hover:bg-white rounded-full transition-colors"><ChevronLeft /></button>
      </div>
      
      <div className="grid grid-cols-7 text-center text-sm font-bold text-slate-500 bg-slate-50 border-b border-slate-100">
        <div className="py-3">الأحد</div>
        <div className="py-3">الاثنين</div>
        <div className="py-3">الثلاثاء</div>
        <div className="py-3">الأربعاء</div>
        <div className="py-3">الخميس</div>
        <div className="py-3">الجمعة</div>
        <div className="py-3">السبت</div>
      </div>

      <div className="grid grid-cols-7 bg-white">
        {blanks.map((_, i) => (
          <div key={`blank-${i}`} className="h-32 border-b border-l border-slate-50 bg-slate-50/30"></div>
        ))}
        {days.map(day => {
          const dayAppointments = getAppointmentsForDay(day);
          const isToday = new Date().toDateString() === new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toDateString();
          
          return (
            <div 
                key={day} 
                className={`h-32 border-b border-l border-slate-100 p-2 transition-colors hover:bg-blue-50/30 cursor-pointer overflow-hidden group relative ${isToday ? 'bg-blue-50/50' : ''}`}
                onClick={() => onSelectDate(`${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`)}
            >
              <span className={`text-sm font-bold inline-block w-7 h-7 leading-7 text-center rounded-full mb-1 ${isToday ? 'bg-blue-600 text-white shadow-md' : 'text-slate-700'}`}>
                {day}
              </span>
              <div className="space-y-1 mt-1">
                {dayAppointments.slice(0, 3).map(app => (
                    <div key={app.id} className="text-[10px] px-2 py-1 rounded-md bg-white border border-slate-200 text-slate-600 truncate flex items-center gap-1 shadow-sm">
                        <Clock size={10} className="text-teal-500" />
                        {app.patientName}
                    </div>
                ))}
                {dayAppointments.length > 3 && (
                    <div className="text-[10px] text-center text-slate-400 font-medium">
                        +{dayAppointments.length - 3} المزيد
                    </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};