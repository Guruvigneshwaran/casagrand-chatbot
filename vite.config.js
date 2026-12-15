import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3001'
    }
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    cssMinify: false,
    rollupOptions: {
      output: {
        entryFileNames: 'app.js',
        assetFileNames: ({ names }) => names?.some(name => name.endsWith('.css')) ? 'styles.css' : 'assets/[name]-[hash][extname]'
      }
    }
  }
});
