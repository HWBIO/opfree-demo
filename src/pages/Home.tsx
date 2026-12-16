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
import { BRAND, reviews, sellers } from '../lib/mock'
import { usePageMeta } from '../lib/seo'
import { ButtonLink } from '../components/ui/Button'
import { Card, SectionHeading, Stars, Stat } from '../components/ui/primitives'
import { ServiceCard, SellerCard, TaskCard } from '../components/shared/cards'
import { Portrait } from '../components/shared/visuals'
import { BottomPromoBar } from '../components/shared/BottomPromoBar'
import { BannerCarousel } from '../components/shared/BannerCarousel'
import { HOMEBANNERS } from '../lib/banners'
import { useMemberBarState } from '../components/shared/MemberBar'

export function Home() {
  usePageMeta({
    title: 'OPFree 青年OPC×Freelancer发展平台｜让本地人才，接全球项目',
    description:
      'OPFree 是面向青年 OPC（一人公司）与 Freelancer 的全球对接平台，立足湾港澳、链接内地与东盟。0 会员费 · 0 行政费 · 0 项目抽成（0 佣金），提供跨境外包项目、远程全职/兼职实习、认证会员服务、创业政策资讯与活动，帮助本地人才接全球项目。',
    path: '/',
  })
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
      <section className="relative overflow-hidden border-b border-line mesh-hero">
        <div className="wrap grid items-stretch gap-14 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
          <div className="fade-up flex h-full flex-col">
            {/* 品牌名要保持 OPFree 大小写，所以不用 .eyebrow（它带 uppercase） */}
            <span className="inline-flex w-fit items-center rounded-full bg-flame-50 px-3.5 py-1.5 text-[11.5px] font-bold tracking-[0.14em] text-flame-500">
              OPFree 在线社区 · 全球对接
            </span>
            <h1 className="mt-5 text-[38px] font-black leading-[1.12] tracking-[-0.035em] text-brand-600 sm:text-[52px]">
              让本地人才，
              <br />
              <span className="text-flame-400">接全球项目</span>
            </h1>
            <span className="mt-5 flex items-center gap-1.5" aria-hidden="true">
              <span className="h-[3px] w-10 rounded-full bg-flame-400" />
              <span className="h-[3px] w-4 rounded-full bg-flame-300" />
              <span className="h-[3px] w-4 rounded-full bg-sky-400" />
            </span>
            <p className="mt-5 max-w-[30rem] text-[15px] leading-[1.85] text-ink-400">
              {BRAND.positioning}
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
                  找跨境项目、找认证会员、查创业政策？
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
        {/* 首屏下方信任条：三零承诺 + 托管 + 地域 */}
        <div className="border-t border-white/60 bg-white/55">
          <div className="wrap flex flex-wrap items-center gap-x-5 gap-y-2.5 py-3 text-[12px] text-ink-500">
            <span className="inline-flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-flame-400 px-3 py-1 text-[11.5px] font-bold text-white">
                0 会员费
              </span>
              <span className="rounded-full border border-flame-300 bg-white px-3 py-1 text-[11.5px] font-bold text-flame-500">
                0 行政费
              </span>
              <span className="rounded-full border border-sky-300 bg-white px-3 py-1 text-[11.5px] font-bold text-brand-600">
                0 项目抽成（0 佣金）
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-ok" /> 资金托管 · 验收放款
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-ok" /> 立足湾港澳 · 链接内地与东盟 · 面向全球
            </span>
          </div>
          <div className="wrap -mt-1 pb-3 text-[11px] leading-relaxed text-ink-400">
            {BRAND.feeNote}
          </div>
        </div>
      </section>

      {/* ── 精选服务 ── */}
      <section className="border-b border-line bg-canvas/40">
        <div className="wrap py-14">
          <SectionHeading
            eyebrow="Service marketplace"
            title="服务市场：明码标价的跨境专业服务"
            desc="设计、开发、AI、内容与营销等跨境服务，价格与交付物全部可查；0 会员费 · 0 行政费 · 0 项目抽成（0 佣金）。"
            action={
              <ButtonLink to="/services" variant="secondary" size="sm">
                进入服务市场 <ArrowRight size={14} />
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
            eyebrow="Work hall"
            title="工作大厅：跨境外包项目与远程机会"
            desc="汇集粤港澳大湾区、内地与东盟企业的真实外包项目、远程全职与兼职实习。免费发布、免费投标，中标不抽成。"
            action={
              <ButtonLink to="/tasks" variant="secondary" size="sm">
                进入工作大厅 <ArrowRight size={14} />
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
            title="专家会员：实名核验的青年 OPC 与 Freelancer"
            desc="身份、收款账户与历史交付全部核验。评分只来自真实成交订单，不接受刷单。"
            action={
              <ButtonLink to="/talents" variant="secondary" size="sm">
                查看专家会员 <ArrowRight size={14} />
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

      {/* ── 三零承诺（替代未核实的平台数字） ── */}
      <section className="border-b border-line bg-canvas/50">
        <div className="wrap py-14">
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="会员费" value="0" hint="注册、浏览、搜索不收会员费" icon={<Users size={16} />} tone="brand" />
            <Stat label="行政费" value="0" hint="发布任务单、上架服务不收行政费" icon={<Layers size={16} />} />
            <Stat label="项目抽成" value="0" hint="成交不抽佣，认证会员全额保留劳动报酬" icon={<Zap size={16} />} />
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
                <span className="whitespace-nowrap">明码标价</span>
                <span className="whitespace-nowrap">资金托管</span>
                <span className="whitespace-nowrap">验收放款</span>
                <span className="whitespace-nowrap">0 项目抽成</span>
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
                <span className="whitespace-nowrap">免费发布</span>
                <span className="whitespace-nowrap">免费报价</span>
                <span className="whitespace-nowrap">资金托管</span>
                <span className="whitespace-nowrap">中标不抽成</span>
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* ── 底部 CTA ── */}
      <section className="mesh-blue">
        <div className="wrap py-20 text-center">
          <span className="eyebrow">Join OPFree</span>
          <h2 className="mx-auto mt-4 max-w-2xl text-[30px] font-black tracking-[-0.03em] text-ink-900 sm:text-[40px]">
            现在，让第一个机会发生
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[14.5px] leading-relaxed text-ink-400">
            0 会员费 · 0 行政费 · 0 项目抽成（0 佣金）；发布任务单、上架服务、投标报价全部免费。资金托管、里程碑验收，不满意可申请仲裁。
          </p>
          <p className="mx-auto mt-2 max-w-xl text-[11.5px] leading-relaxed text-ink-400">
            {BRAND.feeNote}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <ButtonLink to="/publish" size="lg">
              发布任务单 <ArrowRight size={16} />
            </ButtonLink>
            <ButtonLink to="/register" variant="secondary" size="lg">
              成为认证会员
            </ButtonLink>
          </div>
          <p className="mt-6 inline-flex items-center gap-4 text-[12px] text-ink-300">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-ok" /> 0 会员费
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-ok" /> 0 项目抽成
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-ok" /> 资金托管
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
