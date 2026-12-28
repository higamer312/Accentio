import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// A relative base lets the same build work at a domain root and under /Accentio/ on GitHub Pages.
export default defineConfig({ base: './', plugins: [react()] });
