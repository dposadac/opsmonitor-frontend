import { fileURLToPath, URL } from 'node:url'

import { defineConfig, type Plugin } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

// Config de pruebas independiente del bundle de dev (sin vue-devtools).
// El cast del plugin salva el desfase de tipos entre el Vite 8 del proyecto y
// el Vite 7 que empaqueta `vitest/config`; en runtime el plugin es el mismo.
export default defineConfig({
  plugins: [vue() as Plugin],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.{spec,test}.ts'],
  },
})
