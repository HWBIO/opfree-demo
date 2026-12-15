import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Check, ChevronDown, MapPin, Search, SlidersHorizontal, X } from 'lucide-react'
import { useStore } from '../lib/store'
import { categories } from '../lib/mock'
import { cn, num, timeAgo } from '../lib/utils'
import { ButtonLink } from '../components/ui/Button'
import { Badge, Card, ChannelHead, ChannelSearch, EmptyState } from '../components/ui/primitives'
import { TaskRow } from '../components/shared/cards'
import { CategoryIcon } from '../components/shared/visuals'

/** 一级分类：互斥单选。全部 / 外包（任务单）/ 兼职 / 全职
    其中「外包」按 kind 判定，「兼职 / 全职」只看招聘职位，四者互不重叠 */
const PRIMARY = [
  { id: 'all', label: '全部' },
  { id: 'task', label: '外包' },
  { id: 'part', label: '兼职' },
  { id: 'full', label: '全职' },
] as const
type PrimaryId = (typeof PRIMARY)[number]['id']

const sorts = [
  { id: 'new', label: '最新发布' },
  { id: 'budget', label: '预算最高' },
  { id: 'deadline', label: '截止最近' },
]

export function Tasks() {
  const { tasks } = useStore()
  const [params, setParams] = useSearchParams()
  const rawType = params.get('type')
  const type: PrimaryId = PRIMARY.some((p) => p.id === rawType)
    ? (rawType as PrimaryId)
    : 'all'
  const q = params.get('q') ?? ''
  const pickedCats = (params.get('cats') ?? '').split(',').filter(Boolean)
  const [sort, setSort] = useState('new')
  const [keyword, setKeyword] = useState(q)
  const [catOpen, setCatOpen] = useState(false)

  const open = useMemo(() => tasks.filter((t) => t.status === 'open'), [tasks])

  /** 按一级分类过滤后的集合，二级分类的计数也基于它 */
  const byType = useMemo(() => {
    if (type === 'all') return open
    if (type === 'task') return open.filter((t) => t.kind !== 'job')
    return open.filter((t) => t.kind === 'job' && (t.employmentType ?? 'part') === type)
  }, [open, type])

  const catCount = useMemo(() => {
    const map: Record<string, number> = {}
    for (const t of byType) map[t.categoryId] = (map[t.categoryId] ?? 0) + 1
    return map
  }, [byType])

  const list = useMemo(() => {
    let l = byType
    if (pickedCats.length) l = l.filter((t) => pickedCats.includes(t.categoryId))
    const kwRaw = keyword.trim() || q
    if (kwRaw) {
      const kw = kwRaw.toLowerCase()
      l = l.filter(
        (t) =>
          t.title.toLowerCase().includes(kw) ||
          t.summary.toLowerCase().includes(kw) ||
          (t.employerName ?? '').toLowerCase().includes(kw) ||
          (t.city ?? '').toLowerCase().includes(kw) ||
          t.skills.some((s) => s.toLowerCase().includes(kw)),
      )
    }
    if (sort === 'budget') return [...l].sort((a, b) => b.budgetMax - a.budgetMax)
    if (sort === 'deadline')
      return [...l].sort((a, b) => {
        const av = a.deadline ?? '9999-12-31'
        const bv = b.deadline ?? '9999-12-31'
        return av < bv ? -1 : av > bv ? 1 : 0
      })
    return [...l].sort((a, b) => +new Date(b.postedAt) - +new Date(a.postedAt))
  }, [byType, pickedCats, q, sort, keyword])

  function setPrimary(id: PrimaryId) {
    const next = new URLSearchParams(params)
    if (id === 'all') next.delete('type')
    else next.set('type', id)
    setParams(next)
  }

  function toggleCat(id: string) {
    const next = new URLSearchParams(params)
    const now = pickedCats.includes(id)
      ? pickedCats.filter((c) => c !== id)
      : [...pickedCats, id]
    if (now.length) next.set('cats', now.join(','))
    else next.delete('cats')
    setParams(next)
  }

  function clearCats() {
    const next = new URLSearchParams(params)
    next.delete('cats')
    setParams(next)
  }

  const outCount = open.filter((t) => t.kind !== 'job').length
  const fullCount = open.filter((t) => t.kind === 'job' && t.employmentType === 'full').length
  const partCount = open.filter(
    (t) => t.kind === 'job' && (t.employmentType ?? 'part') === 'part',
  ).length

  /** 回车 / 清除时把关键词固化进 URL，链接可分享 */
  function submitSearch(value: string) {
    const next = new URLSearchParams(params)
    if (value.trim()) next.set('q', value.trim())
    else next.delete('q')
    setParams(next)
  }

  return (
    <div className="bg-canvas/30">
      <div className="border-b border-line bg-white">
        <div className="wrap py-6 md:py-9">
          {/* 与服务市场、专家会员共用 ChannelHead：标题在左、搜索框在右，同一行居中对齐 */}
          <ChannelHead
            eyebrow="all jobs"
            title="工作大厅"
            search={
              <ChannelSearch
                value={keyword}
                onChange={setKeyword}
                onSubmit={submitSearch}
                placeholder="搜索任务或职位"
              />
            }
          />

          {/* 组合筛选：一级互斥 + 二级多选下拉 */}
          <div className="relative mt-5 flex flex-wrap items-center gap-2 md:mt-6">
            <div className="inline-flex items-center rounded-full border border-line bg-white p-0.5">
              {PRIMARY.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPrimary(p.id)}
                  className={cn(
                    'rounded-full px-4 py-1.5 text-[12.5px] font-semibold transition-colors',
                    type === p.id
                      ? 'bg-brand-600 text-white'
                      : 'text-ink-500 hover:text-ink-900',
                  )}
                >
                  {p.label}
                  <span
                    className={cn(
                      'ml-1.5 text-[11px] font-medium',
                      type === p.id ? 'text-white/70' : 'text-ink-300',
                    )}
                  >
                    {p.id === 'all'
                      ? open.length
                      : p.id === 'task'
                        ? outCount
                        : p.id === 'full'
                          ? fullCount
                          : partCount}
                  </span>
                </button>
              ))}
            </div>

            {/* 移动端面板以筛选行左缘为锚点（按钮可能换行到最左），桌面仍居中于按钮 */}
            <div className="md:relative">
              <button
                onClick={() => setCatOpen((v) => !v)}
                aria-expanded={catOpen}
                className={cn(
                  'inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[12.5px] font-semibold transition-colors',
                  pickedCats.length
                    ? 'border-brand-300 bg-brand-50 text-brand-700'
                    : 'border-line bg-white text-ink-500 hover:border-brand-200',
                )}
              >
                <SlidersHorizontal size={13} />
                二级分类
                {pickedCats.length > 0 && (
                  <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">
                    {pickedCats.length}
                  </span>
                )}
                <ChevronDown
                  size={13}
                  className={cn('transition-transform', catOpen && 'rotate-180')}
                />
              </button>

              {catOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setCatOpen(false)} />
                  <div className="absolute left-0 top-full z-40 mt-2 w-[19rem] max-w-[calc(100vw-3rem)] rounded-[14px] border border-line bg-white p-1.5 shadow-[0_18px_50px_-20px_rgba(2,42,103,0.28)] md:left-1/2 md:-translate-x-1/2">
                    <p className="px-2.5 pb-1.5 pt-1 text-[10.5px] font-semibold uppercase tracking-wider text-ink-300">
                      可多选
                    </p>
                    <div className="max-h-72 overflow-y-auto">
                      {categories.map((c) => {
                        const on = pickedCats.includes(c.id)
                        const count = catCount[c.id] ?? 0
                        return (
                          <button
                            key={c.id}
                            onClick={() => toggleCat(c.id)}
                            disabled={count === 0 && !on}
                            className={cn(
                              'flex w-full items-center gap-2.5 rounded-[9px] px-2.5 py-2 text-left text-[12.5px] transition-colors',
                              count === 0 && !on
                                ? 'cursor-not-allowed text-ink-200'
                                : 'text-ink-600 hover:bg-canvas',
                            )}
                          >
                            <span
                              className={cn(
                                'flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border',
                                on
                                  ? 'border-brand-600 bg-brand-600 text-white'
                                  : 'border-ink-200 bg-white',
                              )}
                            >
                              {on && <Check size={11} strokeWidth={3} />}
                            </span>
                            <CategoryIcon categoryId={c.id} size={13} />
                            <span className="flex-1">{c.name}</span>
                            <span className="text-[11px] text-ink-300">{count}</span>
                          </button>
                        )
                      })}
                    </div>
                    <div className="mt-1 flex items-center justify-between border-t border-line-soft px-2.5 pt-2">
                      <button
                        onClick={clearCats}
                        className="text-[11.5px] font-semibold text-ink-400 hover:text-ink-900"
                      >
                        清空
                      </button>
                      <button
                        onClick={() => setCatOpen(false)}
                        className="text-[11.5px] font-bold text-brand-600 hover:text-brand-700"
                      >
                        完成
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {pickedCats.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {pickedCats.map((id) => {
                  const c = categories.find((x) => x.id === id)
                  if (!c) return null
                  return (
                    <button
                      key={id}
                      onClick={() => toggleCat(id)}
                      className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-[11.5px] font-semibold text-brand-700 hover:bg-brand-100"
                    >
                      {c.name}
                      <X size={11} />
                    </button>
                  )
                })}
                <button
                  onClick={clearCats}
                  className="text-[11.5px] font-semibold text-ink-300 hover:text-ink-900"
                >
                  清空
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="wrap grid gap-7 py-8 xl:grid-cols-[1fr_300px]">
        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[12.5px] text-ink-400">
              找到 <b className="text-ink-900">{num(list.length)}</b> 个在招工作
              {q && (
                <Badge tone="brand" className="ml-2">
                  “{q}”
                </Badge>
              )}
            </p>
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

          {list.length === 0 ? (
            <EmptyState
              icon={<Search size={20} />}
              title="暂时没有匹配的工作"
              desc="换个用工性质或二级分类试试。有新任务单或职位发布时，符合你技能的方向会优先推送。"
            />
          ) : (
            <div className="space-y-3">
              {list.map((t) => (
                <TaskRow key={t.id} task={t} />
              ))}
            </div>
          )}
        </div>

        <aside className="hidden xl:block">
          <div className="sticky top-[88px] space-y-3">
            <Card tone="ink" className="p-5">
              <p className="text-[15px] font-extrabold">还没想清楚怎么做？发任务单最快</p>
              <p className="mt-1.5 text-[12px] leading-relaxed text-white/55">
                描述不清、预算弹性的活儿，写成任务单让匠人带方案报价，平均 4 小时收到第一份。
              </p>
              <ButtonLink to="/publish" block size="md" className="mt-4 bg-white text-ink-900 hover:bg-white/90">
                免费发布任务单
              </ButtonLink>
            </Card>

            <Card className="p-4">
              <p className="text-[12.5px] font-bold text-ink-900">投标成功率提示</p>
              <ul className="mt-2.5 space-y-2 text-[11.5px] leading-relaxed text-ink-400">
                <li className="flex gap-2">
                  <span className="text-brand-600">·</span> 附带 2 个最相关案例的投标，回复率高 3.2 倍
                </li>
                <li className="flex gap-2">
                  <span className="text-brand-600">·</span> 首句直接给方案思路，比自我介绍有效
                </li>
                <li className="flex gap-2">
                  <span className="text-brand-600">·</span> 报价落在预算区间中位数的，成交率最高
                </li>
              </ul>
            </Card>

            <Card className="p-4">
              <p className="text-[12.5px] font-bold text-ink-900">大厅数据</p>
              <div className="mt-2.5 space-y-2 text-[11.5px]">
                {[
                  ['在招工作', num(open.length)],
                  ['外包任务单', num(outCount)],
                  ['兼职岗位', num(partCount)],
                  ['全职岗位', num(fullCount)],
                  ['最新发布', list.length ? timeAgo(list[0].postedAt) : '—'],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between">
                    <span className="text-ink-400">{k}</span>
                    <span className="font-bold text-ink-900">{v}</span>
                  </div>
                ))}
              </div>
              <p className="mt-3 flex items-center gap-1 border-t border-line-soft pt-2.5 text-[11px] text-ink-300">
                <MapPin size={11} /> 当前不按城市筛选 · 条目较少
              </p>
            </Card>
          </div>
        </aside>
      </div>
    </div>
  )
}
