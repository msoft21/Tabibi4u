import React, { useState } from 'react';
import { InventoryItem, Supplier } from '../types';
import { Package, Plus, AlertTriangle, Search, Edit, Trash2, Syringe, Pill, Archive, Truck, Phone, MapPin } from 'lucide-react';

interface InventoryViewProps {
  inventory: InventoryItem[];
  suppliers: Supplier[];
  onAddItem: () => void;
  onEditItem: (item: InventoryItem) => void;
  onDeleteItem: (id: string) => void;
  onAddSupplier: () => void;
  onEditSupplier: (supplier: Supplier) => void;
  onDeleteSupplier: (id: string) => void;
}

export const InventoryView: React.FC<InventoryViewProps> = ({ 
    inventory, 
    suppliers,
    onAddItem, 
    onEditItem, 
    onDeleteItem,
    onAddSupplier,
    onEditSupplier,
    onDeleteSupplier
}) => {
  const [activeTab, setActiveTab] = useState<'items' | 'suppliers'>('items');
  const [filterCategory, setFilterCategory] = useState<'all' | 'medical' | 'medicine' | 'general'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Filtering Logic
  const filteredItems = inventory.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
      return matchesSearch && matchesCategory;
  });

  const filteredSuppliers = suppliers.filter(s => 
      s.name.includes(searchTerm) || (s.companyName && s.companyName.includes(searchTerm))
  );

  const lowStockItems = inventory.filter(i => i.quantity <= i.minThreshold);
  const totalValue = inventory.reduce((sum, item) => sum + ((item.costPrice || 0) * item.quantity), 0);

  const getSupplierName = (id?: string) => {
      if (!id) return '-';
      const supplier = suppliers.find(s => s.id === id);
      return supplier ? supplier.name : 'غير معروف';
  };

  return (
    <div className="animate-fade-in space-y-6">
        {/* Header Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
                 <div>
                     <p className="text-slate-500 text-sm mb-1">قيمة المخزون</p>
                     <h3 className="text-3xl font-bold text-slate-800">{totalValue.toLocaleString()} ج.م</h3>
                     <span className="text-xs text-slate-400">التكلفة الإجمالية</span>
                 </div>
                 <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center">
                     <Archive size={24} />
                 </div>
             </div>
             <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
                 <div>
                     <p className="text-slate-500 text-sm mb-1">نواقص المخزون</p>
                     <h3 className={`text-3xl font-bold ${lowStockItems.length > 0 ? 'text-red-600' : 'text-emerald-600'}`}>{lowStockItems.length}</h3>
                     <span className="text-xs text-slate-400">أصناف تحت الحد الأدنى</span>
                 </div>
                 <div className={`w-12 h-12 rounded-full flex items-center justify-center ${lowStockItems.length > 0 ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
                     <AlertTriangle size={24} />
                 </div>
             </div>
             <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
                 <div>
                     <p className="text-slate-500 text-sm mb-1">عدد الموردين</p>
                     <h3 className="text-3xl font-bold text-slate-800">{suppliers.length}</h3>
                 </div>
                 <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center">
                     <Truck size={24} />
                 </div>
             </div>
        </div>

        {/* Tabs & Actions */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex bg-slate-100 p-1 rounded-xl">
                <button 
                    onClick={() => setActiveTab('items')}
                    className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'items' ? 'bg-white shadow-sm text-teal-600' : 'text-slate-500'}`}
                >
                    الأصناف والمخزون
                </button>
                <button 
                    onClick={() => setActiveTab('suppliers')}
                    className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'suppliers' ? 'bg-white shadow-sm text-teal-600' : 'text-slate-500'}`}
                >
                    الموردين
                </button>
            </div>

            <div className="flex items-center gap-4 flex-1 w-full md:w-auto">
                <div className="relative flex-1">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                        type="text" 
                        placeholder={activeTab === 'items' ? "بحث عن صنف..." : "بحث عن مورد..."}
                        className="w-full pl-4 pr-10 py-2 rounded-xl bg-slate-50 border-none focus:ring-2 focus:ring-teal-500 outline-none text-sm transition-all"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>
                {activeTab === 'items' && (
                    <div className="hidden md:flex bg-slate-100 p-1 rounded-lg">
                        <button onClick={() => setFilterCategory('all')} className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${filterCategory === 'all' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500'}`}>الكل</button>
                        <button onClick={() => setFilterCategory('medical')} className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${filterCategory === 'medical' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500'}`}>مستلزمات</button>
                        <button onClick={() => setFilterCategory('medicine')} className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${filterCategory === 'medicine' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500'}`}>أدوية</button>
                    </div>
                )}
            </div>
            
            <button 
                onClick={activeTab === 'items' ? onAddItem : onAddSupplier}
                className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-xl flex items-center gap-2 font-bold shadow-lg shadow-teal-600/20 transition-all whitespace-nowrap"
            >
                <Plus size={18} />
                {activeTab === 'items' ? 'إضافة صنف' : 'إضافة مورد'}
            </button>
        </div>

        {/* Content Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="overflow-x-auto">
                {activeTab === 'items' ? (
                    <table className="w-full text-right min-w-[800px]">
                        <thead className="bg-slate-50 text-slate-500 text-sm font-medium">
                            <tr>
                                <th className="p-4 rounded-r-lg">اسم الصنف</th>
                                <th className="p-4">التصنيف</th>
                                <th className="p-4">المورد</th>
                                <th className="p-4">الكمية</th>
                                <th className="p-4">التكلفة</th>
                                <th className="p-4 rounded-l-lg text-center">إجراءات</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filteredItems.length > 0 ? filteredItems.map(item => (
                                <tr key={item.id} className="hover:bg-slate-50 transition-colors group">
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                                                item.category === 'medicine' ? 'bg-purple-50 text-purple-600' : 
                                                item.category === 'medical' ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-600'
                                            }`}>
                                                {item.category === 'medicine' ? <Pill size={20} /> : item.category === 'medical' ? <Syringe size={20} /> : <Package size={20} />}
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-800">{item.name}</p>
                                                <p className="text-xs text-slate-400">{item.unit} | {item.location}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <span className="text-sm text-slate-600">
                                            {item.category === 'medical' ? 'مستلزمات طبية' : item.category === 'medicine' ? 'أدوية' : 'عام'}
                                        </span>
                                    </td>
                                    <td className="p-4 text-sm text-slate-600">{getSupplierName(item.supplierId)}</td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-2">
                                            <span className={`font-bold ${item.quantity <= item.minThreshold ? 'text-red-600' : 'text-emerald-700'}`}>
                                                {item.quantity}
                                            </span>
                                            {item.quantity <= item.minThreshold && (
                                                <span className="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-bold">منخفض</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="p-4 text-sm font-bold text-slate-700">
                                        {item.costPrice ? `${item.costPrice} ج.م` : '-'}
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button 
                                                onClick={() => onEditItem(item)}
                                                className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                            >
                                                <Edit size={16} />
                                            </button>
                                            <button 
                                                onClick={() => { if(window.confirm('حذف هذا الصنف من المخزون؟')) onDeleteItem(item.id) }}
                                                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={6} className="p-10 text-center text-slate-400">لا توجد أصناف تطابق البحث</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                ) : (
                    // Suppliers Table
                    <table className="w-full text-right min-w-[800px]">
                         <thead className="bg-slate-50 text-slate-500 text-sm font-medium">
                            <tr>
                                <th className="p-4 rounded-r-lg">الاسم / الشركة</th>
                                <th className="p-4">الهاتف</th>
                                <th className="p-4">العنوان</th>
                                <th className="p-4">ملاحظات</th>
                                <th className="p-4 rounded-l-lg text-center">إجراءات</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filteredSuppliers.length > 0 ? filteredSuppliers.map(supplier => (
                                <tr key={supplier.id} className="hover:bg-slate-50 transition-colors group">
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-orange-50 text-orange-600 rounded-lg flex items-center justify-center">
                                                <Truck size={20} />
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-800">{supplier.name}</p>
                                                {supplier.companyName && <p className="text-xs text-slate-400">{supplier.companyName}</p>}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4 text-sm text-slate-600">
                                        <div className="flex items-center gap-1">
                                            <Phone size={14} className="text-slate-400" />
                                            {supplier.phone}
                                        </div>
                                    </td>
                                    <td className="p-4 text-sm text-slate-600">
                                        {supplier.address && (
                                            <div className="flex items-center gap-1">
                                                <MapPin size={14} className="text-slate-400" />
                                                {supplier.address}
                                            </div>
                                        )}
                                    </td>
                                    <td className="p-4 text-sm text-slate-500 max-w-xs truncate">
                                        {supplier.notes}
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button 
                                                onClick={() => onEditSupplier(supplier)}
                                                className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                            >
                                                <Edit size={16} />
                                            </button>
                                            <button 
                                                onClick={() => { if(window.confirm('حذف هذا المورد؟')) onDeleteSupplier(supplier.id) }}
                                                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={5} className="p-10 text-center text-slate-400">لا يوجد موردين</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    </div>
  );
};