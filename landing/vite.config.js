import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dev-only: serve /demo like Vercel's cleanUrls does in production
const demoCleanUrl = {
  name: 'demo-clean-url',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      if (req.url === '/demo' || req.url.startsWith('/demo?')) req.url = req.url.replace('/demo', '/demo/');
      next();
    });
  },
};

// Two pages: the landing page (/) and the shareable demo guide (/demo)
export default defineConfig({
  plugins: [react(), demoCleanUrl],
  build: {
    rollupOptions: {
      input: { main: 'index.html', demo: 'demo/index.html' },
    },
  },
});
