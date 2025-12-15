import React, { useState, useEffect, useRef } from 'react';
import { Prescription, Medication, Patient, PrescriptionTemplate, InventoryItem, ClinicSettings } from '../../types';
import { Plus, Trash2, Printer, Save, Bookmark, ChevronDown, Settings, X, Mic, MicOff, Zap, Package } from 'lucide-react';

interface PrescriptionFormProps {
  patient: Patient;
  inventory?: InventoryItem[];
  settings?: ClinicSettings;
  onSubmit: (prescription: Prescription) => void;
  onCancel: () => void;
}

const COMMON_MEDICINES = [
  "Panadol Extra", "Augmentin 1g", "Cataflam 50mg", "Antinal", "Flagyl 500mg", 
  "Concor 5mg", "Plavix", "Aspocid", "Omez 20mg", "Controloc 40mg", "Hibiotic 1g", 
  "Zithromax", "Voltaren 50mg", "Brufen 600mg", "Panadol Cold & Flu", "Congestal", 
  "Alphintern", "Dolphin 50mg", "Neurimax", "Milga", "Ketolgin"
];

export const PrescriptionForm: React.FC<PrescriptionFormProps> = ({ patient, inventory, settings, onSubmit, onCancel }) => {
  const [medications, setMedications] = useState<Medication[]>([
      { name: '', dosage: '', frequency: '', duration: '' }
  ]);
  const [notes, setNotes] = useState('');
  
  // Template State
  const [templates, setTemplates] = useState<PrescriptionTemplate[]>([]);
  const [showSaveTemplate, setShowSaveTemplate] = useState(false);
  const [showManageTemplates, setShowManageTemplates] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState('');

  // Autocomplete State
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [activeRowIndex, setActiveRowIndex] = useState<number | null>(null);

  // Voice State
  const [isListening, setIsListening] = useState(false);

  // Load templates on mount
  useEffect(() => {
      const saved = localStorage.getItem('tabibi_templates');
      if (saved) {
          setTemplates(JSON.parse(saved));
      }
  }, []);

  const updateMedication = (index: number, field: keyof Medication, value: string) => {
    const newMeds = [...medications];
    newMeds[index] = { ...newMeds[index], [field]: value };
    setMedications(newMeds);

    // Handle Autocomplete Logic
    if (field === 'name') {
        if (value.length > 1) {
            const inventoryNames = inventory 
                ? inventory.filter(i => (i.category === 'medicine' || i.category === 'medical') && i.name.toLowerCase().includes(value.toLowerCase())).map(i => i.name) 
                : [];
            
            const common = COMMON_MEDICINES.filter(m => m.toLowerCase().includes(value.toLowerCase()));
            const merged = Array.from(new Set([...inventoryNames, ...common])).slice(0, 5); // Limit to 5 suggestions
            
            setSuggestions(merged);
            setActiveRowIndex(index);
        } else {
            setActiveRowIndex(null);
        }
    }
  };

  const selectSuggestion = (index: number, name: string) => {
      updateMedication(index, 'name', name);
      setActiveRowIndex(null);
  };

  const getStockInfo = (medName: string) => {
      if (!inventory) return null;
      const item = inventory.find(i => i.name === medName);
      return item ? item.quantity : null;
  };

  const addMedication = () => {
    setMedications([...medications, { name: '', dosage: '', frequency: '', duration: '' }]);
  };

  const removeMedication = (index: number) => {
    const newMeds = [...medications];
    newMeds.splice(index, 1);
    setMedications(newMeds);
  };

  // Voice Dictation Logic
  const toggleDictation = () => {
    if (isListening) {
        setIsListening(false);
        return;
    }

    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.lang = 'ar-EG';
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onstart = () => setIsListening(true);
        recognition.onend = () => setIsListening(false);
        
        recognition.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            setNotes(prev => prev ? prev + ' ' + transcript : transcript);
        };
        
        recognition.start();
    } else {
        alert('عذراً، المتصفح لا يدعم خاصية الإملاء الصوتي.');
    }
  };

  // Template Handlers
  const handleSaveTemplate = () => {
      if (!newTemplateName.trim()) return;
      
      const validMeds = medications.filter(m => m.name.trim() !== '');
      if (validMeds.length === 0) {
          alert('يجب إضافة أدوية للقالب أولاً');
          return;
      }

      const newTemplate: PrescriptionTemplate = {
          id: crypto.randomUUID(),
          name: newTemplateName,
          medications: validMeds
      };

      const updatedTemplates = [...templates, newTemplate];
      setTemplates(updatedTemplates);
      localStorage.setItem('tabibi_templates', JSON.stringify(updatedTemplates));
      
      setNewTemplateName('');
      setShowSaveTemplate(false);
  };

  const handleDeleteTemplate = (id: string) => {
      if(window.confirm('هل أنت متأكد من حذف هذا القالب؟')) {
          const updatedTemplates = templates.filter(t => t.id !== id);
          setTemplates(updatedTemplates);
          localStorage.setItem('tabibi_templates', JSON.stringify(updatedTemplates));
      }
  };

  const loadTemplate = (e: React.ChangeEvent<HTMLSelectElement>) => {
      const templateId = e.target.value;
      if (!templateId) return;

      if (medications.some(m => m.name.trim() !== '') && !window.confirm('سيتم استبدال الأدوية الحالية بمحتويات القالب. متابعة؟')) {
          e.target.value = '';
          return;
      }

      const template = templates.find(t => t.id === templateId);
      if (template) {
          setMedications(template.medications.map(m => ({ ...m })));
      }
      e.target.value = '';
  };

  const handlePrint = () => {
      const printWindow = window.open('', '_blank');
      if (!printWindow) return;

      const dateStr = new Date().toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
      
      // Defaults
      const layout = settings?.prescriptionLayout || {
          printHeader: true,
          printFooter: true,
          showRxSymbol: true,
          marginTop: 10,
          marginBottom: 10,
          paperSize: 'A5'
      };

      const htmlContent = `
        <!DOCTYPE html>
        <html dir="rtl" lang="ar">
        <head>
            <title>روشتة - ${patient.name}</title>
            <style>
                @import url('https://fonts.googleapis.com/css2?family=Tajawal:wght@400;700&display=swap');
                @page { size: ${layout.paperSize}; margin: 0; }
                body { 
                    font-family: 'Tajawal', sans-serif; 
                    padding: 0;
                    margin: 0;
                    width: 100%;
                    height: 100%;
                    box-sizing: border-box;
                }
                .page-container {
                    padding-top: ${layout.marginTop}mm;
                    padding-bottom: ${layout.marginBottom}mm;
                    padding-left: 20px;
                    padding-right: 20px;
                    height: 98vh; /* Approximate full height */
                    display: flex;
                    flex-direction: column;
                    box-sizing: border-box;
                }
                .header { 
                    text-align: center; 
                    border-bottom: ${layout.printHeader ? '2px solid #0d9488' : 'none'}; 
                    padding-bottom: 20px; 
                    margin-bottom: 30px; 
                    display: ${layout.printHeader ? 'block' : 'none'};
                }
                .header h1 { color: #0f766e; margin: 0; font-size: 24px; }
                .header p { color: #64748b; margin: 5px 0 0; }
                
                .patient-info { 
                    display: flex; 
                    justify-content: space-between; 
                    background: #f8fafc; 
                    padding: 15px; 
                    border-radius: 10px; 
                    margin-bottom: 20px; 
                    border: 1px solid #e2e8f0; 
                    font-size: 14px;
                }
                
                .content-area {
                    flex: 1;
                }

                .medication-list { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
                .medication-list th { text-align: right; padding: 10px; border-bottom: 2px solid #e2e8f0; color: #475569; font-size: 14px; }
                .medication-list td { padding: 15px 10px; border-bottom: 1px solid #f1f5f9; }
                .med-name { font-weight: bold; font-size: 18px; color: #1e293b; }
                .med-details { color: #475569; font-size: 14px; }
                
                .footer { 
                    text-align: center; 
                    font-size: 12px; 
                    color: #94a3b8; 
                    margin-top: auto; 
                    border-top: ${layout.printFooter ? '1px solid #e2e8f0' : 'none'}; 
                    padding-top: 20px; 
                    display: ${layout.printFooter ? 'block' : 'none'};
                }
                .rx-symbol { 
                    font-family: serif; 
                    font-size: 40px; 
                    font-weight: bold; 
                    color: #0d9488; 
                    margin-bottom: 10px; 
                    display: ${layout.showRxSymbol ? 'block' : 'none'}; 
                }
                @media print {
                    body { -webkit-print-color-adjust: exact; }
                }
            </style>
        </head>
        <body>
            <div class="page-container">
                <div class="header">
                    <h1>${settings?.doctorName || 'د. محمد (المدير)'}</h1>
                    <p>${settings?.specialty || 'طبيب أسنان'}</p>
                </div>

                <div class="patient-info">
                    <div><strong>الاسم:</strong> ${patient.name}</div>
                    <div><strong>العمر:</strong> ${patient.age} سنة</div>
                    <div><strong>التاريخ:</strong> ${dateStr}</div>
                </div>

                <div class="content-area">
                    <span class="rx-symbol">Rx</span>

                    <table class="medication-list">
                        <thead>
                            <tr>
                                <th>الدواء / العلاج</th>
                                <th>الجرعة والتكرار</th>
                                <th>المدة</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${medications.filter(m => m.name).map(med => `
                                <tr>
                                    <td class="med-name">${med.name}</td>
                                    <td>${med.dosage} <br> <span class="med-details">${med.frequency}</span></td>
                                    <td>${med.duration}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>

                    ${notes ? `
                    <div style="background: #fffbeb; padding: 15px; border-radius: 8px; border: 1px solid #fcd34d; margin-bottom: 20px; font-size: 14px;">
                        <strong>ملاحظات:</strong> ${notes}
                    </div>
                    ` : ''}
                </div>

                <div class="footer">
                    <p>تمنياتنا بالشفاء العاجل</p>
                    <p>العنوان: ${settings?.branches?.[0] || 'المعادي'} | المواعيد: ${settings?.workingHoursStart} - ${settings?.workingHoursEnd}</p>
                </div>
            </div>
            <script>
                window.onload = function() { window.print(); }
            </script>
        </body>
        </html>
      `;

      printWindow.document.write(htmlContent);
      printWindow.document.close();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validMeds = medications.filter(m => m.name.trim() !== '');
    if (validMeds.length === 0) return;

    const newPrescription: Prescription = {
      id: crypto.randomUUID(),
      patientId: patient.id,
      doctorName: settings?.doctorName || 'د. (المدير)',
      date: new Date().toISOString(),
      medications: validMeds,
      notes,
    };

    onSubmit(newPrescription);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Header and Template Controls */}
      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mb-4 transition-all">
          <div className="flex justify-between items-center mb-4">
            <div>
                <p className="text-sm text-slate-500">مريض:</p>
                <div className="flex items-center gap-2">
                    <p className="font-bold text-slate-800">{patient.name}</p>
                    {patient.medicalHistory.length > 0 && (
                        <span className="text-[10px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-bold">
                            {patient.medicalHistory.join(', ')}
                        </span>
                    )}
                </div>
            </div>
            <button 
                type="button" 
                onClick={handlePrint}
                className="flex items-center gap-2 text-teal-600 bg-white border border-teal-100 px-3 py-2 rounded-lg hover:bg-teal-50 transition-colors shadow-sm"
            >
                <Printer size={18} />
                <span>طباعة / تصدير PDF</span>
            </button>
          </div>

          <div className="pt-2 border-t border-slate-200">
              {!showManageTemplates ? (
                  <div className="flex gap-2 items-center">
                      <div className="relative flex-1">
                          <select 
                            onChange={loadTemplate} 
                            className="w-full appearance-none bg-white border border-slate-300 text-slate-700 py-2 pl-4 pr-8 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 text-sm"
                          >
                              <option value="">-- تحميل قالب جاهز --</option>
                              {templates.map(t => (
                                  <option key={t.id} value={t.id}>{t.name}</option>
                              ))}
                          </select>
                          <ChevronDown size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                      </div>
                      
                      {!showSaveTemplate ? (
                          <>
                            <button 
                                type="button" 
                                onClick={() => setShowSaveTemplate(true)}
                                className="text-teal-600 hover:bg-teal-50 p-2 rounded-lg transition-colors flex items-center gap-1 text-sm font-medium"
                                title="حفظ الأدوية الحالية كقالب"
                            >
                                <Bookmark size={16} />
                            </button>
                            <button 
                                type="button" 
                                onClick={() => setShowManageTemplates(true)}
                                className="text-slate-500 hover:bg-slate-100 p-2 rounded-lg transition-colors"
                                title="إدارة القوالب"
                            >
                                <Settings size={16} />
                            </button>
                          </>
                      ) : (
                          <div className="flex gap-2 animate-in fade-in slide-in-from-right-2 flex-1">
                              <input 
                                type="text" 
                                placeholder="اسم القالب (مثال: نزلات برد)" 
                                className="px-2 py-1 text-sm border border-slate-300 rounded-lg focus:ring-1 focus:ring-teal-500 outline-none flex-1"
                                value={newTemplateName}
                                onChange={e => setNewTemplateName(e.target.value)}
                                autoFocus
                              />
                              <button 
                                type="button" 
                                onClick={handleSaveTemplate} 
                                className="bg-teal-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-teal-700"
                              >
                                  حفظ
                              </button>
                              <button 
                                type="button" 
                                onClick={() => setShowSaveTemplate(false)} 
                                className="text-slate-400 hover:text-slate-600 px-1"
                              >
                                  <X size={16} />
                              </button>
                          </div>
                      )}
                  </div>
              ) : (
                  <div className="animate-in fade-in slide-in-from-top-2">
                      <div className="flex justify-between items-center mb-2">
                          <h4 className="font-bold text-sm text-slate-700">إدارة القوالب</h4>
                          <button onClick={() => setShowManageTemplates(false)} className="text-slate-400 hover:text-slate-600 text-xs">إغلاق</button>
                      </div>
                      <div className="max-h-32 overflow-y-auto space-y-1">
                          {templates.length > 0 ? templates.map(t => (
                              <div key={t.id} className="flex justify-between items-center bg-white p-2 rounded border border-slate-100 text-sm">
                                  <span>{t.name}</span>
                                  <button onClick={() => handleDeleteTemplate(t.id)} className="text-red-400 hover:text-red-600"><Trash2 size={14} /></button>
                              </div>
                          )) : (
                              <p className="text-xs text-slate-400 text-center py-2">لا توجد قوالب محفوظة</p>
                          )}
                      </div>
                  </div>
              )}
          </div>
      </div>

      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
        {medications.map((med, index) => (
            <div key={index} className="flex gap-2 items-start bg-white border border-slate-200 p-3 rounded-xl shadow-sm animate-in fade-in slide-in-from-bottom-1 relative group">
                <div className="flex-1 grid grid-cols-2 gap-2 relative">
                    <div className="col-span-2 relative">
                        <input 
                            placeholder="اسم الدواء" 
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-1 focus:ring-teal-500 outline-none font-bold"
                            value={med.name}
                            onChange={e => updateMedication(index, 'name', e.target.value)}
                            onBlur={() => setTimeout(() => setActiveRowIndex(null), 200)} // Delay to allow click
                            required={index === 0}
                        />
                        {/* Autocomplete Dropdown */}
                        {activeRowIndex === index && suggestions.length > 0 && (
                            <div className="absolute top-full left-0 right-0 bg-white border border-slate-200 rounded-b-lg shadow-lg z-50 max-h-40 overflow-y-auto">
                                {suggestions.map((s, i) => {
                                    const stock = getStockInfo(s);
                                    return (
                                        <div 
                                            key={i} 
                                            className="px-3 py-2 hover:bg-slate-50 cursor-pointer flex justify-between items-center text-sm"
                                            onMouseDown={() => selectSuggestion(index, s)}
                                        >
                                            <span className="font-medium text-slate-800">{s}</span>
                                            {stock !== null && (
                                                <span className={`text-xs px-2 py-0.5 rounded-full ${stock > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                                                    {stock > 0 ? `متاح: ${stock}` : 'غير متوفر'}
                                                </span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                        {/* Stock Indicator if exact match found */}
                        {getStockInfo(med.name) !== null && activeRowIndex !== index && (
                            <div className="absolute left-2 top-1/2 -translate-y-1/2 text-xs flex items-center gap-1 bg-white px-2 py-1 rounded shadow-sm border border-slate-100">
                                <Package size={12} className={getStockInfo(med.name)! > 0 ? "text-emerald-500" : "text-red-500"} />
                                <span className={getStockInfo(med.name)! > 0 ? "text-emerald-600" : "text-red-600"}>
                                    {getStockInfo(med.name)}
                                </span>
                            </div>
                        )}
                    </div>
                    
                    <input 
                        placeholder="الجرعة (مثال: 500mg)" 
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-1 focus:ring-teal-500 outline-none"
                        value={med.dosage}
                        onChange={e => updateMedication(index, 'dosage', e.target.value)}
                    />
                    <input 
                        placeholder="التكرار (مثال: 3 مرات يومياً)" 
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-1 focus:ring-teal-500 outline-none"
                        value={med.frequency}
                        onChange={e => updateMedication(index, 'frequency', e.target.value)}
                    />
                    <input 
                        placeholder="المدة (مثال: أسبوع)" 
                        className="col-span-2 w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-1 focus:ring-teal-500 outline-none"
                        value={med.duration}
                        onChange={e => updateMedication(index, 'duration', e.target.value)}
                    />
                </div>
                {medications.length > 1 && (
                    <button type="button" onClick={() => removeMedication(index)} className="text-slate-400 hover:text-red-500 mt-2">
                        <Trash2 size={18} />
                    </button>
                )}
            </div>
        ))}
      </div>

      <button type="button" onClick={addMedication} className="w-full py-2 border-2 border-dashed border-teal-200 text-teal-600 rounded-xl hover:bg-teal-50 hover:border-teal-300 transition-colors flex items-center justify-center gap-2 font-bold">
          <Plus size={18} />
          إضافة دواء آخر
      </button>

      <div>
          <div className="flex justify-between items-center mb-1">
              <label className="block text-sm font-medium text-slate-700">ملاحظات للصيدلي / المريض</label>
              <button 
                  type="button" 
                  onClick={toggleDictation}
                  className={`p-1.5 rounded-full transition-all flex items-center gap-2 text-xs font-bold ${isListening ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
              >
                  {isListening ? <><MicOff size={14} /> جاري الاستماع...</> : <><Mic size={14} /> إملاء صوتي</>}
              </button>
          </div>
          <textarea
              className="w-full px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-teal-500 outline-none resize-none h-20 transition-all focus:bg-white"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="اكتب ملاحظاتك هنا..."
          ></textarea>
      </div>

      <div className="pt-4 flex gap-3">
        <button
          type="submit"
          className="flex-1 bg-teal-600 text-white py-2 rounded-xl hover:bg-teal-700 transition-colors font-bold shadow-lg shadow-teal-600/20 flex items-center justify-center gap-2"
        >
          <Save size={18} />
          حفظ الروشتة
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-6 bg-slate-100 text-slate-600 py-2 rounded-xl hover:bg-slate-200 transition-colors font-medium"
        >
          إلغاء
        </button>
      </div>
    </form>
  );
};