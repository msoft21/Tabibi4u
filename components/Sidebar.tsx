import React from 'react';
import { LayoutDashboard, Users, Calendar, Wallet, Settings, Activity, FileText, Armchair, Scan, Package, LogOut, UserCircle } from 'lucide-react';
import { UserRole, RolePermissions, Staff } from '../types';

interface SidebarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  currentUser: Staff | null;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, setCurrentView, currentUser, onLogout }) => {
  const allMenuItems = [
    { id: 'dashboard', label: 'لوحة التحكم', icon: LayoutDashboard },
    { id: 'waiting_room', label: 'غرفة الانتظار', icon: Armchair },
    { id: 'appointments', label: 'المواعيد', icon: Calendar },
    { id: 'radiology', label: 'قسم الأشعة', icon: Scan },
    { id: 'inventory', label: 'المخزون', icon: Package },
    { id: 'patients', label: 'ملفات المرضى', icon: Users },
    { id: 'accounting', label: 'الحسابات', icon: Wallet },
    { id: 'staff', label: 'فريق العمل', icon: Activity },
    { id: 'reports', label: 'التقارير', icon: FileText },
    { id: 'settings', label: 'الإعدادات', icon: Settings },
  ];

  // Filter based on role
  const allowedViews = currentUser ? RolePermissions[currentUser.systemRole] : [];
  
  const menuItems = allMenuItems.filter(item => allowedViews.includes(item.id));
  // Special case for settings: usually only doctor/manager
  const showSettings = allowedViews.includes('settings');

  return (
    <div className="w-64 bg-white h-full border-l border-slate-200 flex flex-col shrink-0 transition-all duration-300">
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-teal-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-teal-600/20">
                ط
            </div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">طبيبي</h1>
        </div>
        
        {/* User Info Card */}
        {currentUser && (
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold overflow-hidden">
                    {currentUser.avatar ? <img src={currentUser.avatar} alt="user" className="w-full h-full object-cover" /> : <UserCircle size={20} />}
                </div>
                <div className="overflow-hidden">
                    <p className="text-sm font-bold text-slate-800 truncate">{currentUser.name}</p>
                    <p className="text-[10px] text-teal-600 font-medium truncate">{currentUser.role}</p>
                </div>
            </div>
        )}
      </div>
      
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.filter(i => i.id !== 'settings').map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                isActive 
                  ? 'bg-teal-50 text-teal-700 font-bold shadow-sm ring-1 ring-teal-200' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              <Icon size={20} className={isActive ? 'text-teal-600' : 'text-slate-400 group-hover:text-slate-600'} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-100 space-y-2">
        {showSettings && (
            <button 
                onClick={() => setCurrentView('settings')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${currentView === 'settings' ? 'bg-teal-50 text-teal-700 font-bold' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}`}
            >
                <Settings size={20} />
                <span>الإعدادات</span>
            </button>
        )}
        
        <button 
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 transition-colors"
        >
            <LogOut size={20} />
            <span>تسجيل خروج</span>
        </button>

        <div className="mt-2 px-2 text-xs text-slate-400 text-center">
            V 1.4.0 (RBAC)
        </div>
      </div>
    </div>
  );
};