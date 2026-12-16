import { Link, useParams } from 'react-router-dom'
import {
  BadgeCheck,
  CalendarDays,
  Check,
  Clock3,
  Globe2,
  MapPin,
  MessageSquare,
  Star,
  TrendingUp,
} from 'lucide-react'
import { useStore } from '../lib/store'
import { reviews as seedReviews, sellers } from '../lib/mock'
import { money, num } from '../lib/utils'
import { Button, ButtonLink } from '../components/ui/Button'
import { Badge, Card, Progress, Stars, Stat, Tag } from '../components/ui/primitives'
import { Portrait, ServiceCover, categoryName } from '../components/shared/visuals'
import { ServiceCard } from '../components/shared/cards'

const portfolio = [
  { title: 'NORDVIK 户外装备品牌重塑', cat: 'design', tone: 'ink' as const, year: '2025' },
  { title: 'Roam Coffee 电商视觉体系', cat: 'design', tone: 'blue' as const, year: '2025' },
  { title: 'Arcline SaaS 品牌升级', cat: 'growth', tone: 'slate' as const, year: '2024' },
  { title: 'Nestwell 家居包装线', cat: 'design', tone: 'sky' as const, year: '2024' },
  { title: 'Lexilo 视觉识别', cat: 'copy', tone: 'indigo' as const, year: '2024' },
  { title: 'Fieldnote 品牌指南', cat: 'biz', tone: 'steel' as const, year: '2023' },
]

export function FreelancerProfile() {
  const { username } = useParams()
  const { services, currency, sellerOf } = useStore()
  const seller = sellers.find((s) => s.username === username) ?? sellerOf('s1')

  if (!seller) {
    return (
      <div className="wrap py-24 text-center">
        <p className="text-[15px] font-bold text-ink-900">认证会员不存在</p>
        <Link to="/talents" className="mt-4 inline-block text-[13px] font-semibold text-brand-600">
          返回专家会员
        </Link>
      </div>
    )
  }

  const own = services.filter((s) => s.sellerId === seller.id && s.status === 'active')
  const catSet = Array.from(new Set(own.map((s) => s.categoryId)))

  return (
    <div className="bg-canvas/30">
      {/* 头部 */}
      <div className="border-b border-line bg-white">
        <div className="wrap py-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex gap-5">
              <Portrait name={seller.name} size={84} />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-[26px] font-black tracking-[-0.03em] text-ink-900">{seller.name}</h1>
                  {seller.verified && <BadgeCheck size={18} className="text-brand-600" />}
                  <Badge tone="ink">{seller.level}</Badge>
                </div>
                <p className="mt-1.5 text-[14px] font-medium text-ink-600">{seller.title}</p>
                <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-ink-400">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin size={12} /> {seller.country} · {seller.city}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock3 size={12} /> {seller.responseHours} 小时内回复
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays size={12} /> 入驻于 {seller.memberSince}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Globe2 size={12} /> {seller.languages.join(' / ')}
                  </span>
                </p>
                <div className="mt-4 flex items-center gap-2">
                  <span className="flex items-center gap-1.5 text-[12.5px]">
                    <Stars value={seller.rating} />
                    <b className="text-ink-900">{seller.rating.toFixed(1)}</b>
                    <span className="text-ink-300">（{num(seller.reviews)} 条评价）</span>
                  </span>
                </div>
              </div>
            </div>
            <div className="flex shrink-0 gap-2">
              <ButtonLink to="/dashboard/messages" variant="secondary" size="md">
                <MessageSquare size={15} /> 发消息
              </ButtonLink>
              <Button size="md" onClick={() => document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' })}>
                查看服务
              </Button>
            </div>
          </div>

          <p className="mt-6 max-w-3xl text-[13.5px] leading-[1.9] text-ink-500">{seller.bio}</p>

          <div className="mt-6 flex flex-wrap gap-1.5">
            {seller.skills.map((s) => (
              <Tag key={s}>{s}</Tag>
            ))}
          </div>
        </div>
      </div>

      <div className="wrap grid gap-7 py-8 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-6">
          {/* 数据 */}
          <div className="grid gap-3 sm:grid-cols-4">
            <Stat label="完成订单" value={num(seller.completed)} hint="近 24 个月" />
            <Stat label="准时交付率" value={`${seller.onTimeRate}%`} hint="按承诺日期计算" tone="brand" />
            <Stat label="复购率" value={`${seller.repeatRate}%`} hint="同一买家二次下单" />
            <Stat label="累计成交" value={money(seller.earned, currency)} hint="平台内历史总额" />
          </div>

          {/* 服务 */}
          <div id="services">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[18px] font-extrabold tracking-tight text-ink-900">
                在售服务 <span className="ml-1 text-[13px] font-semibold text-ink-300">{own.length}</span>
              </h2>
              <span className="text-[11.5px] text-ink-300">
                {catSet.map((c) => categoryName(c)).join(' · ')}
              </span>
            </div>
            {own.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {own.map((s) => (
                  <ServiceCard key={s.id} service={s} seller={seller} />
                ))}
              </div>
            ) : (
              <Card className="p-6 text-center text-[12.5px] text-ink-400">暂未上架服务</Card>
            )}
          </div>

          {/* 作品集 */}
          <div>
            <h2 className="mb-4 text-[18px] font-extrabold tracking-tight text-ink-900">作品集</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {portfolio.map((p) => (
                <div key={p.title} className="group cursor-pointer">
                  <ServiceCover
                    categoryId={p.cat}
                    tone={p.tone}
                    ratio="aspect-[4/3]"
                    className="transition-transform duration-300 group-hover:scale-[1.015]"
                    compact
                  />
                  <p className="mt-2 text-[12.5px] font-bold leading-snug text-ink-900 group-hover:text-brand-700">
                    {p.title}
                  </p>
                  <p className="text-[11px] text-ink-300">{p.year}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 评价 */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[18px] font-extrabold tracking-tight text-ink-900">买家评价</h2>
              <span className="flex items-center gap-2 text-[12px] text-ink-400">
                <Stars value={seller.rating} /> {num(seller.reviews)} 条
              </span>
            </div>
            <Card className="mb-4 p-4">
              <div className="flex flex-wrap gap-x-8 gap-y-3">
                {[
                  ['交付质量', 5.0],
                  ['沟通顺畅', 4.9],
                  ['按时交付', 4.9],
                  ['性价比', 4.6],
                ].map(([l, v]) => (
                  <div key={String(l)} className="min-w-[130px] flex-1">
                    <div className="flex justify-between text-[11.5px]">
                      <span className="text-ink-400">{l}</span>
                      <span className="font-bold text-ink-900">{Number(v).toFixed(1)}</span>
                    </div>
                    <Progress value={(Number(v) / 5) * 100} className="mt-1" />
                  </div>
                ))}
              </div>
            </Card>
            <div className="space-y-3">
              {seedReviews.slice(1, 4).map((r) => (
                <Card key={r.id} className="p-5">
                  <div className="flex items-center gap-2.5">
                    <Portrait name={r.author} size={32} />
                    <div>
                      <p className="text-[12.5px] font-bold text-ink-900">{r.author}</p>
                      <p className="text-[11px] text-ink-300">{r.authorCountry}</p>
                    </div>
                    <span className="ml-auto">
                      <Stars value={r.rating} />
                    </span>
                  </div>
                  <p className="mt-2.5 text-[13px] leading-[1.8] text-ink-600">{r.body}</p>
                </Card>
              ))}
            </div>
          </div>
        </div>

        <aside className="lg:sticky lg:top-[88px] lg:h-fit">
          <Card className="p-5">
            <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-brand-600">Reliability</p>
            <div className="mt-3 space-y-3">
              {[
                ['成功率', seller.successRate, `${seller.successRate}% 订单无争议完成`],
                ['准时率', seller.onTimeRate, `${seller.onTimeRate}% 按承诺日期交付`],
                ['响应速度', 96, `${seller.responseHours}h 内平均首次回复`],
              ].map(([label, val, desc]) => (
                <div key={String(label)}>
                  <div className="flex items-center justify-between text-[11.5px]">
                    <span className="font-semibold text-ink-700">{label}</span>
                    <span className="font-bold text-ink-900">{val}%</span>
                  </div>
                  <Progress value={Number(val)} className="mt-1" />
                  <p className="mt-1 text-[10.5px] text-ink-300">{desc}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="mt-3 p-5">
            <p className="text-[12.5px] font-bold text-ink-900">认证信息</p>
            <ul className="mt-2.5 space-y-2 text-[11.5px]">
              {['实名身份核验', '收款账户核验', '作品原创声明', '无历史争议记录'].map((t) => (
                <li key={t} className="flex items-center gap-2 text-ink-500">
                  <Check size={12} className="text-ok" /> {t}
                </li>
              ))}
            </ul>
          </Card>

          <Card className="mt-3 bg-brand-50 p-5">
            <p className="flex items-center gap-1.5 text-[12px] font-bold text-brand-800">
              <TrendingUp size={13} /> 该认证会员近 30 天
            </p>
            <div className="mt-2.5 space-y-1.5 text-[11.5px] text-brand-800/80">
              <p className="flex justify-between">
                <span>完成订单</span> <b>12</b>
              </p>
              <p className="flex justify-between">
                <span>新评价</span> <b>9 条 · 平均 4.9</b>
              </p>
              <p className="flex justify-between">
                <span>档期</span> <b>可接 2 单</b>
              </p>
            </div>
          </Card>

          <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-ink-300">
            <Star size={11} /> 评分仅来自真实成交订单
          </div>
        </aside>
      </div>
    </div>
  )
}
