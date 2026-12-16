import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const page = (f) => fileURLToPath(new URL(f, import.meta.url));

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        index: page('./index.html'),
        learn: page('./learn.html'),
        gates: page('./gates.html'),
        lab: page('./lab.html'),
        experiments: page('./experiments.html'),
        roadmap: page('./roadmap.html'),
        exam: page('./exam.html'),
      },
    },
  },
});