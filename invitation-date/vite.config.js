import { defineConfig } from 'vite';

export default defineConfig(({ command }) => ({
  // En production, le site est publié sous /invitation-numerique/ (GitHub Pages).
  base: command === 'build' ? '/invitation-numerique/' : '/',
}));
