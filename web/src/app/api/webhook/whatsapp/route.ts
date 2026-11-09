// web/src/app/api/webhook/whatsapp/route.ts
import { NextRequest, NextResponse } from 'next/server';

// 1. مفاتيح البيئة الخاصة بـ Meta WhatsApp Cloud API
const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN || 'autofix_secret_token_2026';
const ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN || '';
const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID || '';

/**
 * 🔹 التحقق الأمني الأولي لـ Meta (Webhook Verification)
 * ميتا ترسل طلب GET للتأكد من أن السيرفر يخصك
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    return new Response(challenge, {
      status: 200,
      headers: { 'Content-Type': 'text/plain' },
    });
  }

  return NextResponse.json({ error: 'Verification token mismatch' }, { status: 403 });
}

/**
 * 🔹 استقبال رسائل الواتساب والرد عليها بالتشخيص
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // استخراج الرسالة ورقم المرسل
    const entry = body.entry?.[0];
    const change = entry?.changes?.[0]?.value;
    const message = change?.messages?.[0];

    // إذا لم تكن رسالة نصية واردة من زبون، نتجاهلها ونرجع 200 فوراً
    if (!message || message.type !== 'text') {
      return NextResponse.json({ status: 'ignored' }, { status: 200 });
    }

    const from = message.from; // رقم هاتف العميل (مثال: 2010xxxxxxxx)
    const userText = message.text?.body || '';

    // توليد التشخيص المناسب (محلياً أو عبر محرك التشخيص)
    const replyText = generateWhatsAppDiagnosis(userText);

    // إرسال الرد إلى واتساب العميل عبر Meta Graph API
    if (ACCESS_TOKEN && PHONE_NUMBER_ID) {
      await sendWhatsAppMessage(from, replyText);
    }

    // إشعار Meta باستلام الرسالة بنجاح لمنع تكرار الإرسال
    return NextResponse.json({ status: 'success' }, { status: 200 });
  } catch (error) {
    console.error('WhatsApp Webhook Error:', error);
    return NextResponse.json({ error: 'Internal Error' }, { status: 200 }); // Meta تتطلب دائماً 200 لمنع التعليق
  }
}

/**
 * محرك التشخيص المهيأ خصيصاً لتنسيق واتساب (*Bold* و Emojis)
 */
function generateWhatsAppDiagnosis(query: string): string {
  const q = query.toLowerCase();

  if (q.includes('p0300')) {
    return (
      `🚨 *تقرير تشخيص عطل AutoFix AI*\n\n` +
      `*كود العطل:* P0300 (Random Cylinder Misfire)\n` +
      `*الخطورة:* 🔴 *حرجة جداً / تجنب القيادة*\n` +
      `*السبب الرئيسي:* احتراق غير منتظم في السلندرات قد يؤدي لتلف المحول الحفاز.\n\n` +
      `🔧 *قطع الغيار المطلوبة المتاحة بالورشة:*\n` +
      `• طقم شمعات احتراق أصلية (Denso Iridium).\n` +
      `• كويل إشعال (Ignition Coil Pack).\n\n` +
      `📞 *لحجز موعد فحص فوري بالورشة، أرسل كلمة "حجز".*`
    );
  }

  if (q.includes('p0171')) {
    return (
      `⚠️ *تقرير تشخيص عطل AutoFix AI*\n\n` +
      `*كود العطل:* P0171 (System Too Lean - Bank 1)\n` +
      `*الخطورة:* 🟡 *متوسطة (السيارة صالحة للقيادة بحذر)*\n` +
      `*السبب الرئيسي:* هواء زائد يدخل المحرك بسبب تسريب خراطيم الفاكيوم أو اتساخ حساس الهواء (MAF).\n\n` +
      `🔧 *قطع الغيار الموصى بها:*\n` +
      `• منظف حساس هواء أو حساس MAF أصلي.\n` +
      `• خرطوم صمام التبخير PCV Hose.\n\n` +
      `📞 *لحجز موعد بالورشة، أرسل كلمة "حجز".*`
    );
  }

  if (q.includes('p0420')) {
    return (
      `⚠️ *تقرير تشخيص عطل AutoFix AI*\n\n` +
      `*كود العطل:* P0420 (Catalyst System Efficiency)\n` +
      `*الخطورة:* 🟡 *انخفاض كفاءة دبة التلوث وعادم السيارة*\n` +
      `*الأسباب:* انسداد أو تلف فلتر البيئة (دبة الشكمان) أو تلف حساس الأكسجين السفلي.\n\n` +
      `🔧 *القطع المتوافقة المتاحة:*\n` +
      `• دبة تلوث مطابقة لمواصفات الفحص.\n` +
      `• حساس أكسجين خلفي Denso / Bosch.`
    );
  }

  // الرد العام التوجيهي
  return (
    `🚗 *مساعد AutoFix الذكي لخدمات صيانة السيارات*\n\n` +
    `لقد استلمنا استفسارك: _"${query}"_\n\n` +
    `لتقديم عرض سعر وتحديد قطع الغيار المتوافقة بدقة، يرجى تزويدنا بـ:\n` +
    `1️⃣ نوع السيارة وموديلها وسنة الصنع.\n` +
    `2️⃣ كود العطل من فحص الكمبيوتر (مثل P0300 أو P0171) أو وصف العطل بالتفصيل.\n\n` +
    `👨‍🔧 _سيقوم مهندس الاستقبال بالرد عليك فوراً خلال دقائق._`
  );
}

/**
 * دالة الإرسال عبر خوادم Meta Graph API الرسمية
 */
async function sendWhatsAppMessage(to: string, messageText: string) {
  const url = `https://graph.facebook.com/v21.0/${PHONE_NUMBER_ID}/messages`;

  await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: to,
      type: 'text',
      text: { body: messageText },
    }),
  });
}