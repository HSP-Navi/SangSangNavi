import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './', // 어느 주소에 올려도 열리게 한다
  plugins: [react(), tailwindcss()],
  build: { outDir: '../../dist', emptyOutDir: true, chunkSizeWarningLimit: 1200 },
  test: { environment: 'jsdom', setupFiles: './src/test/setup.ts' },
});
