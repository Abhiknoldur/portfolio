import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Relative paths, so the build works in any GitHub Pages folder.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
});
