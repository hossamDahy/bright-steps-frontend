// بنقرا صورة من جهاز المستخدم ونحوّلها Data URL مصغّرة (أقصى ضلع 512px).
// الفايدة: المعاينة تظهر فوراً، والموك يقدر يخزّنها في localStorage من غير ما يملّي المساحة.
// الملف الأصلي بيفضل موجود لوحده (بنبعته multipart للباك اند الحقيقي).
export function fileToDataUrl(file, maxSize = 512) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('read-failed'));
    reader.onload = () => {
      const original = String(reader.result);
      const img = new Image();
      // لو المتصفح مش قادر يرسمها (صيغة غريبة) نرجّع الأصل زي ما هو
      img.onerror = () => resolve(original);
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        if (scale === 1 && original.length < 120000) return resolve(original);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        return resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = original;
    };
    reader.readAsDataURL(file);
  });
}
