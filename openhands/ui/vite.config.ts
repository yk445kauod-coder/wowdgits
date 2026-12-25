import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  base: '/harness/',
  plugins: [svelte()],
  build: { outDir: 'dist', emptyOutDir: true },
  server: { port: 5173, proxy: { '/api': 'http://127.0.0.1:12003', '/sockets': { target: 'ws://127.0.0.1:12003', ws: true } } }
});
