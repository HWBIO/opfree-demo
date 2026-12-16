import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  CheckCircle2,
  Layers,
  Users,
  Zap,
} from 'lucide-react'
import { useStore } from '../lib/store'
import { platformStats, reviews, sellers } from '../lib/mock'
import { num } from '../lib/utils'
import { ButtonLink } from '../components/ui/Button'
import { Card, SectionHeading, Stars, Stat } from '../components/ui/primitives'
import { ServiceCard, SellerCard, TaskCard } from '../components/shared/cards'
import { Portrait } from '../components/shared/visuals'
import { BottomPromoBar } from '../components/shared/BottomPromoBar'
import { BannerCarousel } from '../components/shared/BannerCarousel'
import { HOMEBANNERS } from '../lib/banners'
import { useMemberBarState } from '../components/shared/MemberBar'

export function Home() {
  const { services, tasks, sellerOf } = useStore()
  const { visible: memberBar } = useMemberBarState()
  const navigate = useNavigate()
  const [keyword, setKeyword] = useState('')

  const featured = services.filter((s) => s.featured && s.status === 'active').slice(0, 8)
  // 最新 8 条：任务单与职位混排，按发布时间倒序
  const latestTasks = [...tasks]
    .filter((t) => t.status === 'open')
    .sort((a, b) => +new Date(b.postedAt) - +new Date(a.postedAt))
    .slice(0, 8)

  /** 交给 Wade 做意图解析：带着这句话进对话页 */
  const submit = (preset?: string) => {
    const q = (preset ?? keyword).trim()
    if (!q) return
    navigate(`/ask?q=${encodeURIComponent(q)}`)
  }

  return (
    <>
      {/* ── 首屏 ── */}
      <section className="relative overflow-hidden border-b border-line mesh-blue">
        <div className="wrap grid items-stretch gap-14 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
          <div className="fade-up flex h-full flex-col">
            {/* 品牌名要保持 OPFree 大小写，所以不用 .eyebrow（它带 uppercase） */}
            <span className="inline-block text-[11.5px] font-bold tracking-[0.16em] text-brand-600">
              OPFree 在线社区
            </span>
            <h1 className="mt-5 text-[38px] font-black leading-[1.12] tracking-[-0.035em] text-ink-900 sm:text-[52px]">
              让天下没有
              <br />
              <span className="text-brand-600">闲置的人才</span>
            </h1>
            <p className="mt-5 max-w-[30rem] text-[15px] leading-[1.85] text-ink-400">
              我们致力于用互联网、AI 和 FinTech 技术，为全球 OPC／创业者提供外包任务交易、招聘求职、创业服务。
              帮助人才放大智力价值。
            </p>

            {/* 搜索：交给 Wade 做意图识别，提交后进对话页。
                深蓝卡：landing 时把视觉焦点压在「问一句就能开工」这个入口上 */}
            <div className="relative mt-7 flex max-w-[34rem] flex-1 flex-col justify-between overflow-hidden rounded-[16px] border border-white/12 bg-gradient-to-br from-brand-600 via-brand-600 to-brand-800 p-3.5 shadow-[0_30px_70px_-32px_rgba(2,42,103,0.78)]">
              {/* 右上角光晕，压住整块的重心 */}
              <div className="pointer-events-none absolute -right-12 -top-14 h-44 w-44 rounded-full bg-sky-400/25 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-flame-400/15 blur-3xl" />

              <div className="relative flex items-center gap-2 px-0.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[10.5px] font-black text-brand-700">
                  W
                </span>
                <span className="shrink-0 text-[12.5px] font-bold text-white">问问wade</span>
                <span className="min-w-0 truncate text-[11.5px] text-white/55">
                  接任务、找专家、创业？
                </span>
              </div>

              <div className="relative mt-3 flex items-end gap-2 rounded-[11px] border border-white bg-white p-1.5 pl-3 transition-colors focus-within:border-brand-200">
                <textarea
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      submit()
                    }
                  }}
                  rows={2}
                  placeholder="比如：做个品牌 VI，预算 1 万内，两周要"
                  className="min-h-[44px] flex-1 resize-none bg-transparent py-1.5 text-[13.5px] leading-[1.6] text-ink-900 placeholder:text-ink-300 focus:outline-none"
                />
                <button
                  onClick={() => submit()}
                  disabled={!keyword.trim()}
                  aria-label="问问wade"
                  className="mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] bg-brand-600 text-white transition-opacity hover:bg-brand-700 disabled:opacity-30"
                >
                  <ArrowUp size={16} />
                </button>
              </div>

              <div className="relative mt-2.5 flex flex-wrap gap-1.5 px-0.5">
                {['品牌 VI · 1 万内', 'React 前端 · 远程', 'SEO 长文 · 5000'].map((s) => (
                  <button
                    key={s}
                    onClick={() => submit(s)}
                    className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11.5px] text-white/70 transition-colors hover:border-white/35 hover:bg-white/15 hover:text-white"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 右栏 Banner 位：多条轮播，替代原 Our Core Value 面板（已迁入「关于我们」）。
              窄屏单栏时排到最前（先看图，再看文案与对话入口） */}
          <BannerCarousel
            banners={HOMEBANNERS}
            className="fade-up order-first h-full lg:order-none"
          />
        </div>
      </section>

      {/* ── 精选服务 ── */}
      <section className="border-b border-line bg-canvas/40">
        <div className="wrap py-14">
          <SectionHeading
            eyebrow="Curated services"
            title="本周精选服务"
            desc="按成交满意度、交付准时率与复购率综合排序，每周更新一次。"
            action={
              <ButtonLink to="/services" variant="secondary" size="sm">
                全部 {num(platformStats.services)} 项服务 <ArrowRight size={14} />
              </ButtonLink>
            }
          />
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((s) => (
              <ServiceCard key={s.id} service={s} seller={sellerOf(s.sellerId)} />
            ))}
          </div>
        </div>
      </section>

      {/* ── 外包任务单 ── */}
      <section className="border-b border-line">
        <div className="wrap py-14">
          <SectionHeading
            eyebrow="all jobs"
            eyebrowCase="none"
            title="正在招人的外包任务"
            desc="任务单公开发布，报价免费。投递时附上你最相关的两个案例，回复率会高很多。"
            action={
              <ButtonLink to="/tasks" variant="secondary" size="sm">
                工作大厅 <ArrowRight size={14} />
              </ButtonLink>
            }
          />
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {latestTasks.map((t) => (
              <TaskCard key={t.id} task={t} />
            ))}
          </div>
        </div>
      </section>

      {/* ── 认证会员 ── */}
      <section className="border-b border-line">
        <div className="wrap py-14">
          <SectionHeading
            eyebrow="Verified talents"
            title="实名核验的认证会员"
            desc="身份、收款账户与历史交付全部核验。评分只来自真实成交订单，不接受刷单。"
            action={
              <ButtonLink to="/talents" variant="secondary" size="sm">
                专家会员 <ArrowRight size={14} />
              </ButtonLink>
            }
          />
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {sellers.slice(0, 3).map((s) => (
              <SellerCard key={s.id} seller={s} />
            ))}
          </div>
        </div>
      </section>

      {/* ── 数据 ── */}
      <section className="border-b border-line bg-canvas/50">
        <div className="wrap py-14">
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="认证会员" value={num(platformStats.freelancers)} hint="覆盖 43 个国家与地区" icon={<Users size={16} />} tone="brand" />
            <Stat label="在售服务" value={num(platformStats.services)} hint="全部经过人工审核" icon={<Layers size={16} />} />
            <Stat label="本月在招外包" value={num(platformStats.tasksOpen)} hint="平均收到 9 份报价" icon={<Zap size={16} />} />
          </div>
        </div>
      </section>

      {/* ── 评价 ── */}
      <section className="border-b border-line">
        <div className="wrap py-14">
          <SectionHeading
            eyebrow="What clients say"
            title="真实成交后的评价"
            desc="以下评价均来自已完成订单，含金额与交付记录可查。"
          />
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {reviews.slice(0, 3).map((r) => (
              <Card key={r.id} className="flex flex-col p-5">
                <div className="flex items-center gap-2.5">
                  <Portrait name={r.author} size={34} />
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-bold text-ink-900">{r.author}</p>
                    <p className="text-[11px] text-ink-300">{r.authorCountry}</p>
                  </div>
                  <span className="ml-auto">
                    <Stars value={r.rating} />
                  </span>
                </div>
                <p className="mt-3.5 flex-1 text-[13px] leading-[1.75] text-ink-600">「{r.body}」</p>
                <p className="mt-3.5 border-t border-line-soft pt-3 text-[11.5px] text-ink-300">
                  {r.serviceTitle}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── 双轨入口（原首屏下方，移至真实评价之后） ── */}
      <section className="border-b border-line">
        <div className="wrap grid gap-4 py-12 md:grid-cols-2">
          <Link to="/services" className="group">
            <div className="relative h-full overflow-hidden rounded-[16px] border border-line bg-white p-6 transition-all hover:border-brand-200 hover:shadow-[0_16px_50px_-30px_rgba(2,42,103,0.18)]">
              <div className="flex items-start justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-brand-50 text-brand-600">
                  <Layers size={20} strokeWidth={1.8} />
                </span>
                <ArrowUpRight
                  size={18}
                  className="text-ink-300 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-600"
                />
              </div>
              <span className="mt-4 block text-[11px] font-bold uppercase tracking-[0.14em] text-brand-600">
                我要买服务
              </span>
              <h3 className="mt-2 text-[22px] font-extrabold tracking-tight text-ink-900">
                挑一个现成的服务包，直接下单
              </h3>
              <p className="mt-2 max-w-md text-[13.5px] leading-relaxed text-ink-400">
                价格、工期、交付物全部明码标价。适合边界清晰、想马上开工的任务单。
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-line-soft pt-4 text-[12px] text-ink-400">
                <span className="whitespace-nowrap">
                  <b className="text-[15px] text-ink-900">{num(platformStats.services)}</b> 项服务
                </span>
                <span className="whitespace-nowrap">
                  <b className="text-[15px] text-ink-900">{num(platformStats.freelancers)}</b> 位认证会员
                </span>
                <span className="whitespace-nowrap">
                  平均 <b className="text-[15px] text-ink-900">{platformStats.avgDelivery}</b> 天交付
                </span>
              </div>
            </div>
          </Link>

          <Link to="/tasks" className="group">
            <div className="relative h-full overflow-hidden rounded-[16px] border border-line bg-ink-900 p-6 text-white transition-all hover:shadow-[0_16px_50px_-30px_rgba(2,42,103,0.55)]">
              <div className="flex items-start justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-flame-400/15 text-flame-300">
                  <Zap size={20} strokeWidth={1.8} />
                </span>
                <ArrowUpRight
                  size={18}
                  className="text-white/40 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
                />
              </div>
              <span className="mt-4 block text-[11px] font-bold uppercase tracking-[0.14em] text-flame-300">
                我要发任务单
              </span>
              <h3 className="mt-2 text-[22px] font-extrabold tracking-tight text-white">
                发一条外包任务，等认证会员带方案报价
              </h3>
              <p className="mt-2 max-w-md text-[13.5px] leading-relaxed text-white/55">
                描述模糊、预算弹性大的任务单走这条。免费发布，收到报价后再决定要不要开工。
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-white/10 pt-4 text-[12px] text-white/50">
                <span className="whitespace-nowrap">
                  <b className="text-[15px] text-white">{num(platformStats.tasksOpen)}</b> 个在招
                </span>
                <span className="whitespace-nowrap">
                  平均 <b className="text-[15px] text-white">9</b> 份报价
                </span>
                <span className="whitespace-nowrap">
                  首份报价 <b className="text-[15px] text-white">4h</b> 内
                </span>
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* ── 底部 CTA ── */}
      <section className="mesh-blue">
        <div className="wrap py-20 text-center">
          <span className="eyebrow">Start in minutes</span>
          <h2 className="mx-auto mt-4 max-w-2xl text-[30px] font-black tracking-[-0.03em] text-ink-900 sm:text-[40px]">
            今天就把那件拖了三个月的事交出去
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[14.5px] leading-relaxed text-ink-400">
            发布任务单免费，报价免费，只有成交才收服务费。不满意可申请仲裁退款。
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <ButtonLink to="/publish" size="lg">
              发布任务单 <ArrowRight size={16} />
            </ButtonLink>
            <ButtonLink to="/services" variant="secondary" size="lg">
              先看看服务
            </ButtonLink>
          </div>
          <p className="mt-6 inline-flex items-center gap-4 text-[12px] text-ink-300">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-ok" /> 无需信用卡
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-ok" /> 3 分钟发布
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-ok" /> 不满意可退款
            </span>
          </p>
        </div>
      </section>

      {/* 底部常驻双入口条（复刻猪八戒 .home-ylc-fold）；留 80px 高避免压住页脚末行
          会员催办条优先级更高：它出现时这条不渲染，两条不叠在一起抢注意力 */}
      {!memberBar && (
        <>
          <div className="h-20" aria-hidden />
          <BottomPromoBar />
        </>
      )}
    </>
  )
}
