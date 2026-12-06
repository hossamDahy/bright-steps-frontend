import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// بنقرأ ملفات .env علشان عنوان الباك اند يتغير بدون ما نلمس الكود.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  // أي طلب بيبدأ بـ /api بيتحوّل لسيرفر الـ .NET.
  // ليه؟ المتصفح بيشوف إن الفرونت والباك على نفس العنوان، فمفيش مشكلة CORS أثناء التطوير.
  const proxy = {
    '/api': {
      target: env.BACKEND_URL || 'https://fhdk74m4-5241.eun1.devtunnels.ms',
      changeOrigin: true,
      secure: false, // شهادة HTTPS المحلية بتاعة .NET (dev cert) مش موثوقة، فبنتجاهل التحقق في التطوير بس
    },
  };

  return {
    plugins: [react()],
    // host: true = السيرفر يتفتح على الشبكة المحلية (للتجربة من الموبايل)
      server: { host: true, proxy, watch: { ignored: ['**/.vs/**'] } },
    preview: { proxy }, // نفس الـ proxy لأمر npm run preview
  };
});
