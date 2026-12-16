import { categories } from './mock'
import type { Seller, Service, Task } from './types'

/* ─────────────────────────────────────────────────────────────
 * Wade —— 本地意图解析引擎
 *
 * 设计说明：
 * 当前站点是纯前端（Mock + localStorage），没有后端，密钥不能进浏览器，
 * 所以这里用「词表 + 槽位抽取」的规则引擎模拟 LLM 的意图理解，
 * 而不是调用真实模型。
 *
 * 要换成真实 LLM 时，只需要把 parse() 换成一次 API 调用：
 * 让模型返回同样结构的 WadeIntent（JSON），其余检索、排序、
 * 回复文案、UI 全部不用改。
 * ───────────────────────────────────────────────────────────── */

export type WadeKind = 'service' | 'task' | 'talent'

export interface WadeIntent {
  /** 想找什么：买服务 / 找任务 / 找人才 */
  kinds: WadeKind[]
  /** 命中的分类 id */
  categoryIds: string[]
  /** 命中的技能词 */
  skills: string[]
  /** 剩余关键词（用于标题、摘要、标签的模糊匹配） */
  keywords: string[]
  /** 预算下限 / 上限 */
  priceMin?: number
  priceMax?: number
  /** 期望工期上限（天） */
  maxDays?: number
  /** 是否表达了「急」 */
  urgent: boolean
  /** 是否表达了「远程 / 线上」 */
  remote: boolean
}

export interface WadeAnswer {
  intent: WadeIntent
  /** 理解结果的展示用标签 */
  chips: string[]
  /** Wade 的回复正文 */
  reply: string
  /** 命中的结果 */
  services: Service[]
  tasks: Task[]
  talents: Seller[]
  /** 追问建议（点击后可直接再问一次） */
  suggestions: string[]
  /** 是否因为放宽条件才有结果 */
  relaxed: boolean
}

const CN_NUM: Record<string, number> = {
  一: 1, 两: 2, 二: 2, 三: 3, 四: 4, 五: 5,
  六: 6, 七: 7, 八: 8, 九: 9, 十: 10, 半: 0.5,
}

const STOP_WORDS = [
  '我要', '我想', '帮我', '给我', '需要', '想要', '找个', '找一下', '找', '一个', '一位', '一支',
  '做一', '做个', '做', '可以', '能不能', '有没有', '推荐', '一下', '大概', '左右', '预算',
  '价格', '费用', '花费', '请问', '请', '和', '跟', '的', '了', '吧', '呢', '吗', '啊',
  '并且', '而且', '然后', '还有', '就是', '要', '有', '在', '我', '你',
]

const KIND_TASK_WORDS = ['接单', '找活', '找任务', '接外包', '投标', '竞标', '赚钱', '想赚', '兼职', '接活']
const KIND_TALENT_WORDS = ['招聘', '招人', '招一个', '找个人', '找人才', '雇', '聘请', '请一位', '入职', '简历']
const URGENT_WORDS = ['急', '尽快', '马上', '这两天', '越快越好', '加急']
const REMOTE_WORDS = ['远程', '线上', '异地', '不限地点']

/**
 * 分类口语别名：用户很少说「开发与工程」，更常说「前端」「小程序」。
 * 这份表是纯前端时代替模型「语义泛化」的关键，新增分类时记得同步。
 */
const CATEGORY_ALIASES: Record<string, string[]> = {
  design: ['设计', '品牌', 'vi', 'logo', '视觉', '平面', 'ui', '界面', '插画', '包装', '海报', '主视觉'],
  dev: ['开发', '前端', '后端', 'react', 'vue', '小程序', '网站', '网页', 'api', 'python', 'node', '代码', '程序', '系统'],
  ai: ['ai', '人工智能', '智能体', 'llm', '大模型', 'rag', '自动化', '工作流', '提示词', 'prompt', '数据清洗', '爬虫'],
  copy: ['文案', '写作', '翻译', 'seo', '长文', '本地化', '英文', '中英', '润色', '撰稿'],
  video: ['视频', '剪辑', '动画', 'ae', '三维', '渲染', '配音', '短片', '影视', '字幕'],
  growth: ['营销', '增长', '投放', '广告', '小红书', '转化', '运营', '流量', '推广', '私域'],
  biz: ['商业', '咨询', '计划书', '财务', '建模', '调研', '法务', '合规', 'bp', '融资', '股权'],
}

function num(raw: string): number {
  const cn = CN_NUM[raw]
  return cn !== undefined ? cn : Number(raw.replace(/,/g, ''))
}

/** 抽取工期限制（天） */
function parseDays(text: string): { maxDays?: number; rest: string } {
  let maxDays: number | undefined
  let rest = text

  const unitDay = /(\d+|[一二两三四五六七八九十半])\s*(天|日)/g
  const unitWeek = /(\d+|[一二两三四五六七八九十半])\s*(周|星期|礼拜)/g
  const unitMonth = /(\d+|[一二两三四五六七八九十半])\s*个?月/g

  rest = rest.replace(unitDay, (_m, n: string) => {
    const v = num(n)
    if (Number.isFinite(v)) maxDays = Math.min(maxDays ?? Infinity, v)
    return ' '
  })
  rest = rest.replace(unitWeek, (_m, n: string) => {
    const v = num(n)
    if (Number.isFinite(v)) maxDays = Math.min(maxDays ?? Infinity, Math.round(v * 7))
    return ' '
  })
  rest = rest.replace(unitMonth, (_m, n: string) => {
    const v = num(n)
    if (Number.isFinite(v)) maxDays = Math.min(maxDays ?? Infinity, Math.round(v * 30))
    return ' '
  })

  return { maxDays, rest }
}

/** 抽取预算区间。多轮对话里同一句会带上历史，取「最后一个」金额 = 用户最新说的 */
function parseBudget(text: string): { priceMin?: number; priceMax?: number } {
  const re = /(\d[\d,]*(?:\.\d+)?)\s*(万|w|千|k|元|块)?/gi
  const hits: number[] = []

  for (const m of text.matchAll(re)) {
    const v = Number(m[1].replace(/,/g, ''))
    if (!Number.isFinite(v)) continue
    const u = (m[2] ?? '').toLowerCase()
    if (u === '万' || u === 'w') hits.push(v * 10000)
    else if (u === '千' || u === 'k') hits.push(v * 1000)
    else if (m[2]) hits.push(v)
    else if (v >= 100) hits.push(v)
  }

  if (hits.length === 0) return {}
  const value = hits[hits.length - 1]
  if (!Number.isFinite(value)) return {}

  if (/以上|至少|不低于|起步|起\b/.test(text)) return { priceMin: value }
  if (/左右|大概|约|差不多/.test(text)) {
    return { priceMin: Math.round(value * 0.75), priceMax: Math.round(value * 1.25) }
  }
  return { priceMax: value }
}

/** 抽出关键词：去掉停用词与已识别的槽位 */
function extractKeywords(text: string): string[] {
  let s = text.toLowerCase()
  for (const w of STOP_WORDS) s = s.split(w).join(' ')

  const tokens = s
    .split(/[\s,，。、；;：:!！?？\-—/|·()（）【】\[\]"'“”‘’]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2)

  return [...new Set(tokens)].slice(0, 6)
}

/** 匹配分类与技能 */
function matchTaxonomy(text: string): { categoryIds: string[]; skills: string[] } {
  const lower = text.toLowerCase()
  const scored: { id: string; score: number }[] = []
  const skills: string[] = []

  for (const c of categories) {
    let score = 0
    // 分类名：整词命中 +3
    if (lower.includes(c.name.toLowerCase())) score += 3
    // 口语别名
    for (const alias of CATEGORY_ALIASES[c.id] ?? []) {
      if (lower.includes(alias)) score += 2
    }
    // 技能词
    for (const sk of c.skills) {
      if (lower.includes(sk.toLowerCase())) {
        score += 2
        if (!skills.includes(sk)) skills.push(sk)
      }
    }
    if (score > 0) scored.push({ id: c.id, score })
  }

  scored.sort((a, b) => b.score - a.score)
  return { categoryIds: scored.slice(0, 2).map((s) => s.id), skills }
}

/** 解析一句话为结构化意图 */
export function parseIntent(query: string): WadeIntent {
  const q = query.trim()
  const lower = q.toLowerCase()

  const { maxDays, rest: afterDays } = parseDays(q)
  const { priceMin, priceMax } = parseBudget(afterDays)

  const { categoryIds, skills } = matchTaxonomy(q)

  const kinds: WadeKind[] = []
  if (KIND_TASK_WORDS.some((w) => lower.includes(w))) kinds.push('task')
  if (KIND_TALENT_WORDS.some((w) => lower.includes(w))) kinds.push('talent')
  if (kinds.length === 0) kinds.push('service')

  return {
    kinds,
    categoryIds,
    skills,
    keywords: extractKeywords(afterDays),
    priceMin,
    priceMax,
    maxDays,
    urgent: URGENT_WORDS.some((w) => lower.includes(w)),
    remote: REMOTE_WORDS.some((w) => lower.includes(w)),
  }
}

function textOfService(s: Service): string {
  return `${s.title} ${s.summary} ${s.tags.join(' ')}`.toLowerCase()
}

function scoreService(s: Service, it: WadeIntent): number {
  let score = 0
  const body = textOfService(s)
  if (it.categoryIds.includes(s.categoryId)) score += 6
  for (const sk of it.skills) if (body.includes(sk.toLowerCase())) score += 3
  for (const kw of it.keywords) if (body.includes(kw)) score += 2
  score += Math.min(s.rating, 5) * 0.6
  // 工期是软约束：超出越多，往后排（预算才是硬门槛）
  if (it.maxDays !== undefined) {
    const over = Math.max(0, s.deliveryDays - it.maxDays)
    score -= over * 0.5
  }
  return score
}

function scoreTask(t: Task, it: WadeIntent): number {
  let score = 0
  const body = `${t.title} ${t.summary} ${t.skills.join(' ')}`.toLowerCase()
  if (it.categoryIds.includes(t.categoryId)) score += 6
  for (const sk of it.skills) if (body.includes(sk.toLowerCase())) score += 3
  for (const kw of it.keywords) if (body.includes(kw)) score += 2
  if (it.urgent && t.urgent) score += 2
  return score
}

function scoreTalent(s: Seller, it: WadeIntent): number {
  let score = 0
  const body = `${s.title} ${s.bio} ${s.skills.join(' ')}`.toLowerCase()
  for (const sk of it.skills) if (body.includes(sk.toLowerCase())) score += 3
  for (const kw of it.keywords) if (body.includes(kw)) score += 2
  score += Math.min(s.rating, 5) * 0.5
  return score
}

function inBudget(price: number, it: WadeIntent): boolean {
  if (it.priceMin !== undefined && price < it.priceMin) return false
  if (it.priceMax !== undefined && price > it.priceMax) return false
  return true
}

export interface WadeData {
  services: Service[]
  tasks: Task[]
  sellers: Seller[]
}

/** 执行一次问答 */
export function askWade(query: string, data: WadeData): WadeAnswer {
  const intent = parseIntent(query)

  const activeServices = data.services.filter((s) => s.status === 'active')

  /** 放宽后的条件：预算 +40%、工期 +50% */
  const looseIntent: WadeIntent = {
    ...intent,
    priceMax: intent.priceMax ? Math.round(intent.priceMax * 1.4) : undefined,
    maxDays: intent.maxDays ? Math.round(intent.maxDays * 1.5) : undefined,
  }

  const strictOf = (s: Service) => inBudget(s.price, intent)
  const looseOf = (s: Service) => inBudget(s.price, looseIntent)
  const inCat = (id: string) => intent.categoryIds.length === 0 || intent.categoryIds.includes(id)

  let services: Service[] = []
  let taskList: Task[] = []
  let talents: Seller[] = []
  let relaxed = false
  let catMissed = false

  const wantService = intent.kinds.includes('service')
  const wantTask = intent.kinds.includes('task')
  const wantTalent = intent.kinds.includes('talent')

  if (wantService) {
    // 优先级：分类内且严格 → 分类内放宽 → 全类严格 → 全类放宽
    const tiers: { list: Service[]; relax: boolean; crossCat: boolean }[] = [
      { list: activeServices.filter((s) => inCat(s.categoryId) && strictOf(s)), relax: false, crossCat: false },
      { list: activeServices.filter((s) => inCat(s.categoryId) && looseOf(s)), relax: true, crossCat: false },
      { list: activeServices.filter(strictOf), relax: false, crossCat: true },
      { list: activeServices.filter(looseOf), relax: true, crossCat: true },
    ]
    const picked = tiers.find((t) => t.list.length > 0)
    services = picked?.list ?? []
    relaxed = Boolean(picked?.relax)
    catMissed = Boolean(picked?.crossCat && intent.categoryIds.length > 0)
  }

  if (wantTask) {
    const open = data.tasks.filter((t) => t.status === 'open' && t.visibility === 'public')
    const budgetHit = (t: Task) => {
      // 面议 / 薪资未公开（budgetMax 为 0）的职位不参与预算过滤
      if (t.budgetMax === 0) return true
      const hitMin = intent.priceMax === undefined || t.budgetMin <= intent.priceMax * 1.1
      const hitMax = intent.priceMin === undefined || t.budgetMax >= intent.priceMin * 0.9
      return hitMin && hitMax
    }
    const tiers: { list: Task[]; crossCat: boolean }[] = [
      { list: open.filter((t) => inCat(t.categoryId) && budgetHit(t)), crossCat: false },
      { list: open.filter((t) => inCat(t.categoryId)), crossCat: false },
      { list: open.filter(budgetHit), crossCat: true },
      { list: open, crossCat: true },
    ]
    const picked = tiers.find((t) => t.list.length > 0)
    taskList = picked?.list ?? []
    if (picked?.crossCat && intent.categoryIds.length > 0) catMissed = true
  }

  if (wantTalent) {
    talents = [...data.sellers]
    if (intent.skills.length) {
      talents = talents.filter((s) =>
        intent.skills.some((sk) =>
          `${s.title} ${s.bio} ${s.skills.join(' ')}`.toLowerCase().includes(sk.toLowerCase()),
        ),
      )
    }
  }

  services = services
    .map((s) => ({ s, score: scoreService(s, intent) }))
    .sort((a, b) => b.score - a.score)
    .map((x) => x.s)
    .slice(0, 6)

  taskList = taskList
    .map((t) => ({ t, score: scoreTask(t, intent) }))
    .sort((a, b) => b.score - a.score)
    .map((x) => x.t)
    .slice(0, 6)

  talents = talents
    .map((s) => ({ s, score: scoreTalent(s, intent) }))
    .sort((a, b) => b.score - a.score)
    .map((x) => x.s)
    .slice(0, 4)

  /* ── 生成「理解」标签 ── */
  const chips: string[] = []
  const kindLabel = wantTask ? '找任务' : wantTalent ? '找人才' : '找服务'
  chips.push(kindLabel)

  const mainCatId = intent.categoryIds[0]
  const mainCat = mainCatId ? categories.find((x) => x.id === mainCatId) : undefined
  if (mainCat) chips.push(mainCat.name)
  for (const sk of intent.skills.slice(0, 2)) chips.push(sk)
  if (intent.priceMax !== undefined) chips.push(`预算 ≤ ${intent.priceMax}`)
  if (intent.priceMin !== undefined) chips.push(`预算 ≥ ${intent.priceMin}`)
  if (intent.maxDays !== undefined) chips.push(`${intent.maxDays} 天内`)
  if (intent.urgent) chips.push('要得急')
  if (intent.remote) chips.push('远程')

  /* ── 生成回复 ── */
  const parts: string[] = []
  const catName = intent.categoryIds
    .map((id) => categories.find((c) => c.id === id)?.name)
    .filter(Boolean)
    .join(' / ')

  if (catName) parts.push(`方向是「${catName}」`)
  if (intent.skills.length) parts.push(`涉及 ${intent.skills.slice(0, 2).join('、')}`)
  if (intent.priceMax !== undefined) parts.push(`预算控制在 ${intent.priceMax} 以内`)
  if (intent.priceMin !== undefined && intent.priceMax === undefined) parts.push(`预算不低于 ${intent.priceMin}`)
  if (intent.maxDays !== undefined) parts.push(`${intent.maxDays} 天内交付`)

  const total = services.length + taskList.length + talents.length
  let reply = ''
  if (parts.length === 0) {
    if (wantTask) {
      reply = `你想接单 —— 这是当前开放的 ${taskList.length} 个外包任务，挑一个投方案就行。`
    } else if (wantTalent) {
      reply = `你要招人 —— 下面是平台上能接活的 ${talents.length} 位认证会员，点开能看作品与评价。`
    } else {
      reply = '我还没太确定你的方向。你可以直接说「做个品牌 VI，预算 1 万内，两周要」，或者从下面挑一个开始。'
    }
  } else {
    reply = `听明白了：${parts.join('，')}。`
    if (total === 0) {
      reply += '按这个条件暂时没筛到合适的，要不要放宽预算或工期试试？'
    } else if (catMissed) {
      reply += `「${catName}」这个方向下暂时没有完全匹配的，我先给你看了其他方向里最接近的 ${total} 个。`
    } else if (relaxed) {
      reply += `严格按条件没有完全匹配的，我放宽了一点预算或工期，筛出 ${total} 个，你看看合不合适。`
    } else {
      reply += `我从 ${activeServices.length} 个在售服务里挑了 ${total} 个最接近的。`
    }

    const md = intent.maxDays
    if (md !== undefined && services.length > 0) {
      const inTime = services.filter((s) => s.deliveryDays <= md).length
      if (inTime < services.length) {
        reply += `其中 ${inTime} 个能在 ${md} 天内交付，其余工期略长。`
      }
    }
  }

  /* ── 追问建议 ── */
  const suggestions: string[] = []
  if (intent.priceMax === undefined && wantService) suggestions.push('预算控制在 5000 以内')
  if (intent.maxDays === undefined && wantService) suggestions.push('两周内能交付')
  if (!wantTask) suggestions.push('我想接单赚钱')
  if (!wantTalent) suggestions.push('帮我招一个设计师')
  if (services.length > 0) suggestions.push('只看评价 4.8 以上的')

  return {
    intent,
    chips,
    reply,
    services,
    tasks: taskList,
    talents,
    suggestions: suggestions.slice(0, 3),
    relaxed,
  }
}
