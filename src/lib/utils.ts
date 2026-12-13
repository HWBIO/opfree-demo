import { twMerge } from 'tailwind-merge'
import type { Currency } from './types'

/** 合并 class 并消解 Tailwind 冲突（后写的覆盖先写的） */
export function cn(...parts: Array<string | false | null | undefined>) {
  return twMerge(parts.filter(Boolean).join(' '))
}

export const RATES: Record<Currency, number> = { USD: 1, CNY: 7.24 }

export const SYMBOLS: Record<Currency, string> = { USD: '$', CNY: '¥' }

/** 金额格式化：内部统一以 USD 存储，展示层按汇率换算 */
export function moneyBody(usd: number, currency: Currency = 'USD', withCents = false) {
  const value = usd * RATES[currency]
  const digits = withCents ? 2 : value >= 100 || Number.isInteger(value) ? 0 : 2
  return value.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}

/** 金额格式化：货币符号 + 数字（需要分开展示时用 moneyBody） */
export function money(usd: number, currency: Currency = 'USD', withCents = false) {
  return `${SYMBOLS[currency]}${moneyBody(usd, currency, withCents)}`
}

export function compact(usd: number, currency: Currency = 'USD') {
  const value = usd * RATES[currency]
  if (value >= 1_000_000) return `${SYMBOLS[currency]}${(value / 1_000_000).toFixed(1)}M`
  if (value >= 1_000) return `${SYMBOLS[currency]}${(value / 1_000).toFixed(1)}K`
  return money(usd, currency)
}

export function num(value: number) {
  return value.toLocaleString('en-US')
}

/**
 * 工作大厅里同时有「外包任务单」和「招聘职位」两种条目，
 * 详情路由不同：职位走 /jobs/:id，任务单走 /tasks/:id。
 */
export function workHref(item: { id: string; kind?: 'task' | 'job' }) {
  return item.kind === 'job' ? `/jobs/${item.id}` : `/tasks/${item.id}`
}

/** 用工性质中文label（缺省按兼职） */
export function workTypeLabel(item: { employmentType?: 'full' | 'part' }) {
  return item.employmentType === 'full' ? '全职' : '兼职'
}

const MONTHS = [
  '1月', '2月', '3月', '4月', '5月', '6月',
  '7月', '8月', '9月', '10月', '11月', '12月',
]

export function fmtDate(iso: string) {
  const d = new Date(iso)
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(
    d.getDate(),
  ).padStart(2, '0')}`
}

export function fmtDateCn(iso: string) {
  const d = new Date(iso)
  return `${d.getMonth() + 1}月${d.getDate()}日`
}

export function monthLabel(month: string) {
  const idx = Number(month.split('-')[1]) - 1
  return MONTHS[idx] ?? month
}

export function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const min = Math.floor(diff / 60000)
  if (min < 1) return '刚刚'
  if (min < 60) return `${min} 分钟前`
  const hour = Math.floor(min / 60)
  if (hour < 24) return `${hour} 小时前`
  const day = Math.floor(hour / 24)
  if (day < 30) return `${day} 天前`
  const month = Math.floor(day / 30)
  if (month < 12) return `${month} 个月前`
  return `${Math.floor(month / 12)} 年前`
}

export function initials(name: string) {
  const trimmed = name.trim()
  if (/^[\u4e00-\u9fa5]/.test(trimmed)) return trimmed.slice(0, 1)
  const bits = trimmed.split(/\s+/)
  if (bits.length > 1) return (bits[0][0] + bits[1][0]).toUpperCase()
  return trimmed.slice(0, 2).toUpperCase()
}

export function daysFromNow(days: number) {
  return new Date(Date.now() + days * 86400000).toISOString()
}

/* ── 活动时间：直接解析字面量，避免容器时区与 +08:00 偏移打架 ── */
const WEEK_LABEL = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

function eventParts(iso: string) {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/)
  if (!m) {
    const d = new Date(iso)
    return {
      y: d.getFullYear(),
      mo: d.getMonth() + 1,
      d: d.getDate(),
      h: d.getHours(),
      mi: d.getMinutes(),
      week: WEEK_LABEL[d.getDay()],
    }
  }
  const [, y, mo, d, h, mi] = m
  const week = WEEK_LABEL[new Date(`${y}/${mo}/${d} 00:00:00`).getDay()]
  return { y: +y, mo: +mo, d: +d, h: +h, mi: +mi, week }
}

const pad = (n: number) => String(n).padStart(2, '0')

/** 12月20日（周日）13:30 */
export function fmtEventStart(iso: string) {
  const p = eventParts(iso)
  return `${p.mo}月${p.d}日（${p.week}）${pad(p.h)}:${pad(p.mi)}`
}

/** 13:30 – 17:30（同一天只留结束时间） */
export function fmtEventRange(startIso: string, endIso: string) {
  const a = eventParts(startIso)
  const b = eventParts(endIso)
  const tail = `${pad(b.h)}:${pad(b.mi)}`
  if (a.y === b.y && a.mo === b.mo && a.d === b.d) return `${pad(a.h)}:${pad(a.mi)} – ${tail}`
  return `${a.mo}/${a.d} ${pad(a.h)}:${pad(a.mi)} – ${b.mo}/${b.d} ${tail}`
}

/** 2026-12-19 23:59 */
export function fmtEventDeadline(iso: string) {
  const p = eventParts(iso)
  return `${p.y}-${pad(p.mo)}-${pad(p.d)} ${pad(p.h)}:${pad(p.mi)}`
}

/** 12/20 */
export function fmtEventDay(iso: string) {
  const p = eventParts(iso)
  return `${p.mo}/${p.d}`
}

export function startOfDayISO() {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d.toISOString()
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

export function uid(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`
}
