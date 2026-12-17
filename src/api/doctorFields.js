// اسم الحقل اللي الـ API بيستخدمه للينك اللوكيشن (خريطة الدكتور).
//
// الـ API هو اللي بيسمّي حقوله، فمش صح نخمّن الاسم ونبعته — ASP.NET بيتجاهل أي حقل
// مش موجود في الـ DTO من غير ما يرجّع خطأ، فالقيمة كانت هتضيع من غير ما حد يعرف.
// علشان كده الاسم بيتقرا من رد الـ API نفسه: أول مفتاح في رد GET /api/Doctors اسمه
// فيه map أو location وبينتهي بـ url/link (أو قيمته لينك خرائط).
// لو حبيت تثبّته بإيدك، اكتب الاسم في LOCATION_FIELD_OVERRIDE وهو اللي هيتمشي عليه.

export const LOCATION_FIELD_OVERRIDE = '';

const NAME = /(map|location)/i;
const LINK = /(url|link)$/i;
const MAPS_URL = /^https?:\/\/(maps\.|goo\.gl\/maps|.*google\.[a-z.]+\/maps|.*maps\.google\.)/i;

// مفتاح الـ API اللي بيشيل لينك اللوكيشن، أو '' لو الـ API مابيرجّعش حقل زي ده.
export const findLocationField = (raw) => {
  if (LOCATION_FIELD_OVERRIDE) return LOCATION_FIELD_OVERRIDE;
  if (!raw || typeof raw !== 'object') return '';
  const key = Object.keys(raw).find((k) => {
    if (!NAME.test(k)) return false;
    const value = raw[k];
    return LINK.test(k) || (typeof value === 'string' && MAPS_URL.test(value));
  });
  return key || '';
};

// أسماء بديلة بنجرّبها لو الـ API مرجّعش ولا دكتور في اللستة (لستة فاضية مثلاً).
// مش بنبعتها على السيرفر غير لما نتأكد إن الـ API بيرجّعها.
export const LOCATION_FIELD_CANDIDATES = [
  'mapUrl', 'locationUrl', 'locationLink', 'mapLink', 'mapsUrl', 'googleMapsUrl', 'clinicLocationUrl',
];
