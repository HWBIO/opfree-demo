/**
 * 首页首屏 Banner 位数据。
 * 支持多条轮播；新增一条 = 往数组里加一项即可（顺序即播放顺序）。
 *
 * 三种形态（按优先级）：
 * - 视频版（`video` 有值）：封面 + 播放键，点按后才挂播放器。片源复用「关于我们」的品牌片，
 *   改 lib/mock.ts 的 BRAND.aboutVideo 即可，两处同步。`BRAND.aboutVideo` 为空时这一条自动跳过。
 * - 整图版（`image` 有值）：图片铺满 banner，整块可点，不再叠文案（投放图自带文案）。
 *   比例和 banner 位差很多的图用 `layout: 'band'` 或 `fit: 'contain'` 处理，别硬裁。
 *   图片加载失败时回落到文字版，不会出现破图。
 * - 文字版（默认）：渐变底 + 标题/描述/CTA + 数据条，纯 CSS，离线可看。
 *
 * 外链（`external: true`）会在新窗口打开。
 */
import type { VideoSource } from '../components/shared/VideoEmbed'
import { asset } from './asset'
import { BRAND } from './mock'

export interface HomeBanner {
  id: string
  /** 左上角小标签 */
  tag: string
  title: string
  desc: string
  cta: string
  href: string
  /** 站外链接：新窗口打开 */
  external?: boolean
  /** 配色主题，只用站内已有色板 */
  theme: 'brand' | 'ink' | 'sky'
  /** 底部数据条，2–3 项最佳 */
  stats?: { value: string; label: string }[]
  /** 整图投放：填 public 下的路径或外链 URL */
  image?: string
  /**
   * 图片填充方式：
   * - `contain`（推荐给比例与 banner 位差异大的图）：整图完整可见，上下/左右留白用
   *   同一张图放大虚化补满，不丢文字、不裁主体；
   * - `cover`：裁切铺满，适合比例接近 banner 位的图。
   */
  fit?: 'cover' | 'contain'
  /**
   * 整图版式：
   * - `auto`（默认）：整张图铺满/居中，靠 `fit` 决定是否裁切；
   * - `band`：宽幅图按原始比例贴顶铺满宽度，下半用深蓝文案带承接。
   *   适合 2.6:1 这类远宽于 banner 位的投放图 —— 既不裁掉图内标题，也不留空档。
   */
  layout?: 'auto' | 'band'
  /** 视频位：填了就用视频卡渲染，忽略 image 与文字版 */
  video?: VideoSource[]
}

const LIST: HomeBanner[] = [
  {
    id: 'bn-boss',
    tag: '合作推广',
    title: '冬季招聘专场 · 岗位直招',
    desc: '点开图片进入活动页，看岗位与投递方式。',
    cta: '去活动页',
    href: 'https://www.zhipin.com/kj/pc/?activityId=b50475eec7d71bc01XR50w~~&ka=banner-promotion-activity--banner-click--1-r2c2',
    external: true,
    theme: 'brand',
    image: asset('/banner/banner-1.jpg'),
    // 2.66:1 的宽幅雪景：直接裁切会把「冬日纳贤」标题切掉 → 图贴顶 + 文案带
    layout: 'band',
  },
  {
    id: 'bn-zhaopin',
    tag: '合作推广',
    title: '智联招聘 · 2026 中国年度最佳雇主',
    desc: '和 AI 一起进化。点开图片进入招聘会页面。',
    cta: '去招聘会',
    href: 'https://zlzpsxh.zhaopin.com/jobfair/company/18888?host=xmrc2026.zhaopin.com',
    external: true,
    theme: 'sky',
    image: asset('/banner/banner-2.jpg'),
    fit: 'contain',
  },
  {
    id: 'bn-brand',
    tag: '品牌片',
    title: '两条交易路径，一套托管机制',
    desc: '两分钟看懂：钱怎么冻在平台，怎么按里程碑放款。',
    cta: '去关于我们',
    href: '/about',
    theme: 'ink',
    video: BRAND.aboutVideo,
  },
]

/** 视频源为空时自动跳过该条，避免出现「黑卡」 */
export const HOMEBANNERS = LIST.filter((b) => !b.video || b.video.length > 0)
