import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dev-only: serve /demo, /ask and /competitors like Vercel's cleanUrls does in production
const cleanUrls = {
  name: 'clean-urls',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      req.url = req.url.replace(/^\/(demo|ask|competitors)(?=$|\?)/, '/$1/');
      next();
    });
  },
};

// Pages: the landing page (/), the shareable demo guide (/demo), the AI knowledge page (/ask) and the comparison page (/competitors)
export default defineConfig({
  plugins: [react(), cleanUrls],
  build: {
    rollupOptions: {
      input: { main: 'index.html', demo: 'demo/index.html', ask: 'ask/index.html', competitors: 'competitors/index.html' },
    },
  },
});
