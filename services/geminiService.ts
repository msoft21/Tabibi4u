import { GoogleGenAI } from "@google/genai";
import { Patient } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generatePatientSummary = async (patient: Patient, recentNotes: string): Promise<string> => {
  try {
    const prompt = `
      أنت مساعد طبي ذكي. قم بتحليل بيانات المريض التالية وقدم ملخصاً طبياً موجزاً باللغة العربية للطبيب المعالج.
      
      بيانات المريض:
      الاسم: ${patient.name}
      العمر: ${patient.age}
      التاريخ الطبي السابق: ${patient.medicalHistory.join(', ')}
      
      ملاحظات الزيارة الحالية/الأخيرة:
      ${recentNotes}
      
      المطلوب:
      1. تلخيص الحالة الصحية الحالية.
      2. اقتراح توصيات عامة (بناءً على المعلومات المتاحة فقط).
      3. تنبيه إذا كان هناك أي تعارضات محتملة أو علامات خطر بناء على التاريخ المرضي.
      
      اجعل الرد مهنياً ومختصراً.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "عذراً، لم أتمكن من إنشاء الملخص.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "حدث خطأ أثناء الاتصال بالمساعد الذكي. يرجى التحقق من مفتاح API.";
  }
};

export const analyzeFinancialTrends = async (income: number, expenses: number, clinicName: string): Promise<string> => {
  try {
      const prompt = `
      بصفتك محلل مالي للعيادات الطبية، قدم نصيحة قصيرة جداً (سطرين) بناءً على البيانات التالية لفرع ${clinicName}:
      الإيرادات: ${income}
      المصروفات: ${expenses}
      `;
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      return response.text || "";
  } catch (e) {
      return "";
  }
};

export const generateClinicReport = async (stats: { patients: number, appointments: number, income: number, expenses: number }): Promise<string> => {
    try {
        const prompt = `
        أنت مستشار إداري متخصص في إدارة العيادات الطبية.
        قم بكتابة تقرير أداء شهري موجز وتوجيهي لمدير العيادة بناءً على البيانات التالية:
        
        - إجمالي عدد المرضى المسجلين: ${stats.patients}
        - عدد المواعيد هذا الشهر: ${stats.appointments}
        - إجمالي الإيرادات: ${stats.income} جنيه
        - إجمالي المصروفات: ${stats.expenses} جنيه
        - صافي الربح: ${stats.income - stats.expenses} جنيه
        
        المطلوب في التقرير:
        1. تقييم عام للأداء (ممتاز/جيد/يحتاج تحسين) مع السبب.
        2. تحليل مالي مبسط.
        3. نصيحة عملية واحدة لزيادة الأرباح أو تحسين الكفاءة الشهر القادم.
        
        الأسلوب: رسمي، محفز، ومباشر.
        `;
    
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
        });
    
        return response.text || "لا يمكن إنشاء التقرير حالياً.";
      } catch (error) {
        console.error("Gemini Report Error:", error);
        return "حدث خطأ أثناء تحليل البيانات.";
      }
};