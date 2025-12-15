import React, { useState, useRef } from 'react';
import { RadiologyRequest, FileAttachment, Staff } from '../types';
import { Scan, Upload, FileText, CheckCircle2, Search, Image as ImageIcon, Clock, User, File, Trash2 } from 'lucide-react';

interface RadiologyViewProps {
  requests: RadiologyRequest[];
  onCompleteRequest: (requestId: string, files: FileAttachment[]) => void;
  currentUser: Staff | null;
}

export const RadiologyView: React.FC<RadiologyViewProps> = ({ requests, onCompleteRequest, currentUser }) => {
  const [selectedRequest, setSelectedRequest] = useState<RadiologyRequest | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<FileAttachment[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<'pending' | 'completed'>('pending');

  const filteredRequests = requests.filter(r => r.status === tab);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
          const file = e.target.files[0];
          const newFile: FileAttachment = {
              id: crypto.randomUUID(),
              name: `[أشعة] ${file.name}`,
              type: file.type.startsWith('image') ? 'image' : 'pdf',
              category: 'radiology',
              size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
              date: new Date().toISOString(),
              url: URL.createObjectURL(file),
              uploadedBy: currentUser?.name || 'مستخدم'
          };
          setUploadedFiles(prev => [...prev, newFile]);
          
          // Reset input
          if (fileInputRef.current) fileInputRef.current.value = '';
      }
  };

  const removeFile = (id: string) => {
      setUploadedFiles(prev => prev.filter(f => f.id !== id));
  };

  const submitCompletion = () => {
      if (selectedRequest && uploadedFiles.length > 0) {
          if (window.confirm('هل أنت متأكد من إنهاء الطلب وإرسال النتائج للطبيب؟')) {
            onCompleteRequest(selectedRequest.id, uploadedFiles);
            setSelectedRequest(null);
            setUploadedFiles([]);
          }
      } else {
          alert('يرجى رفع ملف واحد على الأقل قبل الإنهاء.');
      }
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-6 animate-fade-in">
        {/* Sidebar List */}
        <div className="w-1/3 bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col overflow-hidden">
             <div className="p-4 border-b border-slate-100 bg-slate-50">
                 <div className="flex gap-2 bg-slate-200 p-1 rounded-lg mb-4">
                     <button 
                        onClick={() => { setTab('pending'); setSelectedRequest(null); }}
                        className={`flex-1 py-1 text-sm font-bold rounded-md transition-all ${tab === 'pending' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                     >
                         قيد الانتظار
                     </button>
                     <button 
                        onClick={() => { setTab('completed'); setSelectedRequest(null); }}
                        className={`flex-1 py-1 text-sm font-bold rounded-md transition-all ${tab === 'completed' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                     >
                         مكتملة
                     </button>
                 </div>
                 <h3 className="font-bold text-slate-800 flex items-center gap-2 text-sm">
                     <Scan size={18} className="text-teal-600" />
                     {tab === 'pending' ? 'طلبات تحتاج إجراء' : 'أرشيف الأشعة'} ({filteredRequests.length})
                 </h3>
             </div>
             
             <div className="flex-1 overflow-y-auto p-2 space-y-2">
                 {filteredRequests.length > 0 ? filteredRequests.map(req => (
                     <div 
                        key={req.id}
                        onClick={() => setSelectedRequest(req)}
                        className={`p-4 rounded-xl cursor-pointer transition-all border ${
                            selectedRequest?.id === req.id 
                            ? 'bg-teal-50 border-teal-200 shadow-sm' 
                            : 'bg-white border-transparent hover:bg-slate-50'
                        }`}
                     >
                         <div className="flex justify-between items-start mb-2">
                             <span className="text-xs font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-600">{req.date.split('T')[0]}</span>
                             {req.status === 'completed' && <CheckCircle2 size={14} className="text-emerald-500" />}
                         </div>
                         <h4 className="font-bold text-slate-800">{req.title}</h4>
                         <p className="text-xs text-slate-500 mt-1">المريض: {req.patientName}</p>
                         <p className="text-xs text-slate-400 mt-0.5">الطبيب: {req.doctorName}</p>
                     </div>
                 )) : (
                     <div className="text-center py-10 text-slate-400 text-sm">لا توجد طلبات</div>
                 )}
             </div>
        </div>

        {/* Details Area */}
        <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col relative overflow-hidden">
            {selectedRequest ? (
                <div className="h-full flex flex-col">
                    <div className="p-6 border-b border-slate-100">
                        <div className="flex items-start gap-4 mb-4">
                            <div className="w-12 h-12 bg-teal-50 text-teal-600 rounded-xl flex items-center justify-center shrink-0">
                                <Scan size={24} />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-800 mb-1">{selectedRequest.title}</h2>
                                <div className="flex items-center gap-4 text-sm text-slate-500">
                                    <span className="flex items-center gap-1"><User size={14} /> {selectedRequest.patientName}</span>
                                    <span className="flex items-center gap-1"><Clock size={14} /> {selectedRequest.date.split('T')[0]}</span>
                                </div>
                            </div>
                        </div>
                        
                        {selectedRequest.notes && (
                            <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 text-sm text-amber-800">
                                <span className="font-bold block mb-1">ملاحظات الطبيب:</span>
                                {selectedRequest.notes}
                            </div>
                        )}
                    </div>

                    <div className="flex-1 p-6 overflow-y-auto">
                        {selectedRequest.status === 'pending' ? (
                            <div className="space-y-6">
                                <div 
                                    onClick={() => fileInputRef.current?.click()}
                                    className="border-2 border-dashed border-slate-300 rounded-xl p-10 flex flex-col items-center justify-center text-slate-400 hover:border-teal-500 hover:bg-teal-50/30 hover:text-teal-600 transition-all cursor-pointer group"
                                >
                                    <Upload size={48} className="mb-4 group-hover:scale-110 transition-transform" />
                                    <p className="font-bold text-lg">اضغط لرفع صور الأشعة أو التقارير</p>
                                    <p className="text-sm opacity-70">JPEG, PNG, PDF (Max 20MB)</p>
                                    <input 
                                        type="file" 
                                        ref={fileInputRef} 
                                        className="hidden" 
                                        onChange={handleFileUpload} 
                                    />
                                </div>

                                {uploadedFiles.length > 0 && (
                                    <div className="space-y-3">
                                        <h4 className="font-bold text-slate-700 border-b border-slate-100 pb-2">الملفات الجاهزة للإرسال</h4>
                                        {uploadedFiles.map(file => (
                                            <div key={file.id} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm text-slate-500">
                                                        {file.type === 'image' ? <ImageIcon size={20} /> : <FileText size={20} />}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-slate-800">{file.name}</p>
                                                        <p className="text-xs text-slate-500">بواسطة: {file.uploadedBy} | الحجم: {file.size}</p>
                                                    </div>
                                                </div>
                                                <button 
                                                    onClick={() => removeFile(file.id)}
                                                    className="text-red-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-lg transition-colors"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-2">
                                <CheckCircle2 size={64} className="text-emerald-200" />
                                <p className="font-bold text-lg text-emerald-700">تم إكمال هذا الطلب</p>
                                <p className="text-sm">النتائج محفوظة في ملف المريض</p>
                            </div>
                        )}
                    </div>

                    {selectedRequest.status === 'pending' && (
                        <div className="p-6 border-t border-slate-100 bg-slate-50">
                            <button 
                                onClick={submitCompletion}
                                disabled={uploadedFiles.length === 0}
                                className="w-full bg-teal-600 disabled:bg-slate-300 disabled:cursor-not-allowed text-white py-3 rounded-xl font-bold hover:bg-teal-700 transition-colors shadow-lg shadow-teal-600/20 flex items-center justify-center gap-2"
                            >
                                <CheckCircle2 size={20} />
                                إنهاء الطلب وإرسال النتائج
                            </button>
                        </div>
                    )}
                </div>
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-4 opacity-50">
                    <Scan size={64} className="text-slate-300" />
                    <p className="text-xl font-medium">اختر طلباً من القائمة لعرض التفاصيل</p>
                </div>
            )}
        </div>
    </div>
  );
};