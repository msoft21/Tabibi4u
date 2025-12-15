import React, { useState } from 'react';
import { DentalChartData, ToothCondition } from '../types';
import { Check, X, AlertCircle,  Trash2, PlusCircle, FileText, Save } from 'lucide-react';

interface DentalChartViewProps {
  chartData?: DentalChartData;
  onUpdate?: (toothId: number, condition: ToothCondition, notes?: string) => void;
  readOnly?: boolean;
}

// ISO 3950 Numbering System
// Upper Right (Q1): 18 down to 11
const UPPER_RIGHT = [18, 17, 16, 15, 14, 13, 12, 11];
// Upper Left (Q2): 21 up to 28
const UPPER_LEFT = [21, 22, 23, 24, 25, 26, 27, 28];
// Lower Right (Q4): 48 down to 41
const LOWER_RIGHT = [48, 47, 46, 45, 44, 43, 42, 41];
// Lower Left (Q3): 31 up to 38
const LOWER_LEFT = [31, 32, 33, 34, 35, 36, 37, 38];

const CONDITIONS: { id: ToothCondition; label: string; color: string; icon?: any }[] = [
    { id: 'healthy', label: 'سليم (Healthy)', color: 'bg-white border-slate-200 text-slate-700' },
    { id: 'decay', label: 'تسوس (Decay)', color: 'bg-red-100 border-red-300 text-red-700' },
    { id: 'filled', label: 'حشو (Filled)', color: 'bg-blue-100 border-blue-300 text-blue-700' },
    { id: 'root_canal', label: 'عصب (RCT)', color: 'bg-purple-100 border-purple-300 text-purple-700' },
    { id: 'crown', label: 'طربوش (Crown)', color: 'bg-amber-100 border-amber-300 text-amber-700' },
    { id: 'missing', label: 'مخلوع (Missing)', color: 'bg-slate-800 border-slate-900 text-slate-300 opacity-50' },
    { id: 'implant', label: 'زرعة (Implant)', color: 'bg-teal-100 border-teal-300 text-teal-700' },
];

export const DentalChartView: React.FC<DentalChartViewProps> = ({ chartData = {}, onUpdate, readOnly = false }) => {
    const [selectedTooth, setSelectedTooth] = useState<number | null>(null);
    const [noteText, setNoteText] = useState('');

    const handleToothClick = (id: number) => {
        if (readOnly) return;
        const existingData = chartData[id];
        setNoteText(existingData?.notes || '');
        setSelectedTooth(id);
    };

    const handleConditionSelect = (condition: ToothCondition) => {
        if (selectedTooth && onUpdate) {
            onUpdate(selectedTooth, condition, noteText);
            setSelectedTooth(null);
            setNoteText('');
        }
    };

    const handleSaveNoteOnly = () => {
        if (selectedTooth && onUpdate) {
            // Keep current condition, just update note
            const currentCondition = chartData[selectedTooth]?.condition || 'healthy';
            onUpdate(selectedTooth, currentCondition, noteText);
            setSelectedTooth(null);
            setNoteText('');
        }
    };

    const renderTooth = (id: number) => {
        const data = chartData[id] || { id, condition: 'healthy' };
        const conditionStyle = CONDITIONS.find(c => c.id === data.condition);
        const hasNotes = data.notes && data.notes.trim().length > 0;
        
        const isSelected = selectedTooth === id;

        return (
            <div key={id} className="flex flex-col items-center gap-1 group relative">
                <button
                    type="button"
                    onClick={() => handleToothClick(id)}
                    disabled={readOnly}
                    className={`
                        w-10 h-12 md:w-12 md:h-14 rounded-lg border-2 flex flex-col items-center justify-center transition-all duration-200 relative
                        ${isSelected ? 'ring-4 ring-teal-200 border-teal-500 z-10 scale-110' : conditionStyle?.color}
                        ${readOnly ? 'cursor-default' : 'cursor-pointer hover:shadow-md hover:-translate-y-1'}
                    `}
                >
                    <span className="text-xs font-bold mb-1">{id}</span>
                    
                    {/* Visual Indicator inside tooth */}
                    <div className={`w-3 h-3 rounded-full ${
                        data.condition === 'healthy' ? 'bg-slate-200' : 
                        data.condition === 'decay' ? 'bg-red-500' :
                        data.condition === 'filled' ? 'bg-blue-500' :
                        data.condition === 'root_canal' ? 'bg-purple-500' :
                        data.condition === 'crown' ? 'bg-amber-500' :
                        data.condition === 'implant' ? 'bg-teal-500' : 'bg-slate-600'
                    }`}></div>

                    {/* Note Indicator */}
                    {hasNotes && (
                        <div className="absolute top-0 right-0 p-0.5">
                            <FileText size={8} className="text-slate-500 fill-slate-500" />
                        </div>
                    )}
                    
                    {/* Tooltip for ReadOnly */}
                    {readOnly && (data.condition !== 'healthy' || hasNotes) && (
                        <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20 pointer-events-none shadow-xl">
                            <div className="font-bold">{CONDITIONS.find(c => c.id === data.condition)?.label}</div>
                            {hasNotes && <div className="text-slate-300 font-normal border-t border-slate-600 mt-1 pt-1">{data.notes}</div>}
                        </div>
                    )}
                </button>
                
                {/* Popup Menu for Selection */}
                {isSelected && !readOnly && (
                    <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 bg-white rounded-xl shadow-xl border border-slate-200 p-3 z-50 w-56 flex flex-col gap-1 animate-in fade-in zoom-in-95">
                        <div className="text-xs font-bold text-center border-b border-slate-100 pb-2 mb-1 text-slate-800">
                            تحديث السن {id}
                        </div>
                        
                        {/* Note Input */}
                        <div className="mb-2">
                            <textarea 
                                className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-1 focus:ring-teal-500 outline-none resize-none"
                                placeholder="أضف ملاحظات هنا..."
                                rows={2}
                                value={noteText}
                                onChange={(e) => setNoteText(e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                            ></textarea>
                        </div>

                        {/* Conditions List */}
                        <div className="grid grid-cols-1 gap-1 max-h-40 overflow-y-auto pr-1">
                            {CONDITIONS.map(cond => (
                                <button
                                    key={cond.id}
                                    onClick={(e) => { e.stopPropagation(); handleConditionSelect(cond.id); }}
                                    className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs font-medium transition-colors hover:bg-slate-50 ${data.condition === cond.id ? 'bg-slate-100 ring-1 ring-slate-200' : ''}`}
                                >
                                    <span className={`w-2 h-2 rounded-full ${cond.color.split(' ')[0].replace('100', '500').replace('white', 'slate-300')}`}></span>
                                    {cond.label}
                                    {data.condition === cond.id && <Check size={12} className="mr-auto text-emerald-600" />}
                                </button>
                            ))}
                        </div>

                        <div className="flex gap-2 mt-2 pt-2 border-t border-slate-100">
                             <button 
                                onClick={(e) => { e.stopPropagation(); handleSaveNoteOnly(); }}
                                className="flex-1 bg-teal-50 text-teal-700 text-xs py-1.5 rounded-lg font-bold hover:bg-teal-100 transition-colors flex items-center justify-center gap-1"
                                title="حفظ الملاحظة فقط دون تغيير الحالة"
                             >
                                <Save size={12} />
                                حفظ
                             </button>
                             <button 
                                 onClick={(e) => { e.stopPropagation(); setSelectedTooth(null); setNoteText(''); }}
                                 className="px-3 text-center text-xs text-red-500 py-1.5 hover:bg-red-50 rounded-lg"
                            >
                                إلغاء
                            </button>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="flex flex-col items-center gap-6 p-4 bg-slate-50/50 rounded-2xl border border-slate-200/50">
            {/* Upper Jaw */}
            <div className="flex gap-4 md:gap-8 pb-4 border-b border-slate-200 w-full justify-center">
                <div className="flex gap-1 md:gap-2">{UPPER_RIGHT.map(renderTooth)}</div>
                <div className="w-px bg-slate-300 mx-2"></div>
                <div className="flex gap-1 md:gap-2">{UPPER_LEFT.map(renderTooth)}</div>
            </div>

            {/* Lower Jaw */}
            <div className="flex gap-4 md:gap-8 pt-2 w-full justify-center">
                <div className="flex gap-1 md:gap-2">{LOWER_RIGHT.map(renderTooth)}</div>
                <div className="w-px bg-slate-300 mx-2"></div>
                <div className="flex gap-1 md:gap-2">{LOWER_LEFT.map(renderTooth)}</div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap justify-center gap-3 mt-4 text-xs">
                {CONDITIONS.filter(c => c.id !== 'healthy').map(c => (
                    <div key={c.id} className="flex items-center gap-1.5 bg-white px-2 py-1 rounded border border-slate-100 shadow-sm">
                        <span className={`w-2 h-2 rounded-full ${c.color.split(' ')[0].replace('100', '500').replace('800', '600')}`}></span>
                        <span className="text-slate-600">{c.label.split('(')[0]}</span>
                    </div>
                ))}
            </div>
            
            {/* Backdrop for click outside */}
            {selectedTooth && !readOnly && (
                <div className="fixed inset-0 z-0" onClick={() => { setSelectedTooth(null); setNoteText(''); }}></div>
            )}
        </div>
    );
};