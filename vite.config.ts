import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function githubPagesSpaFallbackPlugin() {
  return {
    name: 'crucible-gh-pages-404',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const idx = path.join(distDir, 'index.html');
      const err404 = path.join(distDir, '404.html');
      if (fs.existsSync(idx)) {
        fs.copyFileSync(idx, err404);
      }
    },
  };
}

function resolveViteBasePath(): string {
  if (process.env.VITE_BASE_PATH) {
    return process.env.VITE_BASE_PATH;
  }
  const ghRepo = process.env.GITHUB_REPOSITORY?.split('/')[1];
  if (ghRepo) {
    return ghRepo.endsWith('.github.io') ? '/' : `/${ghRepo}/`;
  }
  return '/Crucible/';
}

export default defineConfig({
  base: resolveViteBasePath(),
  plugins: [react(), tailwindcss(), githubPagesSpaFallbackPlugin()],
  worker: {
    format: 'es',
  },
  server: {
    port: 5173,
    watch: {
      ignored: ['**/.anvil-data/**', '**/anvil.db*', '**/.anvil-labs/**'],
    },
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:4010',
        changeOrigin: true,
        xfwd: true,
      },
    },
  },
});
