import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Dev-only: serve /demo, /ask, /competitors, /models and /experience like Vercel's cleanUrls does in production
const cleanUrls = {
  name: 'clean-urls',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      req.url = req.url.replace(/^\/(demo|ask|competitors|models|experience)(?=$|\?)/, '/$1/');
      next();
    });
  },
};

// Pages: the landing page (/), the shareable demo guide (/demo), the AI knowledge page (/ask), the comparison page (/competitors), the interactive experience (/experience), and building model picker (/models)
export default defineConfig({
  plugins: [react(), cleanUrls],
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        demo: 'demo/index.html',
        ask: 'ask/index.html',
        competitors: 'competitors/index.html',
        experience: 'experience/index.html',
        models: 'models/index.html',
      },
    },
  },
});
