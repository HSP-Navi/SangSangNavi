import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// npm run dev로 켰을 때 자료를 받아 올 서버. 내 컴퓨터에서 서버를 켰으면 API=http://127.0.0.1:8100 npm run dev
const API = process.env.API || 'https://yj-dev.duckdns.org';

export default defineConfig({
  base: './', // 어느 주소에 올려도 열리게 한다
  plugins: [react(), tailwindcss()],
  server: { proxy: { '/api': { target: API, changeOrigin: true } } },
  build: { outDir: '../../dist', emptyOutDir: true, chunkSizeWarningLimit: 1200 },
  test: { environment: 'jsdom', setupFiles: './src/test/setup.ts' },
});
