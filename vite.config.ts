import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    // Anything in `define` is baked into the public JavaScript. Keep the Gemini key out of production
    // builds (GitHub Pages is public); it is only used by the local dev server.
    const geminiKey = mode === 'production' ? '' : env.GEMINI_API_KEY;
    return {
      // The iOS app (VITE_TARGET=app) loads files from inside the app, so paths are relative there.
      base: process.env.VITE_TARGET === 'app' ? './' : '/zoeycamp/',
      server: {
        port: Number(process.env.PORT) || 3000,
        host: '0.0.0.0',
      },
      plugins: [react()],
      define: {
        'process.env.API_KEY': JSON.stringify(geminiKey),
        'process.env.GEMINI_API_KEY': JSON.stringify(geminiKey),
        // Build stamp shown in the HUD so you can tell whether a phone picked up the latest deploy.
        __BUILD_STAMP__: JSON.stringify(new Date().toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).replace(/\s/g, ''))
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
