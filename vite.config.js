import { defineConfig } from 'vite';
export default defineConfig({ build: { rollupOptions: { input: ['index.html', 'panel.html'] }, assetsInlineLimit: 0 } });
