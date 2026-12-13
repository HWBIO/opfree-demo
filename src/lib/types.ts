export type Currency = 'USD' | 'CNY'

/** 站点语言：zh = 简体中文（CHN），en = English（ENG）。
    本期只做状态联动，页面文案暂不翻译。 */
export type Lang = 'zh' | 'en'

export type Role = 'buyer' | 'seller' | 'admin'

export type SellerLevel = '新锐' | '认证' | '金牌' | '钻石'

export interface Category {
  id: string
  name: string
  en: string
  icon: string
  desc: string
  skills: string[]
}

export interface Seller {
  id: string
  name: string
  username: string
  title: string
  country: string
  city: string
  rating: number
  reviews: number
  completed: number
  onTimeRate: number
  responseHours: number
  memberSince: string
  bio: string
  skills: string[]
  languages: string[]
  level: SellerLevel
  verified: boolean
  earned: number
  successRate: number
  repeatRate: number
}

export interface ServicePackage {
  id: 'basic' | 'standard' | 'premium'
  name: string
  price: number
  days: number
  revisions: number
  features: string[]
}

export interface Service {
  id: string
  title: string
  categoryId: string
  sellerId: string
  price: number
  deliveryDays: number
  rating: number
  reviews: number
  orders: number
  tags: string[]
  summary: string
  description: string
  deliverables: string[]
  faqs: { q: string; a: string }[]
  packages: ServicePackage[]
  coverTone: CoverTone
  featured: boolean
  status: 'active' | 'pending' | 'paused'
}

export type CoverTone = 'blue' | 'ink' | 'sky' | 'slate' | 'indigo' | 'steel'

export interface Client {
  name: string
  country: string
  rating: number
  reviews: number
  verified: boolean
  spend: number
  since: string
}

/** 用工性质：全职 / 兼职。外包任务单默认兼职 */
export type EmploymentType = 'full' | 'part'

/** 职位 JD 分块：职责 / 资历 / 待遇 / 申请方式 / 纯正文 */
export interface JobSection {
  key: 'duty' | 'qual' | 'pay' | 'apply' | 'body'
  title: string
  body: string
}

export interface Task {
  id: string
  title: string
  categoryId: string
  budgetType: 'fixed' | 'hourly'
  budgetMin: number
  budgetMax: number
  duration: string
  proposals: number
  postedAt: string
  skills: string[]
  summary: string
  description: string
  client: Client
  visibility: 'public' | 'invite'
  status: 'open' | 'closed'
  urgent: boolean
  /**
   * 大厅条目类型：task = 平台外包任务单（默认），job = 外部招聘职位。
   * 两者共用「工作大厅」的筛选、搜索与列表，详情页分开渲染。
   */
  kind?: 'task' | 'job'
  /** 用工性质，缺省按兼职处理 */
  employmentType?: EmploymentType
  /** 以下为职位（kind=job）专有字段，任务单不填 */
  city?: string
  salaryText?: string
  employerName?: string
  email?: string
  phone?: string
  /** 投递截止日，ISO 日期字符串 */
  deadline?: string
  jd?: JobSection[]
  sourceUrl?: string
}

export type OrderStatus =
  | 'pending'
  | 'active'
  | 'delivered'
  | 'completed'
  | 'disputed'
  | 'cancelled'

export interface Milestone {
  id: string
  name: string
  amount: number
  status: 'paid' | 'review' | 'pending'
}

export interface Order {
  id: string
  code: string
  type: 'service' | 'task'
  title: string
  serviceId?: string
  taskId?: string
  sellerId: string
  buyerName: string
  amount: number
  fee: number
  status: OrderStatus
  createdAt: string
  dueAt: string
  progress: number
  milestones: Milestone[]
  reviewDone: boolean
}

export interface ChatMessage {
  id: string
  from: 'me' | 'them'
  text: string
  at: string
  attachment?: string
}

export interface Conversation {
  id: string
  peerId: string
  peerName: string
  peerTitle: string
  orderCode?: string
  unread: number
  messages: ChatMessage[]
}

export interface Review {
  id: string
  serviceTitle: string
  author: string
  authorCountry: string
  rating: number
  date: string
  body: string
  sellerReply?: string
}

export interface AdminUser {
  id: string
  name: string
  username: string
  role: '买家' | '卖家' | '双角色'
  country: string
  joinedAt: string
  kyc: '待审核' | '已认证' | '驳回'
  status: '正常' | '限制' | '封禁'
  risk: 'low' | 'medium' | 'high'
  /** 会员认证提交的档案类型（由前台 KYC 提交生成的行才有） */
  kycKind?: 'personal' | 'company'
  /** 会员认证提交的字段快照，供后台「查看资料」 */
  kycData?: Record<string, string>
  /** 驳回原因 */
  kycNote?: string
}

/* ── 活动（参加活动）：字段与列表卡一一对应，详情页只复用这些字段 + 更多正文 ── */
export type EventStatus = 'open' | 'full' | 'ended'

export type EventCoverTone = 'ink' | 'blue' | 'sky' | 'flame' | 'ember' | 'slate'

export interface EventAgendaItem {  time: string
  title: string
  speaker?: string
}

export interface EventGuest {
  name: string
  role: string
  org: string
}

export interface EventItem {
  id: string
  /** 卡面上的类型标签，如「实训营」「路演」 */
  type: string
  /** 封面上的英文小标，如 BOOTCAMP / DEMO DAY */
  typeEn: string
  title: string
  summary: string
  /** 封面配色（列表卡与详情页大图共用同一套构图） */
  coverTone: EventCoverTone
  /** 可选：真实活动图路径，填了就覆盖品牌色封面 */
  cover?: string
  startAt: string
  endAt: string
  signupEndAt: string
  /** 城市 + 区，如「上海市 徐汇区」 */
  city: string
  venue: string
  organizer: string
  /** 票价，CNY；0 表示免费 */
  price: number
  capacity: number
  registered: number
  status: EventStatus
  /* ── 以下仅详情页使用，均为列表卡已有字段的展开 ── */
  highlights: string[]
  sections: { heading: string; body: string }[]
  agenda: EventAgendaItem[]
  guests: EventGuest[]
  notices: string[]
  faqs: { q: string; a: string }[]
  host: { name: string; intro: string; events: number; followers: number }
}

export interface RevenuePoint {
  month: string
  gmv: number
  revenue: number
  orders: number
}

export interface PayoutRow {
  id: string
  seller: string
  amount: number
  method: string
  requestedAt: string
  status: '待处理' | '已打款' | '已拒绝'
}

/* ══════════ OPC 资讯 ══════════ */

/** 内容类型：政策原文/解读、创业者访谈转载、行业观察 */
export type NewsKind = 'policy' | 'interview' | 'industry'

/** 区域分组（城市列表见 lib/news.ts 的 REGIONS，可按需增删城市） */
export type RegionId = 'gba' | 'yrd' | 'bth' | 'midwest'

export interface NewsItem {
  id: string
  kind: NewsKind
  region: RegionId
  /** 具体城市，必须出现在 REGIONS 对应城市列表里 */
  city: string
  title: string
  summary: string
  /** 发布机构 / 转载来源媒体 */
  source: string
  /** YYYY-MM-DD */
  publishedAt: string
  /** 原文地址（转载必须可回溯） */
  link: string
  tags: string[]
  /** 三到四条要点，详情页顶部卡片 */
  takeaways: string[]
  body: string[]
  /** 列表页头条位 */
  featured?: boolean
}
