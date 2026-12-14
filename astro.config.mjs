// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://martinsigler.com',
  // Service d'images : celui d'Astro, plus l'option « smooth » (src/lib/image-service.ts).
  image: {
    service: { entrypoint: './src/lib/image-service.ts' },
  },
});