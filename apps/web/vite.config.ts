import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// The site can hold an AI key, so only its own scripts may run. The coach may reach any https service or this computer.
const policy = [
  "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data:", "media-src 'self' blob:",
  "connect-src 'self' https: http://localhost:* http://127.0.0.1:*", "object-src 'none'", "base-uri 'self'", "form-action 'self'",
].join('; ');

// A relative base lets the same build work at a domain root and under /Accentio/ on GitHub Pages.
export default defineConfig({
  base: './',
  plugins: [react(), {
    name: 'content-policy',
    apply: 'build',
    transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: policy }, injectTo: 'head-prepend' }],
  }],
});
