import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, FileText, Newspaper, Quote } from 'lucide-react'
import {
  NEWS_KIND_LABEL,
  news,
  newsDateLabel,
  sortByDate,
  type NewsItem,
  type NewsKind,
} from '../lib/news'
import { ChannelHead, EmptyState } from '../components/ui/primitives'
import { NewsCover } from '../components/shared/NewsCover'
import { cn } from '../lib/utils'
import { usePageMeta } from '../lib/seo'

const kindFilters: Array<{ id: 'all' | NewsKind; label: string }> = [
  { id: 'all', label: '全部' },
  { id: 'policy', label: '政策原文' },
  { id: 'interview', label: '项目访谈' },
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

/** 置顶大卡：封面图 + 类型标签 + 标题 + 导语 + 来源 */
function FeaturedNews({ item }: { item: NewsItem }) {
  const Icon = kindIcon[item.kind]
  return (
    <Link
      to={`/news/${item.id}`}
      className="group grid overflow-hidden rounded-[18px] border border-line bg-white shadow-[0_24px_60px_-40px_rgba(2,42,103,0.45)] transition-shadow hover:shadow-[0_30px_70px_-38px_rgba(2,42,103,0.55)] md:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]"
    >
      <div className="relative aspect-[16/9] overflow-hidden md:aspect-auto md:h-full md:min-h-[300px]">
        {/* 封面原图 2.13:1，裁成 16:9/16:10 时偏右取景，别把右侧的 Future Lab 字标切掉 */}
        <NewsCover item={item} eager imgStyle={{ objectPosition: '84% 50%' }} />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-ink-900/72 px-2.5 py-1 text-[10.5px] font-bold tracking-[0.04em] text-white backdrop-blur">
          置顶 · {NEWS_KIND_LABEL[item.kind]}
        </span>
      </div>

      <div className="flex flex-col justify-center gap-3 p-5 sm:p-7 lg:p-9">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full border px-2.5 py-[3px] text-[11px] font-bold',
              kindChip[item.kind],
            )}
          >
            <Icon size={11} />
            {NEWS_KIND_LABEL[item.kind]}
          </span>
          <span className="text-[11.5px] font-semibold text-ink-300">{newsDateLabel(item.date)}</span>
        </div>

        <h2 className="text-[21px] font-black leading-[1.26] tracking-[-0.025em] text-ink-900 transition-colors group-hover:text-brand-700 sm:text-[25px] lg:text-[28px]">
          {item.title}
        </h2>

        <p className="line-clamp-3 text-[13px] leading-[1.8] text-ink-500">{item.intro}</p>

        <div className="mt-1 flex flex-wrap items-center justify-between gap-2 border-t border-line-soft pt-3.5">
          <span className="truncate text-[11.5px] text-ink-400">{item.issuer}</span>
          <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-bold text-brand-700">
            阅读全文
            <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  )
}

/** 信息流行：左缩略图 + 右（类型标签 / 标题 / 导语 / 来源）。城市标签只有政策原文才显示 */
function NewsRow({ item }: { item: NewsItem }) {
  const Icon = kindIcon[item.kind]
  return (
    <Link
      to={`/news/${item.id}`}
      className="group flex gap-3.5 p-4 transition-colors hover:bg-canvas/60 sm:gap-5 sm:p-5"
    >
      <NewsCover
        item={item}
        className="aspect-[16/10] w-[112px] shrink-0 rounded-[10px] sm:w-[188px] sm:rounded-[12px]"
      />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full border px-2 py-[2px] text-[10.5px] font-bold sm:text-[11px]',
              kindChip[item.kind],
            )}
          >
            <Icon size={11} />
            {NEWS_KIND_LABEL[item.kind]}
          </span>
          {item.kind === 'policy' && (
            <span className="rounded-full border border-line px-2 py-[2px] text-[10.5px] font-semibold text-ink-400">
              {item.city}
            </span>
          )}
          {item.doc && <span className="text-[11px] text-ink-300">{item.doc}</span>}
          <span className="ml-auto shrink-0 font-mono text-[11px] font-semibold text-ink-300">
            {newsDateLabel(item.date)}
          </span>
        </div>

        <h2 className="mt-1.5 line-clamp-2 text-[15px] font-bold leading-[1.36] tracking-[-0.01em] text-ink-900 transition-colors group-hover:text-brand-700 sm:mt-2 sm:text-[17.5px]">
          {item.title}
        </h2>

        <p className="mt-1 line-clamp-2 text-[12px] leading-[1.7] text-ink-400 sm:mt-1.5 sm:text-[12.5px]">
          {item.intro}
        </p>

        <p className="mt-1.5 truncate text-[11px] text-ink-300 sm:mt-2 sm:text-[11.5px]">{item.issuer}</p>
      </div>
    </Link>
  )
}

export function News() {
  usePageMeta({
    title: 'OPC政策资讯 · 全国OPC扶持政策与创业指南 – OPFree',
    description:
      '全国 OPC（一人公司）扶持政策原文，粤港澳大湾区、港澳与东盟创业补贴、税务合规与项目访谈。政策看原文，不看二手解读。',
    path: '/news',
  })
  const [kind, setKind] = useState<'all' | NewsKind>('all')

  const list = useMemo(
    () => sortByDate(news.filter((n) => kind === 'all' || n.kind === kind)),
    [kind],
  )

  // 置顶条目（项目访谈用大图卡），其余走信息流行
  const featured = list.find((n) => n.featured)
  const rows = featured ? list.filter((n) => n.id !== featured.id) : list
  const policyCount = list.filter((n) => n.kind === 'policy').length

  const countOf = (id: 'all' | NewsKind) =>
    id === 'all' ? news.length : news.filter((n) => n.kind === id).length

  return (
    <div className="bg-canvas/30">
      <div className="border-b border-line bg-white">
        <div className="wrap py-6 md:py-10">
          <ChannelHead
            eyebrow="OPC Information"
            title="OPC资讯"
            desc="全国 OPC（一人公司）扶持政策原文，粤港澳大湾区、港澳与东盟创业补贴、税务合规与项目访谈。政策看原文，不看二手解读。"
          />

          {/* 一级筛选：只保留内容类型，胶囊样式与专家会员一致 */}
          <div className="no-scrollbar mt-7 flex gap-2 overflow-x-auto pb-1">
            {kindFilters.map((f) => (
              <button
                key={f.id}
                onClick={() => setKind(f.id)}
                aria-pressed={kind === f.id}
                className={cn(
                  'shrink-0 rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors',
                  kind === f.id
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-line bg-white text-ink-500 hover:border-brand-200',
                )}
              >
                {f.label}
                <span className="ml-1 font-mono text-[11px] font-bold tabular-nums opacity-55">
                  {countOf(f.id)}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="wrap py-8">
        <p className="mb-5 text-[12.5px] text-ink-400">
          共 {list.length} 条{policyCount > 0 && <> · 政策原文 {policyCount} 份</>}
        </p>

        {list.length === 0 ? (
          <EmptyState
            icon={<Newspaper size={20} />}
            title="这个类型下还没有内容"
            desc="换个内容类型看看，政策原文每周补一次，访谈与观察不定期更新。"
          />
        ) : (
          <div className="mt-6 space-y-4">
            {featured && <FeaturedNews item={featured} />}

            {rows.length > 0 && (
              <div className="overflow-hidden rounded-[16px] border border-line bg-white">
                {rows.map((n, i) => (
                  <div key={n.id} className={cn(i > 0 && 'border-t border-line-soft')}>
                    <NewsRow item={n} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <p className="mt-6 text-[11.5px] leading-relaxed text-ink-300">
          政策原文均标注发文机关与文号，并附政府网站链接；访谈与行业观察为转载整理稿，观点仅代表原作者。
        </p>
      </div>
    </div>
  )
}
