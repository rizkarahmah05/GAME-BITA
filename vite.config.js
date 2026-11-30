import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './', // path relatif agar aman di WebView Capacitor
  server: {
    host: true, // bisa dibuka dari HP lewat alamat "Network" di terminal
    port: 5173,
  },
});