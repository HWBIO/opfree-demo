import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// 根路径部署（本地 / 自有域名）默认 '/'；GitHub Pages 子路径由 CI 注入 VITE_BASE_PATH=/opfree-demo/
export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react(), tailwindcss()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: false,
  },
})
