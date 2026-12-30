// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://harmonyand.design',
  // Astro 7 defaults to JSX whitespace rules ('jsx'), which drops spaces
  // between inline elements in our copy. Keep the HTML-aware behavior.
  compressHTML: true,
  vite: {
    plugins: [tailwindcss()]
  }
});
