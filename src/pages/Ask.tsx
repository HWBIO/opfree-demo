import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowUp, CornerDownLeft, Sparkles, Star } from 'lucide-react'
import { useStore } from '../lib/store'
import { sellers as allSellers } from '../lib/mock'
import { askWade, type WadeAnswer } from '../lib/wade'
import { categoryName } from '../components/shared/visuals'
import { money, num, workHref, workTypeLabel } from '../lib/utils'
import type { Seller, Service, Task } from '../lib/types'

type Turn =
  | { id: number; role: 'user'; text: string }
  | { id: number; role: 'wade'; answer: WadeAnswer }

let seq = 0
const nextId = () => ++seq

/* ── 服务结果行 ── */
function ServiceRow({ service, currency }: { service: Service; currency: 'USD' | 'CNY' }) {
  return (
    <Link
      to={`/services/${service.id}`}
      className="flex items-center gap-3 rounded-[10px] border border-line bg-white px-3 py-2.5 transition-colors hover:border-brand-200 hover:bg-brand-50/30"
    >
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13.5px] font-semibold text-ink-900">{service.title}</p>
        <p className="mt-0.5 truncate text-[11.5px] text-ink-400">
          {categoryName(service.categoryId)} · {service.deliveryDays} 天交付 · {num(service.orders)} 单成交
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-[13px] font-bold text-ink-900">{money(service.price, currency)}</p>
        <p className="mt-0.5 inline-flex items-center gap-0.5 text-[11px] text-ink-400">
          <Star size={10} className="fill-brand-600 text-brand-600" />
          {service.rating.toFixed(1)}
        </p>
      </div>
    </Link>
  )
}

/* ── 任务结果行 ── */
function TaskRow({ task, currency }: { task: Task; currency: 'USD' | 'CNY' }) {
  const isJob = task.kind === 'job'
  return (
    <Link
      to={workHref(task)}
      className="flex items-center gap-3 rounded-[10px] border border-line bg-white px-3 py-2.5 transition-colors hover:border-brand-200 hover:bg-brand-50/30"
    >
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13.5px] font-semibold text-ink-900">{task.title}</p>
        <p className="mt-0.5 truncate text-[11.5px] text-ink-400">
          {categoryName(task.categoryId)} ·{' '}
          {isJob
            ? `${task.city} · ${task.employerName}`
            : `${task.duration} · ${task.proposals} 人已投标`}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="text-[13px] font-bold text-ink-900">
          {isJob && task.salaryText
            ? task.salaryText
            : `${money(task.budgetMin, currency)} – ${money(task.budgetMax, currency)}`}
        </p>
        <p className="mt-0.5 text-[11px] text-ink-400">
          {isJob ? workTypeLabel(task) : task.urgent ? '加急' : '外包中'}
        </p>
      </div>
    </Link>
  )
}

/* ── 人才结果行 ── */
function TalentRow({ seller }: { seller: Seller }) {
  return (
    <Link
      to={`/u/${seller.username}`}
      className="flex items-center gap-3 rounded-[10px] border border-line bg-white px-3 py-2.5 transition-colors hover:border-brand-200 hover:bg-brand-50/30"
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[12px] font-bold text-brand-600">
        {seller.name.slice(0, 1)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13.5px] font-semibold text-ink-900">
          {seller.name}
          <span className="ml-1.5 text-[11.5px] font-normal text-ink-400">{seller.level}</span>
        </p>
        <p className="mt-0.5 truncate text-[11.5px] text-ink-400">
          {seller.title} · {seller.skills.slice(0, 2).join(' / ')}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="inline-flex items-center gap-0.5 text-[12.5px] font-semibold text-ink-900">
          <Star size={10} className="fill-brand-600 text-brand-600" />
          {seller.rating.toFixed(1)}
        </p>
        <p className="mt-0.5 text-[11px] text-ink-400">{seller.completed} 单</p>
      </div>
    </Link>
  )
}

/* ── Wade 的回复气泡 ── */
function WadeBubble({
  answer,
  onSuggestion,
  currency,
}: {
  answer: WadeAnswer
  onSuggestion: (q: string) => void
  currency: 'USD' | 'CNY'
}) {
  const total = answer.services.length + answer.tasks.length + answer.talents.length

  return (
    <div className="flex gap-3">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-[13px] font-black text-white">
        W
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[14px] leading-[1.8] text-ink-900">{answer.reply}</p>

        {/* 理解标签 */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-300">
            理解
          </span>
          {answer.chips.map((c) => (
            <span
              key={c}
              className="rounded-full border border-brand-100 bg-brand-50 px-2.5 py-1 text-[11.5px] font-medium text-brand-600"
            >
              {c}
            </span>
          ))}
        </div>

        {/* 结果 */}
        {total > 0 && (
          <div className="mt-4 space-y-2">
            {answer.services.length > 0 && (
              <>
                <p className="text-[11.5px] font-semibold text-ink-400">
                  服务 · {answer.services.length} 个
                </p>
                {answer.services.map((s) => (
                  <ServiceRow key={s.id} service={s} currency={currency} />
                ))}
                {answer.services.length >= 6 && (
                  <Link
                    to="/services"
                    className="inline-flex items-center gap-1 pt-0.5 text-[12px] font-semibold text-brand-600 hover:underline"
                  >
                    去服务市场看全部 →
                  </Link>
                )}
              </>
            )}

            {answer.tasks.length > 0 && (
              <>
                <p className="pt-1 text-[11.5px] font-semibold text-ink-400">
                  工作 · {answer.tasks.length} 个
                </p>
                {answer.tasks.map((t) => (
                  <TaskRow key={t.id} task={t} currency={currency} />
                ))}
              </>
            )}

            {answer.talents.length > 0 && (
              <>
                <p className="pt-1 text-[11.5px] font-semibold text-ink-400">
                  人才 · {answer.talents.length} 位
                </p>
                {answer.talents.map((s) => (
                  <TalentRow key={s.id} seller={s} />
                ))}
              </>
            )}
          </div>
        )}

        {/* 追问建议 */}
        {answer.suggestions.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {answer.suggestions.map((s) => (
              <button
                key={s}
                onClick={() => onSuggestion(s)}
                className="rounded-full border border-line bg-white px-3 py-1.5 text-[12px] text-ink-500 transition-colors hover:border-brand-200 hover:text-brand-600"
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export function Ask() {
  const [params, setParams] = useSearchParams()
  const { services, tasks, currency } = useStore()
  const [turns, setTurns] = useState<Turn[]>([])
  const [value, setValue] = useState('')
  const [typing, setTyping] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const firedRef = useRef(false)

  const data = useMemo(
    () => ({ services, tasks, sellers: allSellers }),
    [services, tasks],
  )

  /** 提问：把上一两轮拼进来，让「两周内」这类短句也能延续上面的分类 */
  const submit = (raw: string) => {
    const q = raw.trim()
    if (!q) return
    setValue('')
    setTyping(true)
    setTurns((prev) => [...prev, { id: nextId(), role: 'user', text: q }])
    window.setTimeout(() => {
      setTurns((prev) => {
        const history = prev.filter((t) => t.role === 'user').map((t) => (t as { text: string }).text)
        const merged = history.slice(-2).join(' ')
        return [...prev, { id: nextId(), role: 'wade', answer: askWade(merged, data) }]
      })
      setTyping(false)
    }, 520)
  }

  /* 首次进入：把 URL 里的 q 作为第一问 */
  useEffect(() => {
    if (firedRef.current) return
    const q = params.get('q')
    if (!q) return
    firedRef.current = true
    setTyping(true)
    setTurns([{ id: nextId(), role: 'user', text: q }])
    window.setTimeout(() => {
      setTurns((prev) => [...prev, { id: nextId(), role: 'wade', answer: askWade(q, data) }])
      setTyping(false)
    }, 620)
  }, [params, data])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [turns, typing])

  const empty = turns.length === 0 && !typing

  return (
    <div className="min-h-[calc(100vh-64px)] bg-canvas/40">
      {/* 顶栏 */}
      <div className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-[860px] items-center gap-3 px-5 py-3.5">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-ink-400 transition-colors hover:text-ink-900"
          >
            <ArrowLeft size={14} /> 返回
          </Link>
          <span className="h-4 w-px bg-line" />
          <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-ink-900">
            <Sparkles size={14} className="text-brand-600" /> Wade
          </span>
          <span className="text-[12px] text-ink-400">说任务单，我来找</span>
        </div>
      </div>

      {/* 消息流 */}
      <div className="mx-auto max-w-[860px] px-5 pb-40 pt-8">
        {empty && (
          <div className="pt-10">
            <h1 className="text-[26px] font-black tracking-tight text-ink-900">
              你要解决什么问题？
            </h1>
            <p className="mt-3 max-w-[38rem] text-[14px] leading-[1.85] text-ink-400">
              用一句话说清楚就行，比如「做个品牌 VI，预算 1 万内，两周要」。我会理解你的意图，
              从服务、任务、人才里挑出最接近的，再让你往下筛。
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {[
                '做个品牌 VI，预算 1 万内，两周要',
                '找 React 前端开发，远程，急',
                '预算 5000 以内，能做 SEO 长文的',
                '我想接单赚钱',
              ].map((s) => (
                <button
                  key={s}
                  onClick={() => submit(s)}
                  className="rounded-full border border-line bg-white px-3.5 py-2 text-[12.5px] text-ink-500 transition-colors hover:border-brand-200 hover:text-brand-600"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-7">
          {turns.map((t) =>
            t.role === 'user' ? (
              <div key={t.id} className="flex justify-end">
                <div className="max-w-[80%] rounded-[14px] rounded-br-[4px] bg-brand-600 px-4 py-2.5 text-[13.5px] leading-[1.7] text-white">
                  {t.text}
                </div>
              </div>
            ) : (
              <WadeBubble key={t.id} answer={t.answer} onSuggestion={submit} currency={currency} />
            ),
          )}

          {typing && (
            <div className="flex gap-3">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-[13px] font-black text-white">
                W
              </span>
              <div className="flex items-center gap-1 pt-3">
                {[0, 150, 300].map((d) => (
                  <span
                    key={d}
                    className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-300"
                    style={{ animationDelay: `${d}ms` }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        <div ref={bottomRef} />
      </div>

      {/* 输入区 */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-[860px] px-5 py-3.5">
          <div className="flex items-end gap-2 rounded-[14px] border border-line bg-white p-2 pl-4 shadow-[0_10px_36px_-24px_rgba(11,18,32,0.28)] focus-within:border-brand-200">
            <textarea
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  submit(value)
                }
              }}
              rows={1}
              placeholder="继续说，比如「预算再低一点」或「只要两周内的」"
              className="max-h-28 min-h-[24px] flex-1 resize-none bg-transparent py-2 text-[13.5px] leading-[1.6] text-ink-900 placeholder:text-ink-300 focus:outline-none"
            />
            <button
              onClick={() => submit(value)}
              disabled={!value.trim()}
              aria-label="发送"
              className="mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] bg-brand-600 text-white transition-opacity disabled:opacity-30"
            >
              <ArrowUp size={16} />
            </button>
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-[11px] text-ink-300">
            <CornerDownLeft size={11} /> Enter 发送 · Shift + Enter 换行 · 当前为本地意图解析（纯前端，未接模型）
          </p>
          {params.get('q') && (
            <button
              onClick={() => {
                setTurns([])
                setParams({})
              }}
              className="mt-1 text-[11px] text-ink-300 underline-offset-2 hover:text-ink-500 hover:underline"
            >
              清空对话
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
