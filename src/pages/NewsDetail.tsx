import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Building2, CalendarDays, FileText, Images, Newspaper, Quote, ShieldCheck } from 'lucide-react'
import { NEWS_KIND_LABEL, news, newsById, newsDateLabel, type NewsItem } from '../lib/news'
import { ButtonLink } from '../components/ui/Button'
import { EmptyState } from '../components/ui/primitives'
import { MediaShowcase } from '../components/shared/MediaShowcase'
import { usePageMeta } from '../lib/seo'

const kindChip: Record<NewsItem['kind'], string> = {
  policy: 'border-brand-200 bg-brand-50 text-brand-700',
  interview: 'border-flame-200 bg-flame-50 text-flame-700',
  industry: 'border-line bg-canvas text-ink-500',
}

export function NewsDetail() {
  const { id } = useParams()
  const item = id ? newsById(id) : undefined
  usePageMeta({
    title: item ? `${item.title} – OPFree OPC资讯` : '资讯未找到 – OPFree',
    description: item?.intro ?? 'OPC（一人公司）扶持政策原文、创业补贴与项目访谈。',
    path: item ? `/news/${item.id}` : '/news',
  })

  if (!item) {
    return (
      <div className="wrap py-20">
        <EmptyState
          icon={<Newspaper size={20} />}
          title="没有找到这条资讯"
          desc="链接可能已经过期，或者这条内容还没收录。"
          action={
            <ButtonLink to="/news" variant="secondary" size="sm">
              <ArrowLeft size={14} /> 回到 OPC资讯
            </ButtonLink>
          }
        />
      </div>
    )
  }

  // 政策原文看同地区，访谈 / 观察看同类型（取消地区筛选后不再按地区强绑）
  const related =
    item.kind === 'policy'
      ? news.filter((n) => n.region === item.region && n.id !== item.id).slice(0, 3)
      : news.filter((n) => n.kind === item.kind && n.id !== item.id).slice(0, 3)
  const relatedTitle = item.kind === 'policy' ? `${item.region} · 同类条目` : '同类阅读'

  return (
    <div className="bg-canvas/30">
      {/* 标题区 */}
      <div className="border-b border-line bg-white">
        <div className="wrap py-8 md:py-12">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-[3px] text-[11px] font-bold ${kindChip[item.kind]}`}>
                {item.kind === 'policy' ? <FileText size={11} /> : <Quote size={11} />}
                {NEWS_KIND_LABEL[item.kind]}
              </span>
              {item.kind === 'policy' && (
                <span className="rounded-full border border-line px-2.5 py-[3px] text-[11px] font-semibold text-ink-500">
                  {item.region} · {item.city}
                </span>
              )}
              {item.doc && (
                <span className="text-[11.5px] text-ink-300">{item.doc}</span>
              )}
            </div>

            <h1 className="mt-4 text-[24px] font-black leading-[1.28] tracking-[-0.03em] text-ink-900 md:text-[32px] md:leading-[1.2]">
              {item.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-ink-400">
              <span className="inline-flex items-center gap-1.5">
                <Building2 size={13} className="text-ink-300" />
                {item.issuer}
              </span>
              {item.date && (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays size={13} className="text-ink-300" />
                  {newsDateLabel(item.date)}
                </span>
              )}
              {item.sourceUrl && (
                <a
                  href={item.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:text-brand-700"
                >
                  查看原文
                  <ArrowUpRight size={13} />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="wrap py-8 md:py-12">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
          <article className="min-w-0">
            {/* 摘要：带多媒体（图片橱窗 / 视频）的走独立卡片，和普通资讯的纯文字摘要区分开 */}
            {item.media ? (
              <div className="rounded-[14px] border border-brand-100 bg-white p-5 shadow-[0_18px_50px_-38px_rgba(2,42,103,0.5)]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="eyebrow">摘要</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-flame-50 px-2 py-[3px] text-[10.5px] font-bold text-flame-700">
                    <Images size={11} />
                    {item.media.type === 'images' ? '图文橱窗' : '视频'}
                  </span>
                </div>
                <p className="mt-2.5 text-[13.5px] leading-[1.9] text-ink-600">{item.intro}</p>
                <MediaShowcase media={item.media} />
              </div>
            ) : (
              <div className="rounded-[12px] border border-brand-100 bg-brand-50/60 p-5">
                <span className="eyebrow">摘要</span>
                <p className="mt-2.5 text-[13.5px] leading-[1.9] text-ink-600">{item.intro}</p>
              </div>
            )}

            {/* 正文分节 */}
            {item.sections.map((section, si) => (
              <section key={section.title} className="mt-9">
                <h2 className="flex items-start gap-2.5 text-[17px] font-extrabold tracking-[-0.01em] text-ink-900">
                  <span className="mt-[3px] font-mono text-[11px] font-bold tracking-[0.16em] text-brand-500">
                    {String(si + 1).padStart(2, '0')}
                  </span>
                  {section.title}
                </h2>

                <div className="mt-3.5 space-y-4">
                  {section.articles.map((article) => (
                    <div
                      key={article.title}
                      className="rounded-[12px] border border-line bg-white p-5"
                    >
                      <h3 className="text-[14px] font-bold text-ink-800">{article.title}</h3>
                      <p className="mt-2 text-[13.5px] leading-[1.95] text-ink-500">
                        {article.content}
                      </p>
                      {article.highlight && (
                        <p className="mt-3 flex gap-2 rounded-[8px] bg-ok/8 px-3 py-2.5 text-[12.5px] font-semibold leading-relaxed text-ink-700">
                          <ShieldCheck size={14} className="mt-[2px] shrink-0 text-ok" />
                          {article.highlight}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            ))}

            {/* 附注 */}
            {item.footer && item.footer.length > 0 && (
              <div className="mt-8 rounded-[12px] border border-line bg-white p-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-300">附注</p>
                <ul className="mt-2.5 space-y-2">
                  {item.footer.map((f) => (
                    <li key={f} className="flex gap-2 text-[12.5px] leading-[1.85] text-ink-500">
                      <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-ink-200" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <ButtonLink to="/news" variant="secondary" size="md">
                <ArrowLeft size={14} /> 返回 OPC资讯
              </ButtonLink>
              {item.sourceUrl && (
                <a
                  href={item.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-[8px] bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
                >
                  阅读原文 <ArrowUpRight size={14} />
                </a>
              )}
            </div>
          </article>

          {/* 右栏：同地区其他条目 */}
          <aside className="lg:sticky lg:top-[80px] lg:self-start">
            <div className="rounded-[14px] border border-line bg-white p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-300">
                {relatedTitle}
              </p>
              <div className="mt-3 space-y-3">
                {related.length === 0 && (
                  <p className="text-[12.5px] text-ink-400">
                    {item.kind === 'policy' ? '这个地区暂时只有这一条。' : '暂时没有更多同类内容。'}
                  </p>
                )}
                {related.map((r) => (
                  <Link key={r.id} to={`/news/${r.id}`} className="group block">
                    <p className="text-[13px] font-bold leading-snug text-ink-800 group-hover:text-brand-700">
                      {r.title}
                    </p>
                    <p className="mt-1 text-[11.5px] text-ink-300">
                      {r.kind === 'policy' && <>{r.city} · </>}
                      {newsDateLabel(r.date)}
                    </p>
                  </Link>
                ))}
              </div>
            </div>

            <div className="mt-4 rounded-[14px] border border-line bg-white p-5">
              <p className="text-[12.5px] font-bold text-ink-900">要申报这些补贴？</p>
              <p className="mt-1.5 text-[12px] leading-relaxed text-ink-400">
                政策条款落到申报还有距离。发布一条外包任务，让熟悉当地流程的认证会员帮你把材料理清楚。
              </p>
              <ButtonLink to="/publish" size="sm" className="mt-3 w-full">
                发布任务单
              </ButtonLink>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
