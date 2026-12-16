import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vite'

/**
 * 演示站保护：仅当构建时显式注入 VITE_NOINDEX=1（GitHub Pages 演示部署）才插入 noindex。
 * 正式官网构建（opfree.net）不要设置该环境变量，保持可被搜索引擎收录。
 */
function demoNoindex(): Plugin {
  return {
    name: 'opfree-demo-noindex',
    transformIndexHtml() {
      if (process.env.VITE_NOINDEX !== '1') return
      return [
        {
          tag: 'meta',
          attrs: { name: 'robots', content: 'noindex,nofollow' },
          injectTo: 'head',
        },
      ]
    },
  }
}

// 根路径部署（本地 / 自有域名）默认 '/'；GitHub Pages 子路径由 CI 注入 VITE_BASE_PATH=/opfree-demo/
export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react(), tailwindcss(), demoNoindex()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: false,
  },
})
