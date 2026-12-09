import process from 'node:process'
import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Prefix '' agar DEV_SERVER_PORT terbaca di sini tanpa ikut masuk bundle klien.
  const env = loadEnv(mode, process.cwd(), '')
  const port = Number(env.DEV_SERVER_PORT) || 5173

  return {
    plugins: [vue(), vueDevTools()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      // Dari DEV_SERVER_PORT (default 5173) agar cocok dengan CORS_ORIGIN backend; gagal jika port terpakai.
      port,
      strictPort: true,
    },
  }
})
