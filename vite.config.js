import { defineConfig } from 'vite';
export default defineConfig({
  build: { rollupOptions: { input: ['index.html', 'panel.html', 'menu.html', 'cocina.html'] }, assetsInlineLimit: 0 },
  // Con `npm run servidor` en otra terminal, los pedidos también funcionan en `npm run dev`.
  server: { proxy: { '/api': { target: 'http://localhost:8787', ws: true, changeOrigin: false } } },
});
