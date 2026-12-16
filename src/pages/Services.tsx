import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Filter, Search, SlidersHorizontal } from 'lucide-react'
import { useStore } from '../lib/store'
import { categories } from '../lib/mock'
import { cn, money, num } from '../lib/utils'
import { Button } from '../components/ui/Button'
import { Badge, ChannelHead, ChannelSearch, EmptyState } from '../components/ui/primitives'
import { ServiceCard } from '../components/shared/cards'
import { CategoryIcon } from '../components/shared/visuals'
import { Toggle } from '../components/ui/Field'
import { usePageMeta } from '../lib/seo'

const sorts = [
  { id: 'recommend', label: '综合推荐' },
  { id: 'price-asc', label: '价格从低到高' },
  { id: 'rating', label: '评分最高' },
  { id: 'orders', label: '成交最多' },
]

const priceBands = [
  { id: 'all', label: '不限', min: 0, max: Infinity },
  { id: 'lt500', label: '$500 以下', min: 0, max: 500 },
  { id: '500-2000', label: '$500 – $2,000', min: 500, max: 2000 },
  { id: '2000-5000', label: '$2,000 – $5,000', min: 2000, max: 5000 },
  { id: 'gt5000', label: '$5,000 以上', min: 5000, max: Infinity },
]

export function Services() {
  usePageMeta({
    title: '跨境专业服务市场｜设计开发AI外包 – OPFree',
    description:
      '设计、开发、AI、内容、营销等跨境专业服务，明码标价、资金托管、验收放款。0 会员费 · 0 行政费 · 0 项目抽成（0 佣金）。',
    path: '/services',
  })
  const { services, sellerOf, currency } = useStore()
  const [params, setParams] = useSearchParams()
  const cat = params.get('cat') ?? 'all'
  const q = params.get('q') ?? ''
  const [sort, setSort] = useState('recommend')
  const [band, setBand] = useState('all')
  const [fastOnly, setFastOnly] = useState(false)
  const [keyword, setKeyword] = useState(q)
  const [showFilters, setShowFilters] = useState(false)

  const filtered = useMemo(() => {
    const bandDef = priceBands.find((b) => b.id === band)!
    let list = services.filter((s) => s.status === 'active')
    if (cat !== 'all') list = list.filter((s) => s.categoryId === cat)
    const kwRaw = keyword.trim() || q
    if (kwRaw) {
      const kw = kwRaw.toLowerCase()
      list = list.filter(
        (s) =>
          s.title.toLowerCase().includes(kw) ||
          s.summary.toLowerCase().includes(kw) ||
          s.tags.some((t) => t.toLowerCase().includes(kw)),
      )
    }
    if (band !== 'all') list = list.filter((s) => s.price >= bandDef.min && s.price < bandDef.max)
    if (fastOnly) list = list.filter((s) => s.deliveryDays <= 10)

    switch (sort) {
      case 'price-asc':
        return [...list].sort((a, b) => a.price - b.price)
      case 'rating':
        return [...list].sort((a, b) => b.rating - a.rating)
      case 'orders':
        return [...list].sort((a, b) => b.orders - a.orders)
      default:
        return [...list].sort((a, b) => Number(b.featured) - Number(a.featured) || b.orders - a.orders)
    }
  }, [services, cat, q, band, fastOnly, sort, sellerOf, keyword])

  const setCat = (id: string) => {
    const next = new URLSearchParams(params)
    if (id === 'all') next.delete('cat')
    else next.set('cat', id)
    setParams(next)
  }

  const search = (value: string) => {
    const next = new URLSearchParams(params)
    if (value.trim()) next.set('q', value.trim())
    else next.delete('q')
    setParams(next)
  }

  const activeCat = categories.find((c) => c.id === cat)

  return (
    <div className="bg-canvas/30">
      {/* 页头 */}
      <div className="border-b border-line bg-white">
        <div className="wrap py-6 md:py-10">
          <ChannelHead
            eyebrow="Service marketplace"
            title={activeCat ? activeCat.name : '服务市场'}
            desc={
              <>
                {activeCat
                  ? `${activeCat.desc} · 0 项目抽成`
                  : '设计、开发、AI、内容、营销等跨境专业服务，明码标价、资金托管、验收放款。0 会员费 · 0 行政费 · 0 项目抽成（0 佣金）。'}
                <span className="ml-2 text-ink-300">共 {num(filtered.length)} 项</span>
              </>
            }
            search={
              <ChannelSearch
                value={keyword}
                onChange={setKeyword}
                onSubmit={search}
                placeholder="搜索服务或技能"
              />
            }
          />

          {/* 分类 chips */}
          <div className="no-scrollbar mt-7 flex gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => setCat('all')}
              className={cn(
                'shrink-0 rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors',
                cat === 'all'
                  ? 'border-ink-900 bg-ink-900 text-white'
                  : 'border-line bg-white text-ink-500 hover:border-ink-200',
              )}
            >
              全部
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setCat(c.id)}
                className={cn(
                  'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors',
                  cat === c.id
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-line bg-white text-ink-500 hover:border-brand-200 hover:text-brand-700',
                )}
              >
                <CategoryIcon categoryId={c.id} size={13} />
                {c.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="wrap flex flex-col gap-6 py-8 lg:flex-row lg:gap-7">
        {/* 侧栏筛选 */}
        <aside
          className={cn(
            'w-full shrink-0 lg:w-[228px]',
            showFilters ? 'block' : 'hidden lg:block',
          )}
        >
          <div className="sticky top-[88px] space-y-3">
            <div className="rounded-[14px] border border-line bg-white p-4">
              <p className="mb-3 flex items-center gap-2 text-[12.5px] font-bold text-ink-900">
                <SlidersHorizontal size={14} className="text-ink-300" /> 预算区间
              </p>
              <div className="space-y-1">
                {priceBands.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => setBand(b.id)}
                    className={cn(
                      'flex w-full items-center justify-between rounded-[7px] px-2.5 py-1.5 text-left text-[12.5px] transition-colors',
                      band === b.id
                        ? 'bg-brand-50 font-semibold text-brand-700'
                        : 'text-ink-500 hover:bg-line-soft',
                    )}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-[14px] border border-line bg-white p-4">
              <p className="mb-3 text-[12.5px] font-bold text-ink-900">交付条件</p>
              <div className="space-y-2.5">
                <Toggle checked={fastOnly} onChange={setFastOnly} label="10 天内可交付" />
              </div>
            </div>

            <div className="rounded-[14px] border border-brand-100 bg-brand-50/60 p-4">
              <p className="text-[12.5px] font-bold text-brand-800">不确定要买哪个？</p>
              <p className="mt-1.5 text-[11.5px] leading-relaxed text-brand-700/75">
                发一条外包任务，写清场景和预算，让认证会员带着方案来找你。
              </p>
              <Link
                to="/publish"
                className="mt-3 inline-flex h-8 items-center rounded-[7px] bg-brand-600 px-3 text-[12px] font-semibold text-white hover:bg-brand-700"
              >
                发布任务单
              </Link>
            </div>
          </div>
        </aside>

        {/* 结果 */}
        <div className="min-w-0 flex-1">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                className="lg:hidden"
                onClick={() => setShowFilters((v) => !v)}
              >
                <Filter size={14} /> 筛选
              </Button>
              <p className="text-[12.5px] text-ink-400">
                找到 <b className="text-ink-900">{filtered.length}</b> 项服务
                {band !== 'all' && (
                  <Badge tone="brand" className="ml-2">
                    {priceBands.find((b) => b.id === band)?.label}
                  </Badge>
                )}
              </p>
            </div>
            <div className="flex items-center gap-1">
              {sorts.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSort(s.id)}
                  className={cn(
                    'rounded-[7px] px-2.5 py-1.5 text-[12px] font-semibold transition-colors',
                    sort === s.id ? 'bg-white text-ink-900 ring-1 ring-line' : 'text-ink-400 hover:text-ink-900',
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={<Search size={20} />}
              title="没有匹配的服务"
              desc="换个关键词或放宽预算区间试试。也可以直接发一条外包任务，让认证会员来找你。"
              action={
                <Link
                  to="/publish"
                  className="inline-flex h-10 items-center rounded-[8px] bg-brand-600 px-4 text-[13px] font-semibold text-white"
                >
                  发布任务单
                </Link>
              }
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((s) => (
                <ServiceCard key={s.id} service={s} seller={sellerOf(s.sellerId)} />
              ))}
            </div>
          )}

          <div className="mt-8 flex items-center justify-between rounded-[14px] border border-line bg-white px-5 py-4">
            <p className="text-[12.5px] text-ink-400">
              已展示全部 {filtered.length} 项 · 价格区间{' '}
              {filtered.length > 0 && `${money(Math.min(...filtered.map((s) => s.price)), currency)} 起`}
            </p>
            <p className="text-[11.5px] text-ink-300">全部服务支持资金托管与争议仲裁</p>
          </div>
        </div>
      </div>
    </div>
  )
}
