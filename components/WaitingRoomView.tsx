import React from 'react';
import { Appointment, AppointmentStatus, ClinicLocation } from '../types';
import { Clock, CheckCircle2, Play, AlertCircle, Timer, DoorOpen } from 'lucide-react';

interface WaitingRoomViewProps {
  appointments: Appointment[];
  currentClinic: ClinicLocation | 'all';
  onUpdateStatus: (id: string, status: AppointmentStatus) => void;
}

export const WaitingRoomView: React.FC<WaitingRoomViewProps> = ({ appointments, currentClinic, onUpdateStatus }) => {
  // Filter for today's waiting list
  const today = new Date().toISOString().split('T')[0];
  
  const waitingPatients = appointments.filter(a => 
    a.date.startsWith(today) && 
    (a.status === AppointmentStatus.Waiting) &&
    (currentClinic === 'all' || a.clinic === currentClinic)
  ).sort((a, b) => a.time.localeCompare(b.time));

  const inProgressPatient = appointments.find(a => 
    a.date.startsWith(today) && 
    a.status === AppointmentStatus.InProgress &&
    (currentClinic === 'all' || a.clinic === currentClinic)
  );

  const calculateWaitTime = (timeStr: string) => {
    // Determine wait time based on scheduled time vs now (mock calculation)
    const now = new Date();
    const [hours, minutes] = timeStr.split(':').map(Number);
    const scheduled = new Date();
    scheduled.setHours(hours, minutes, 0);
    
    // In a real app, you'd store the actual "arrival time" timestamp. 
    // Here we simulate it simply relative to schedule.
    const diff = Math.floor((now.getTime() - scheduled.getTime()) / 60000);
    return diff > 0 ? diff : 0;
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <DoorOpen className="text-teal-600" />
                غرفة الانتظار
            </h2>
            <p className="text-slate-500 text-sm">متابعة حية للمرضى المتواجدين حالياً في العيادة</p>
          </div>
          <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100 flex items-center gap-2">
              <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
              <span className="text-sm font-bold text-slate-600">
                  {waitingPatients.length} في الانتظار
              </span>
          </div>
      </div>

      {/* Current Patient (In Progress) */}
      {inProgressPatient ? (
          <div className="bg-gradient-to-r from-teal-500 to-emerald-600 rounded-3xl p-1 shadow-lg shadow-teal-500/20 transform hover:scale-[1.01] transition-transform duration-300 cursor-pointer" onClick={() => onUpdateStatus(inProgressPatient.id, AppointmentStatus.InProgress)}>
              <div className="bg-white rounded-[20px] p-6 flex justify-between items-center relative overflow-hidden">
                   <div className="absolute top-0 right-0 w-32 h-32 bg-teal-50 rounded-full -mr-16 -mt-16 z-0"></div>
                   
                   <div className="relative z-10">
                       <span className="bg-teal-100 text-teal-800 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 w-fit mb-3">
                           <Play size={12} className="fill-current animate-pulse" />
                           جاري الكشف الآن - اضغط للعودة
                       </span>
                       <h3 className="text-3xl font-bold text-slate-800 mb-2">{inProgressPatient.patientName}</h3>
                       <div className="flex gap-4 text-slate-500 text-sm">
                           <span className="flex items-center gap-1"><Clock size={16} /> موعد: {inProgressPatient.time}</span>
                           <span>•</span>
                           <span>{inProgressPatient.reason}</span>
                       </div>
                   </div>

                   <div className="flex items-center gap-4 relative z-10">
                       <div className="text-center px-6 border-l border-slate-100">
                           <p className="text-xs text-slate-400 font-bold uppercase mb-1">وقت الكشف</p>
                           <p className="text-2xl font-bold text-teal-600 font-mono">12:30</p>
                       </div>
                       <button 
                        onClick={(e) => { e.stopPropagation(); onUpdateStatus(inProgressPatient.id, AppointmentStatus.Completed); }}
                        className="bg-slate-900 text-white px-6 py-3 rounded-xl hover:bg-slate-800 transition-colors shadow-lg flex items-center gap-2 font-bold"
                       >
                           <CheckCircle2 size={20} />
                           إنهاء سريع
                       </button>
                   </div>
              </div>
          </div>
      ) : (
          <div className="bg-slate-100 rounded-3xl p-8 border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 gap-2">
              <AlertCircle size={32} />
              <p className="font-bold">الغرفة خالية الآن، لا يوجد كشف جاري</p>
              {waitingPatients.length > 0 && <p className="text-sm">قم باستدعاء المريض التالي من القائمة أدناه</p>}
          </div>
      )}

      {/* Waiting List */}
      <div className="space-y-4">
          <h3 className="font-bold text-lg text-slate-800 border-b border-slate-100 pb-2">قائمة الانتظار ({waitingPatients.length})</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {waitingPatients.length > 0 ? waitingPatients.map((patient, index) => {
                  const waitMinutes = calculateWaitTime(patient.time);
                  const isLate = waitMinutes > 30;

                  return (
                    <div key={patient.id} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                        {index === 0 && <div className="absolute top-0 left-0 bg-blue-500 text-white text-[10px] font-bold px-2 py-1 rounded-br-lg">التالي</div>}
                        
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center text-slate-600 font-bold text-lg">
                                {patient.patientName.charAt(0)}
                            </div>
                            <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg ${isLate ? 'bg-red-50 text-red-600' : 'bg-orange-50 text-orange-600'}`}>
                                <Timer size={12} />
                                {waitMinutes > 0 ? `انتظار ${waitMinutes} د` : 'وصل للتو'}
                            </div>
                        </div>
                        
                        <h4 className="font-bold text-slate-800 text-lg mb-1">{patient.patientName}</h4>
                        <p className="text-sm text-slate-500 mb-4 flex items-center gap-2">
                            <Clock size={14} /> {patient.time} - {patient.reason}
                        </p>

                        <button 
                            onClick={() => onUpdateStatus(patient.id, AppointmentStatus.InProgress)}
                            className="w-full py-2 bg-blue-50 text-blue-700 font-bold rounded-xl hover:bg-blue-600 hover:text-white transition-colors flex items-center justify-center gap-2"
                        >
                            <Play size={16} />
                            بدء الكشف
                        </button>
                    </div>
                  );
              }) : (
                  <div className="col-span-full text-center py-10 text-slate-400 bg-white rounded-2xl border border-slate-100">
                      لا يوجد مرضى في الانتظار حالياً
                  </div>
              )}
          </div>
      </div>
    </div>
  );
};