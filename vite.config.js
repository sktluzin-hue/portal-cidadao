import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // Separar os pacotes grandes tem dois efeitos: o navegador só baixa o
    // Leaflet quando abre um mapa, e uma atualização do nosso código não
    // invalida o cache do React nem do Firebase.
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('firebase') || id.includes('@firebase')) return 'firebase';
          if (id.includes('leaflet')) return 'leaflet';
          // Só o jsPDF. html2canvas/dompurify/canvg são import() dinâmicos
          // internos dele, usados apenas por recursos que não chamamos —
          // agrupá-los aqui obrigaria o navegador a baixar 380 KB à toa.
          if (id.includes('jspdf')) return 'pdf';
          if (id.includes('react-router')) return 'router';
          if (id.includes('/react') || id.includes('/scheduler')) return 'react';
        },
      },
    },
  },
});
