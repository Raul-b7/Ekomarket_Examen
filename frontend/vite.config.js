import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
// Con React Router todas las páginas salen de un solo index.html,
// así que no hace falta declarar varias entradas como en EjemploSitioFull (admin.html).
export default defineConfig({
  plugins: [react()],
  server: {
    // En desarrollo, las llamadas a /api se envían al backend (npm run dev en backend/).
    // Si el backend no está levantado, el sitio usa la copia local de los productos.
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
});
