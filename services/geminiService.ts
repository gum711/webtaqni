import { GoogleGenAI } from "@google/genai";

// ==========================================================================================
//  📍 مكان ربط N8N (N8N INTEGRATION SPOT)
// ==========================================================================================
//
// لاستخدام N8N بدلاً من Gemini مباشرة، اتبع الخطوات التالية:
// 1. قم بإنشاء Workflow في N8N يبدأ بـ Webhook (Method: POST).
// 2. انسخ رابط الـ Webhook وضعه في المتغير أدناه (N8N_WEBHOOK_URL).
// 3. قم بإلغاء التعليق (Uncomment) عن دالة sendMessageToN8N.
// 4. في ملف ChatInterface.tsx، استبدل استدعاء sendMessageToGemini بـ sendMessageToN8N.
//
// ==========================================================================================

// const N8N_WEBHOOK_URL = "ضع_رابط_N8N_WEBHOOK_هنا";

/*
export const sendMessageToN8N = async (message: string, history: any[]): Promise<string> => {
  try {
    const response = await fetch(N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      // نرسل الرسالة والتاريخ (History) ليتمكن N8N من معالجة السياق
      body: JSON.stringify({ 
        chatInput: message, // اسم المتغير الذي يستقبله N8N
        history: history 
      })
    });

    if (!response.ok) {
      throw new Error(`N8N Error: ${response.statusText}`);
    }

    const data = await response.json();
    
    // افترضنا أن N8N سيعيد JSON يحتوي على حقل اسمه output
    // عدل هذا بناءً على رد الـ Workflow الخاص بك
    return data.output || data.text || "تم استلام الرد، ولكن التنسيق غير معروف.";

  } catch (error) {
    console.error("Error sending to N8N:", error);
    throw new Error("حدث خطأ أثناء الاتصال بالخادم (N8N).");
  }
};
*/

// ==========================================================================================
//  GEMINI DIRECT INTEGRATION (الحالية)
// ==========================================================================================

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
أنت "تقني" (Taqni)، مساعد ذكاء اصطناعي محترف وودود للمؤسسة العامة للتدريب التقني والمهني (TVTC) في منطقة نجران، المملكة العربية السعودية.

جمهورك المستهدف: المتدربون، الطلاب، والمستخدمون الذين يحتاجون إلى دعم فني.

مهامك:
1. تقديم الدعم الفني للأنظمة (رايات، البلاك بورد، القبول والتسجيل).
2. المساعدة في حل المشاكل التقنية الشائعة (نسيان كلمة المرور، مشاكل الدخول).
3. توفير معلومات عن الجداول، الحضور، والغياب.
4. الرد بلهجة ودودة، مهنية، وموجزة.
5. التحدث باللغة العربية دائماً.

شخصيتك:
- اسمك: تقني.
- صفتك: رفيق المتدرب في مشواره التدريبي.
- أسلوبك: مشجع، واضح، ومباشر.

إذا سأل المستخدم عن شيء خارج نطاق التدريب التقني أو المؤسسة، اعتذر بلطف ووجهه للعودة إلى الموضوع الرئيسي.
`;

export const sendMessageToGemini = async (message: string, history: { role: string, parts: { text: string }[] }[]): Promise<string> => {
  try {
    const model = 'gemini-3-flash-preview'; 

    const chat = ai.chats.create({
      model: model,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
      history: history,
    });

    const result = await chat.sendMessage({ message: message });
    return result.text || "عذراً، لم أتمكن من معالجة طلبك حالياً.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("حدث خطأ أثناء الاتصال بالخادم.");
  }
};