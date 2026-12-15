/**
 * public/ 下的静态资源统一走这里，自动拼上部署 base。
 * - 本地 dev / 根路径部署：BASE_URL = '/'            → '/brand/opfree-mark.png'
 * - GitHub Pages 子路径：  BASE_URL = '/opfree-demo/'  → '/opfree-demo/brand/opfree-mark.png'
 * 直接写 src="/brand/..." 在子路径下会 404，所以不要在组件里手写绝对路径。
 */
export function asset(path: string) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`
}
