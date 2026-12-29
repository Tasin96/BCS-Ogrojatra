import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2022',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules')) {
            if (id.includes('recharts') || id.includes('d3-')) {
              return 'charts';
            }
            if (id.includes('@supabase')) {
              return 'supabase';
            }
            if (id.includes('react-router') || id.includes('/react/') || id.includes('/react-dom/')) {
              return 'vendor';
            }
          }
          if (id.includes('/src/data/previousYears')) {
            return 'content-pyq';
          }
          if (
            id.includes('/src/data/allSubjectsExpansionPack') ||
            id.includes('/src/data/megaExpansionPack') ||
            id.includes('/src/data/superRevisionPack')
          ) {
            return 'content-expansion';
          }
          if (
            id.includes('/src/data/deepNotesLibrary') ||
            id.includes('/src/data/deepPracticeQuestions') ||
            id.includes('/src/data/masterLibrary') ||
            id.includes('/src/data/contentSeed')
          ) {
            return 'content-core';
          }
          return undefined;
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/testSetup.ts'],
    css: false,
  },
});
