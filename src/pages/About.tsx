import {
  ArrowRight,
  BadgeCheck,
  CircleDollarSign,
  Clock3,
  Gavel,
  HeartHandshake,
  Layers,
  Lock,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { BRAND, categories } from '../lib/mock'
import { useStore } from '../lib/store'
import { ButtonLink } from '../components/ui/Button'
import { VideoEmbed } from '../components/shared/VideoEmbed'
import { CategoryIcon } from '../components/shared/visuals'
import { Card, SectionHeading } from '../components/ui/primitives'
import { usePageMeta } from '../lib/seo'

const compare = [
  { dim: '定价方式', service: '认证会员上架三档套餐，价格固定', task: '发布方给预算区间，认证会员报价' },
  { dim: '适合场景', service: '边界清晰、可标准化交付', task: '描述模糊、预算弹性大、需方案沟通' },
  { dim: '决策速度', service: '可直接下单，最快当天开工', task: '需比较 3–10 份报价后选定' },
  { dim: '修改次数', service: '套餐内约定轮次', task: '按里程碑协议约定' },
  { dim: '平台佣金', service: '0%（不抽成）', task: '0%（不抽成）' },
]

/** 自首页首屏 Our Core Value 面板迁入 */
const coreValues = [
  {
    icon: Layers,
    title: '智力在线交易',
    desc: '供/需双方把服务标准化、定制化，社区负责双边验真，提高交易效率。',
  },
  {
    icon: ShieldCheck,
    title: '里程碑托管',
    desc: '款项先进平台托管，按阶段验收放款，谁也不用先赌对方的人品。',
  },
  {
    icon: Zap,
    title: '创业资源配置',
    desc: '从 OPC 主体设立、合规咨询、算力支持到融资发展，帮助创业者轻松上路。',
  },
  {
    icon: HeartHandshake,
    title: '管家陪跑交付',
    desc: '专属顾问推进事项、协调资源与归档成果。围绕企业阶段持续升级服务与资源连接。',
  },
]

const flow = [
  {
    icon: MessageSquare,
    title: '对齐范围',
    desc: '下单或中标前，双方在站内聊清交付物、验收标准、时间节点。所有沟通留痕，仲裁时作为依据。',
  },
  {
    icon: Lock,
    title: '资金托管',
    desc: '款项进入平台托管账户冻结，认证会员看到「已托管」才开始推进。任何一方都无法单方面提走。',
  },
  {
    icon: Clock3,
    title: '按里程碑交付',
    desc: '每个阶段交付后进入验收期（默认 5 天）。验收通过即放款该阶段金额，不通过退回修改。',
  },
  {
    icon: Gavel,
    title: '争议仲裁',
    desc: '双方无法达成一致时提交仲裁。平台依据沟通记录与交付物裁定，并出具处理结论。',
  },
]

const faqs = [
  {
    q: 'OPFree 怎么收费？',
    a: 'OPFree 实行 0 会员费 · 0 行政费 · 0 项目抽成（0 佣金）。注册、浏览、搜索、发布任务单、上架服务、投标报价与成交均不收取平台佣金，认证会员全额保留劳动报酬。平台侧不收取项目佣金，但支付、提现等环节产生的第三方通道成本真实存在，由用户按实际发生额承担，平台不代垫。',
  },
  {
    q: '资金托管是什么意思？钱什么时候到认证会员手里？',
    a: '买家付款后，钱进入平台的第三方托管账户，处于冻结状态。认证会员交付、买家验收通过后，该阶段金额才会解冻并结算给认证会员（T+1 到账）。若认证会员逾期未交付，买家可一键申请全额退款。',
  },
  {
    q: '交付不满意怎么办？',
    a: '先走套餐内约定的修改轮次。若仍无法达成一致，可在订单页发起争议。平台会调取站内沟通记录、交付物版本与验收标准进行裁定，通常支持部分退款或全额退款。',
  },
  {
    q: '平台会不会偏袒某一方？',
    a: '仲裁只看两样东西：你们事先约定的验收标准，以及实际交付物是否满足它。所以我们强烈建议在开工前把验收标准写清楚——这既是保护买家，也是保护认证会员。',
  },
  {
    q: '认证会员需要经过哪些核验？',
    a: '实名身份、收款账户、作品原创性三项核验。评分只来自真实成交订单，不接受刷单，也无法通过付费购买等级。新入驻的认证会员需要先通过 1 单观察期才能升级。',
  },
  {
    q: '支持哪些货币和结算方式？',
    a: '平台价格以美元为基准，支持 USD / CNY 双币展示。支付与提现可能由第三方支付机构或银行按实际成本收取通道费用，由用户承担，平台不代垫；具体可用方式与费率以结算页公示为准。',
  },
]

const steps = [
  { n: '01', title: '选购或发布', desc: '从明码标价的服务里挑，或直接发一条任务单。' },
  { n: '02', title: '对齐范围与预算', desc: '在站内聊清交付物、验收标准与时间，确认后自动生成合同条款。' },
  { n: '03', title: '托管并按里程碑交付', desc: '资金进入托管账户，按阶段验收，每一笔放款都有记录。' },
  { n: '04', title: '验收放款、互评', desc: '验收通过后 T+1 放款给认证会员，双方互评沉淀信用资产。' },
]

export function About() {
  usePageMeta({
    title: '关于OPFree：让本地人才，接全球项目',
    description:
      'OPFree 是面向青年 OPC（一人公司）与 Freelancer 的发展平台，立足湾港澳，链接内地与东盟，面向全球。了解平台规则、资金托管与 0 佣金收费。',
    path: '/about',
  })
  const { services } = useStore()

  return (
    <>
      <section className="border-b border-line mesh-blue">
        <div className="wrap grid items-center gap-8 py-9 md:gap-10 md:py-14 lg:grid-cols-[1.02fr_1fr] lg:py-16">
          <div>
            <div className="hidden md:block">
              <span className="eyebrow">About OPFree</span>
            </div>
            <h1 className="text-[24px] font-black leading-[1.2] tracking-[-0.03em] text-ink-900 md:mt-4 md:text-[42px] md:leading-[1.14] md:tracking-[-0.035em]">
              让本地人才，接全球项目
              <span className="mt-2 block text-[14px] font-bold leading-snug tracking-normal text-brand-700 md:mt-3 md:text-[18px]">
                青年 OPC × Freelancer 发展平台
              </span>
            </h1>
            <p className="mt-2 hidden max-w-2xl text-[15px] leading-[1.85] text-ink-400 md:mt-5 md:block">
              OPFree 是面向青年 OPC（一人公司）与 Freelancer 的在线社区与全球对接平台，立足湾港澳，链接内地与东盟，面向全球。
              我们把交易拆成「服务商品」与「外包任务」两种形态，共用同一套资金托管与争议仲裁，让你在「马上开工」和「先聊清楚」之间自由选择。
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink to="/services" size="lg">
                逛服务市场 <ArrowRight size={16} />
              </ButtonLink>
              <ButtonLink to="/publish" variant="secondary" size="lg">
                发布一条任务单
              </ButtonLink>
            </div>
          </div>

          {/* 视频位：配置见 lib/mock.ts 的 BRAND.aboutVideo */}
          {BRAND.aboutVideo.length > 0 && (
            <VideoEmbed
              videos={BRAND.aboutVideo}
              autoLoad
              caption="品牌片：两条交易路径怎么走"
              className="shadow-[0_18px_50px_-28px_rgba(2,42,103,0.45)]"
            />
          )}
        </div>
      </section>

      {/* 我们相信什么（自首页首屏 Our Core Value 面板迁入） */}
      <section className="border-b border-line">
        <div className="wrap py-14">
          <SectionHeading
            eyebrow="Our Core Value"
            title="OPC／创业者生态服务"
            desc="四件事构成我们做产品的判断标准：让智力可交易、让钱不裸奔、让资源可接入、让交付有人管。"
          />
          <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {coreValues.map((c) => (
              <Card key={c.title} className="p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-brand-50 text-brand-600">
                  <c.icon size={18} strokeWidth={1.8} />
                </span>
                <p className="mt-3.5 text-[14.5px] font-extrabold tracking-tight text-ink-900">
                  {c.title}
                </p>
                <p className="mt-1.5 text-[12.5px] leading-[1.75] text-ink-400">{c.desc}</p>
              </Card>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-[12px] border border-line bg-canvas/50 px-4 py-3 text-[12px] text-ink-500">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={13} className="text-brand-600" /> 资金第三方托管
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BadgeCheck size={13} className="text-brand-600" /> 认证会员实名核验
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock3 size={13} className="text-brand-600" /> 逾期自动退款
            </span>
          </div>
        </div>
      </section>

      {/* 双轨对比 */}
      <section className="border-b border-line bg-canvas/40">
        <div className="wrap py-14">
          <SectionHeading
            eyebrow="Two modes"
            title="选哪条路，取决于任务单清不清楚"
            desc="同一个任务单，两条路都能走通，但成本与速度不同。"
          />
          <Card className="mt-8 overflow-hidden">
            <div className="grid grid-cols-3 border-b border-line bg-canvas/60">
              <div className="px-5 py-3.5 text-[11.5px] font-bold uppercase tracking-[0.12em] text-ink-400">
                对比维度
              </div>
              <div className="border-x border-line px-5 py-3.5">
                <p className="text-[12.5px] font-extrabold text-brand-700">服务商品</p>
                <p className="text-[11px] text-ink-300">明码标价，直接下单</p>
              </div>
              <div className="px-5 py-3.5">
                <p className="text-[12.5px] font-extrabold text-ink-900">外包任务</p>
                <p className="text-[11px] text-ink-300">发任务单，等报价</p>
              </div>
            </div>
            {compare.map((row, i) => (
              <div
                key={row.dim}
                className={`grid grid-cols-3 ${i !== compare.length - 1 ? 'border-b border-line-soft' : ''}`}
              >
                <div className="px-5 py-4 text-[12.5px] font-semibold text-ink-700">{row.dim}</div>
                <div className="border-x border-line-soft px-5 py-4 text-[12.5px] text-ink-500">{row.service}</div>
                <div className="px-5 py-4 text-[12.5px] text-ink-500">{row.task}</div>
              </div>
            ))}
          </Card>
        </div>
      </section>

      {/* 托管流程 */}
      <section className="border-b border-line bg-ink-900 text-white">
        <div className="wrap py-14">
          <span className="eyebrow text-brand-300">Escrow flow</span>
          <h2 className="mt-4 text-[28px] font-extrabold tracking-tight text-white sm:text-[34px]">
            钱不会经过任何一方的手
          </h2>
          <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-white/55">
            这是外包交易最容易出事的环节。我们的做法很笨但有效：钱先冻在第三方账户，验收通过才动。
          </p>
          <div className="mt-10 grid gap-px overflow-hidden rounded-[16px] bg-white/10 md:grid-cols-2 lg:grid-cols-4">
            {flow.map((f, i) => (
              <div key={f.title} className="bg-ink-900 p-6">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-white/10 text-white">
                    <f.icon size={15} />
                  </span>
                  <span className="font-mono text-[11px] font-bold tracking-[0.18em] text-brand-400">
                    0{i + 1}
                  </span>
                </div>
                <p className="mt-3.5 text-[15px] font-extrabold text-white">{f.title}</p>
                <p className="mt-2 text-[12.5px] leading-relaxed text-white/50">{f.desc}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[12px] leading-relaxed text-ink-400">{BRAND.feeNote}</p>
        </div>
      </section>

      {/* 平台特色：官方介绍文档 P13「平台特色｜直接对接；自主合作」 */}
      <section className="border-b border-line bg-canvas/40">
        <div className="wrap py-14">
          <span className="eyebrow">Platform features</span>
          <h2 className="mt-3 text-[28px] font-black leading-[1.16] tracking-[-0.03em] text-ink-900 sm:text-[34px]">
            平台特色｜<span className="text-flame-400">直接对接；自主合作</span>
          </h2>
          <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-ink-400">
            企业与青年互动交流，全力支援青年 OPC／Freelancer 迅速发展。
          </p>

          {/* 三零承诺：橙 / 亮蓝 / 深蓝（对齐官方 P13） */}
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              {
                label: '会员费',
                hint: '零门槛加入青年发展社区',
                bg: 'bg-gradient-to-br from-flame-400 to-flame-500',
              },
              {
                label: '行政费',
                hint: '无隐藏线索费或杂项收费',
                bg: 'bg-gradient-to-br from-sky-400 to-sky-500',
              },
              {
                label: '项目抽成',
                hint: '青年全额保留自身劳动报酬',
                bg: 'bg-gradient-to-br from-brand-500 to-brand-700',
              },
            ].map((f) => (
              <div
                key={f.label}
                className={`relative overflow-hidden rounded-[16px] p-6 text-white shadow-[0_18px_40px_-26px_rgba(2,42,103,0.55)] ${f.bg}`}
              >
                <div className="pointer-events-none absolute -right-7 -top-9 h-28 w-28 rounded-full bg-white/10" />
                <div className="relative flex items-center gap-3">
                  <span className="text-[54px] font-black leading-none tracking-[-0.04em]">0</span>
                  <span className="text-[20px] font-extrabold tracking-tight">{f.label}</span>
                </div>
                <p className="relative mt-3 text-[12.5px] leading-relaxed text-white/85">{f.hint}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11.5px] leading-relaxed text-ink-400">{BRAND.feeNote}</p>

          <div className="mt-6 grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
            {/* 五大平台运作特色 */}
            <Card className="border-l-4 border-l-flame-400 p-6">
              <h3 className="text-[16px] font-extrabold text-ink-900">五大平台运作特色</h3>
              <ul className="mt-4 space-y-3">
                {[
                  '聚焦 OPC 创业青年与 Freelancer 群体',
                  '定期更新各地政策资讯与行业新闻',
                  '企业与青年直接联系，自主沟通及合作',
                  '平台提供人才与项目对接及全方位成长支援',
                  '联动多个商会、高校与企业合作伙伴共同建设',
                ].map((t) => (
                  <li key={t} className="flex items-start gap-2.5 text-[13px] leading-relaxed text-ink-600">
                    <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-flame-400" />
                    {t}
                  </li>
                ))}
              </ul>
            </Card>

            {/* 直接对接示意：企业需求方 ↔ 青年 OPC / Freelancer */}
            <Card className="relative overflow-hidden p-6">
              <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-flame-100/70 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-16 -left-12 h-44 w-44 rounded-full bg-sky-100/80 blur-2xl" />
              <div className="relative flex h-full flex-col justify-between gap-5">
                <div className="grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr]">
                  <div className="rounded-[12px] border border-brand-100 bg-brand-50/70 p-4">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-[12px] font-black text-white">
                      企
                    </span>
                    <p className="mt-3 text-[13.5px] font-extrabold text-ink-900">企业需求方</p>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-ink-400">
                      发布真实项目与岗位需求
                    </p>
                  </div>
                  <div className="flex items-center justify-center gap-1.5">
                    <span className="hidden h-px w-5 bg-gradient-to-r from-brand-200 to-flame-300 sm:block" />
                    <span className="rounded-full border border-flame-200 bg-white px-2.5 py-1 text-[11px] font-bold text-flame-500">
                      ↔
                    </span>
                    <span className="hidden h-px w-5 bg-gradient-to-r from-flame-300 to-brand-200 sm:block" />
                  </div>
                  <div className="rounded-[12px] border border-flame-100 bg-flame-50/70 p-4">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-flame-400 text-[12px] font-black text-white">
                      青
                    </span>
                    <p className="mt-3 text-[13.5px] font-extrabold text-ink-900">青年 OPC / Freelancer</p>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-ink-400">
                      直接沟通，自主合作与交付
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {['直接接触', '直接沟通', '自主合作'].map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-line bg-white px-3 py-1 text-[11.5px] font-semibold text-ink-500"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </Card>
          </div>

          {/* 底部承诺条 */}
          <div className="mt-6 flex flex-col items-start gap-3 rounded-[16px] border border-flame-200 bg-white px-6 py-4 md:flex-row md:items-center md:gap-5">
            <p className="shrink-0 text-[14px] font-extrabold text-ink-900">
              企业需求方 <span className="text-flame-400">↔</span> 青年 OPC / Freelancer
            </p>
            <span className="shrink-0 rounded-full bg-flame-400 px-4 py-1.5 text-[12px] font-bold text-white">
              直接接触 · 沟通 · 合作
            </span>
            <p className="text-[12px] leading-relaxed text-ink-400 md:ml-auto">
              平台设计承诺：以履约支援与服务基础，全力支援青年迅速发展。
            </p>
          </div>
        </div>
      </section>

      {/* 七个主赛道（自首页迁入） */}
      <section className="border-b border-line">
        <div className="wrap py-14">
          <SectionHeading
            eyebrow="Browse by category"
            title="七个主赛道，覆盖出海团队的常见外包任务单"
            desc="每个分类下的服务都由平台审核后上架，价格与交付物标准化呈现。"
            action={
              <ButtonLink to="/services" variant="secondary" size="sm">
                浏览全部服务 <ArrowRight size={14} />
              </ButtonLink>
            }
          />
          <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((c) => {
              const count = services.filter((s) => s.categoryId === c.id).length
              return (
                <Link
                  key={c.id}
                  to={`/services?cat=${c.id}`}
                  className="group rounded-[16px] border border-line bg-white p-5 transition-all hover:border-brand-200 hover:shadow-[0_12px_36px_-24px_rgba(2,42,103,0.18)]"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-[9px] bg-brand-50 text-brand-600">
                    <CategoryIcon categoryId={c.id} size={17} />
                  </span>
                  <p className="mt-3.5 text-[14.5px] font-bold text-ink-900 group-hover:text-brand-700">
                    {c.name}
                  </p>
                  <p className="mt-1 text-[12px] leading-relaxed text-ink-400">{c.desc}</p>
                  <p className="mt-3 flex items-center justify-between text-[11.5px] text-ink-300">
                    <span>{count} 项服务在售</span>
                    <ArrowRight size={13} className="opacity-0 transition-opacity group-hover:opacity-100" />
                  </p>
                </Link>
              )
            })}
            <Link
              to="/publish"
              className="group flex flex-col justify-between rounded-[16px] border border-dashed border-brand-200 bg-brand-50/50 p-5 transition-all hover:bg-brand-50"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-[9px] bg-white text-brand-600">
                <Sparkles size={17} />
              </span>
              <div>
                <p className="mt-3.5 text-[14.5px] font-bold text-brand-800">没找到对口的？</p>
                <p className="mt-1 text-[12px] leading-relaxed text-brand-700/70">
                  发一条外包任务，让认证会员来找你。
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 四步走完一笔交易（自首页迁入） */}
      <section className="border-b border-line bg-ink-900 text-white">
        <div className="wrap py-16">
          <div className="max-w-2xl">
            <span className="eyebrow text-brand-300">How it works</span>
            <h2 className="mt-4 text-[28px] font-extrabold tracking-tight text-white sm:text-[34px]">
              四步走完一笔交易，钱和货都有人兜底
            </h2>
            <p className="mt-3 text-[14.5px] leading-relaxed text-white/55">
              两种模式共用同一套托管与仲裁机制。区别只在于：服务商品是「先有价格再聊」，外包任务是「先聊清楚再定价」。
            </p>
          </div>
          <div className="mt-11 grid gap-px overflow-hidden rounded-[16px] bg-white/10 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((s) => (
              <div key={s.n} className="bg-ink-900 p-6">
                <span className="font-mono text-[12px] font-bold tracking-[0.2em] text-brand-400">
                  {s.n}
                </span>
                <p className="mt-3 text-[15px] font-extrabold text-white">{s.title}</p>
                <p className="mt-2 text-[12.5px] leading-relaxed text-white/50">{s.desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ButtonLink
              to="/publish"
              size="md"
              className="border border-white/20 bg-transparent text-white hover:bg-white/10"
            >
              发布第一条任务单
            </ButtonLink>
            <ButtonLink to="/services" variant="secondary" size="md" className="bg-white">
              先看看服务 <ArrowRight size={14} />
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-b border-line bg-canvas/40">
        <div className="wrap py-14">
          <SectionHeading eyebrow="FAQ" title="常见问题" />
          <div className="mt-8 grid gap-3 lg:grid-cols-2">
            {faqs.map((f) => (
              <Card key={f.q} className="p-5">
                <p className="flex items-start gap-2 text-[13.5px] font-bold text-ink-900">
                  <CircleDollarSign size={15} className="mt-[3px] shrink-0 text-brand-500" />
                  {f.q}
                </p>
                <p className="mt-2 pl-[23px] text-[12.5px] leading-[1.85] text-ink-500">{f.a}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mesh-blue">
        <div className="wrap py-16 text-center">
          <ShieldCheck size={26} className="mx-auto text-brand-600" />
          <h2 className="mt-4 text-[28px] font-black tracking-[-0.03em] text-ink-900">
            规则写清楚了，剩下的交给流程
          </h2>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <ButtonLink to="/publish" size="lg">
              发布任务单
            </ButtonLink>
            <ButtonLink to="/services" variant="secondary" size="lg">
              浏览服务
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  )
}
