import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

// Two pages: the debugger (index.html) and the animation window (animation.html).
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        animation: fileURLToPath(new URL('./animation.html', import.meta.url)),
      },
    },
  },
});
