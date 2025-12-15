import React from 'react';
import { Mail, Phone, Calendar, UserPlus, MoreVertical, Edit, Trash2, MapPin } from 'lucide-react';
import { Staff } from '../types';

interface StaffViewProps {
  staff: Staff[];
  onAddStaff: () => void;
  onEditStaff: (staff: Staff) => void;
  onDeleteStaff: (id: string) => void;
}

export const StaffView: React.FC<StaffViewProps> = ({ staff, onAddStaff, onEditStaff, onDeleteStaff }) => {
  return (
    <div className="animate-fade-in">
        <div className="flex justify-between items-center mb-6">
            <div>
                <h2 className="text-2xl font-bold text-slate-800">فريق العمل</h2>
                <p className="text-slate-500 text-sm">إدارة الأطباء والممرضين والموظفين الإداريين</p>
            </div>
            <button 
                onClick={onAddStaff}
                className="bg-teal-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 text-sm hover:bg-teal-700 transition-all shadow-lg shadow-teal-600/20"
            >
                <UserPlus size={16} />
                موظف جديد
            </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {staff.map(member => (
                <div key={member.id} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow relative group">
                    <div className="absolute top-4 left-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                        <button 
                            onClick={() => onEditStaff(member)}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                            <Edit size={16} />
                        </button>
                        <button 
                            onClick={() => { if(window.confirm('هل أنت متأكد من حذف هذا الموظف؟')) onDeleteStaff(member.id); }}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                            <Trash2 size={16} />
                        </button>
                    </div>

                    <div className="flex flex-col items-center text-center mb-6">
                        <div className="w-20 h-20 bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center text-slate-500 text-2xl font-bold border-4 border-white shadow-lg mb-3 overflow-hidden">
                            {member.avatar ? <img src={member.avatar} alt={member.name} className="w-full h-full object-cover" /> : member.name.charAt(0)}
                        </div>
                        <h3 className="font-bold text-lg text-slate-800">{member.name}</h3>
                        <div className="flex items-center gap-2 mt-2">
                             <span className="text-xs text-teal-600 font-medium bg-teal-50 px-2 py-1 rounded-md">
                                {member.role}
                            </span>
                            {member.location && (
                                <span className="text-[10px] text-slate-500 bg-slate-100 px-2 py-1 rounded-md flex items-center gap-1">
                                    <MapPin size={10} />
                                    {member.location}
                                </span>
                            )}
                        </div>
                    </div>
                    
                    <div className="space-y-3 pt-6 border-t border-slate-50">
                        <div className="flex items-center gap-3 text-sm text-slate-500">
                            <Phone size={16} className="text-slate-400" />
                            <span dir="ltr">{member.phone}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-slate-500">
                            <Mail size={16} className="text-slate-400" />
                            <span>{member.email || 'لا يوجد بريد إلكتروني'}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-slate-500">
                            <Calendar size={16} className="text-slate-400" />
                            <span>انضم: {member.joinDate}</span>
                        </div>
                    </div>
                </div>
            ))}
            
            {/* Add New Card Placeholder */}
            <button 
                onClick={onAddStaff}
                className="rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-3 p-6 text-slate-400 hover:border-teal-500 hover:text-teal-600 hover:bg-teal-50/50 transition-all group"
            >
                <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-white group-hover:shadow-md transition-all">
                    <UserPlus size={24} />
                </div>
                <span className="font-bold">إضافة عضو جديد</span>
            </button>
        </div>
    </div>
  );
};