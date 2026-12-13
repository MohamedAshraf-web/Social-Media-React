import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/Social-Media-React/',
  plugins: [react()],
  server: {
    proxy: {
      '/api-proxy': {
        target: 'https://route-posts.routemisr.com',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/api-proxy/, ''),
      },
    },
  },
});
