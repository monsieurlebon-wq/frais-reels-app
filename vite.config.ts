import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/frais-reels-app/', // Indique le nom de ton futur dépôt
  server: {
    port: 3000,
    host: true
  }
});