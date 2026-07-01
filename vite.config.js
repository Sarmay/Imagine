// @ts-check
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import createSvgSpritePlugin from 'vite-plugin-svg-sprite'

/**
 * @type { import('vite').UserConfig }
 */
export default defineConfig({
  base: './',
  plugins: [
    react(),
    createSvgSpritePlugin({
      symbolId: 'icon-[name]',
    }),
  ],
  build: {
    outDir: './dist/web',
  },
  server: {
    port: 9999,
  },
})
