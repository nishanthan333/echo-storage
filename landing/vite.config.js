import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dev-only: serve /demo and /ask like Vercel's cleanUrls does in production
const cleanUrls = {
  name: 'clean-urls',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      req.url = req.url.replace(/^\/(demo|ask)(?=$|\?)/, '/$1/');
      next();
    });
  },
};

// Pages: the landing page (/), the shareable demo guide (/demo) and the AI knowledge page (/ask)
export default defineConfig({
  plugins: [react(), cleanUrls],
  build: {
    rollupOptions: {
      input: { main: 'index.html', demo: 'demo/index.html', ask: 'ask/index.html' },
    },
  },
});
