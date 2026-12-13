import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, FileText, Newspaper, Quote } from 'lucide-react'
import {
  NEWS_CITY_GROUPS,
  NEWS_KIND_LABEL,
  NEWS_REGIONS,
  matchesCity,
  news,
  newsDateLabel,
  sortByDate,
  type NewsKind,
  type NewsRegion,
} from '../lib/news'
import { ChannelTitle, EmptyState } from '../components/ui/primitives'
import { cn } from '../lib/utils'

const kindFilters: Array<{ id: 'all' | NewsKind; label: string }> = [
  { id: 'all', label: '全部' },
  { id: 'policy', label: '政策原文' },
  { id: 'interview', label: '创业者访谈' },
  { id: 'industry', label: '行业观察' },
]

const kindChip: Record<NewsKind, string> = {
  policy: 'border-brand-200 bg-brand-50 text-brand-700',
  interview: 'border-flame-200 bg-flame-50 text-flame-700',
  industry: 'border-line bg-canvas text-ink-500',
}

const kindIcon: Record<NewsKind, typeof FileText> = {
  policy: FileText,
  interview: Quote,
  industry: Newspaper,
}

export function News() {
  const [region, setRegion] = useState<'all' | NewsRegion>('all')
  const [city, setCity] = useState<string>('all')
  const [kind, setKind] = useState<'all' | NewsKind>('all')

  const list = useMemo(() => {
    const filtered = news.filter(
      (n) =>
        (region === 'all' || n.region === region) &&
        (city === 'all' || matchesCity(n, city)) &&
        (kind === 'all' || n.kind === kind),
    )
    return sortByDate(filtered)
  }, [region, city, kind])

  const policyCount = list.filter((n) => n.kind === 'policy').length

  return (
    <div className="bg-canvas/30">
      <div className="border-b border-line bg-white">
        <div className="wrap py-6 md:py-10">
          <ChannelTitle
            eyebrow="OPC intelligence"
            title="OPC资讯"
            desc="全国各地 OPC 扶持政策原文，加上转载的创业者访谈与行业观察。政策看原文，不看二手解读。"
          />
        </div>
      </div>

      <div className="wrap py-8">
        {/* 地点筛选：四大区 */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="no-scrollbar flex gap-2 overflow-x-auto">
            {(['all', ...NEWS_REGIONS] as const).map((r) => (
              <button
                key={r}
                onClick={() => {
                  setRegion(r)
                  setCity('all')
                }}
                aria-pressed={region === r}
                className={cn(
                  'shrink-0 rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors',
                  region === r
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-line bg-white text-ink-500 hover:border-brand-200',
                )}
              >
                {r === 'all' ? '全部地区' : r}
                {r !== 'all' && (
                  <span className="ml-1.5 opacity-60">{news.filter((n) => n.region === r).length}</span>
                )}
              </button>
            ))}
          </div>
          <p className="text-[12.5px] text-ink-400">
            共 {list.length} 条{policyCount > 0 && <> · 政策原文 {policyCount} 份</>}
          </p>
        </div>

        {/* 城市筛选：跟着所选地区走，城市清单在 lib/news.ts 的 NEWS_CITY_GROUPS 里增删 */}
        {region !== 'all' && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11.5px] font-semibold uppercase tracking-[0.12em] text-ink-300">
              城市
            </span>
            <button
              onClick={() => setCity('all')}
              aria-pressed={city === 'all'}
              className={cn(
                'rounded-full px-2.5 py-1 text-[12px] font-semibold transition-colors',
                city === 'all' ? 'bg-ink-900 text-white' : 'text-ink-500 hover:bg-line-soft',
              )}
            >
              全部
            </button>
            {NEWS_CITY_GROUPS[region].map((c) => {
              const count = news.filter((n) => n.region === region && matchesCity(n, c)).length
              return (
                <button
                  key={c}
                  onClick={() => setCity(c)}
                  aria-pressed={city === c}
                  className={cn(
                    'rounded-full px-2.5 py-1 text-[12px] font-semibold transition-colors',
                    city === c
                      ? 'bg-ink-900 text-white'
                      : count === 0
                        ? 'text-ink-300 hover:bg-line-soft'
                        : 'text-ink-500 hover:bg-line-soft',
                  )}
                >
                  {c}
                  {count > 0 && <span className="ml-1 opacity-50">{count}</span>}
                </button>
              )
            })}
            <span className="ml-1 text-[11px] text-ink-300">省级政策会同时出现在下辖城市下</span>
          </div>
        )}

        {/* 内容类型 */}
        <div className="mt-3 flex flex-wrap items-center gap-4 border-b border-line pb-4">
          {kindFilters.map((f) => (
            <button
              key={f.id}
              onClick={() => setKind(f.id)}
              aria-pressed={kind === f.id}
              className={cn(
                'relative text-[13px] font-semibold transition-colors',
                kind === f.id ? 'text-brand-700' : 'text-ink-400 hover:text-ink-700',
              )}
            >
              {f.label}
              {kind === f.id && (
                <span className="absolute -bottom-[17px] left-0 h-[2px] w-full rounded-full bg-brand-600" />
              )}
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <EmptyState
            icon={<Newspaper size={20} />}
            title="这个地区还没有收录"
            desc="换个地区或内容类型看看，我们每周补一次各地新发的政策。"
          />
        ) : (
          <div className="mt-6 overflow-hidden rounded-[16px] border border-line bg-white">
            {list.map((n, i) => {
              const Icon = kindIcon[n.kind]
              return (
                <Link
                  key={n.id}
                  to={`/news/${n.id}`}
                  className={cn(
                    'group grid gap-3 p-5 transition-colors hover:bg-canvas/50 sm:grid-cols-[130px_minmax(0,1fr)_18px] sm:items-start sm:gap-6 sm:p-6',
                    i > 0 && 'border-t border-line-soft',
                  )}
                >
                  <div className="flex items-center gap-2 sm:flex-col sm:items-start sm:gap-1.5">
                    <span className="font-mono text-[12px] font-bold tracking-tight text-ink-700">
                      {newsDateLabel(n.date)}
                    </span>
                    <span className="flex items-center gap-1 rounded-full border border-line px-2 py-[2px] text-[11px] font-semibold text-ink-400">
                      {n.city}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full border px-2 py-[2px] text-[11px] font-bold',
                          kindChip[n.kind],
                        )}
                      >
                        <Icon size={11} />
                        {NEWS_KIND_LABEL[n.kind]}
                      </span>
                      {n.doc && <span className="text-[11px] text-ink-300">{n.doc}</span>}
                    </div>
                    <h2 className="mt-2 text-[16px] font-bold leading-snug tracking-[-0.01em] text-ink-900 group-hover:text-brand-700 md:text-[17.5px]">
                      {n.title}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-ink-400">
                      {n.intro}
                    </p>
                    <p className="mt-2 text-[11.5px] text-ink-300">{n.issuer}</p>
                  </div>

                  <ArrowRight
                    size={15}
                    className="hidden text-ink-200 transition-all group-hover:translate-x-0.5 group-hover:text-brand-600 sm:mt-6 sm:block"
                  />
                </Link>
              )
            })}
          </div>
        )}

        <p className="mt-6 text-[11.5px] leading-relaxed text-ink-300">
          政策原文均标注发文机关与文号，并附政府网站链接；访谈与行业观察为转载整理稿，观点仅代表原作者。
        </p>
      </div>
    </div>
  )
}
