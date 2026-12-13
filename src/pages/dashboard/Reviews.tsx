import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MessageSquare, Star, StarOff } from 'lucide-react'
import { useStore } from '../../lib/store'
import { reviews } from '../../lib/mock'
import { fmtDate, num } from '../../lib/utils'
import { Badge, Card, Progress, Stars, EmptyState } from '../../components/ui/primitives'
import { Button } from '../../components/ui/Button'
import { Portrait } from '../../components/shared/visuals'
import { Modal } from '../../components/ui/Modal'
import { Field, Textarea } from '../../components/ui/Field'
import { Tabs } from '../../components/ui/Tabs'

const dist = [
  { star: 5, count: 31 },
  { star: 4, count: 4 },
  { star: 3, count: 2 },
  { star: 2, count: 0 },
  { star: 1, count: 0 },
]

export function Reviews() {
  const { orders, currency } = useStore()
  const [tab, setTab] = useState('received')
  const [replyTo, setReplyTo] = useState<string | null>(null)
  const [reply, setReply] = useState('')

  const pending = orders.filter(
    (o) => o.status === 'completed' && !o.reviewDone,
  )

  return (
    <div className="space-y-5">
      <div>
        <div className="hidden md:block"><span className="eyebrow">Reviews</span></div>
        <h1 className="text-[20px] font-black tracking-[-0.03em] text-ink-900 md:mt-2.5 md:text-[24px]">评价管理</h1>
        <p className="mt-1.5 hidden text-[12.5px] text-ink-400 md:block">
          评分只来自真实成交订单，不可删除、不可刷单。回复差评比删差评更有效。
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
        <Card className="p-5">
          <div className="flex items-end gap-3">
            <p className="text-[42px] font-black leading-none tracking-tight text-ink-900">4.9</p>
            <div className="pb-1">
              <Stars value={4.9} size={14} />
              <p className="mt-1 text-[11px] text-ink-400">{num(37)} 条评价</p>
            </div>
          </div>
          <div className="mt-4 space-y-1.5">
            {dist.map((d) => (
              <div key={d.star} className="flex items-center gap-2">
                <span className="w-3 text-[11px] text-ink-400">{d.star}</span>
                <Star size={10} className="fill-[#F36D34] text-[#F36D34]" />
                <Progress value={(d.count / 37) * 100} className="flex-1" />
                <span className="w-5 text-right text-[10.5px] text-ink-300">{d.count}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-2 border-t border-line-soft pt-4">
            {[
              ['交付质量', 5.0],
              ['沟通顺畅', 4.9],
              ['按时交付', 4.9],
              ['性价比', 4.6],
            ].map(([l, v]) => (
              <div key={String(l)} className="flex items-center justify-between text-[11.5px]">
                <span className="text-ink-400">{l}</span>
                <span className="font-bold text-ink-900">{Number(v).toFixed(1)}</span>
              </div>
            ))}
          </div>
        </Card>

        <div>
          <Tabs
            items={[
              { id: 'received', label: '收到的评价', count: reviews.length },
              { id: 'pending', label: '待我评价', count: pending.length },
            ]}
            value={tab}
            onChange={setTab}
            className="mb-4"
          />

          {tab === 'received' && (
            <div className="space-y-3">
              {reviews.map((r) => (
                <Card key={r.id} className="p-5">
                  <div className="flex items-center gap-2.5">
                    <Portrait name={r.author} size={34} />
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-bold text-ink-900">{r.author}</p>
                      <p className="text-[10.5px] text-ink-300">{r.authorCountry}</p>
                    </div>
                    <span className="ml-auto flex items-center gap-2">
                      <Stars value={r.rating} />
                      <span className="text-[10.5px] text-ink-300">{fmtDate(r.date)}</span>
                    </span>
                  </div>
                  <p className="mt-2.5 text-[12.5px] leading-[1.8] text-ink-600">{r.body}</p>
                  <p className="mt-2 text-[10.5px] text-ink-300">订单：{r.serviceTitle}</p>
                  {r.sellerReply ? (
                    <div className="mt-2.5 rounded-[8px] bg-canvas/70 px-3 py-2.5">
                      <p className="text-[10.5px] font-bold text-ink-700">你的回复</p>
                      <p className="mt-1 text-[11.5px] leading-relaxed text-ink-500">{r.sellerReply}</p>
                    </div>
                  ) : r.rating < 5 ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      className="mt-3"
                      onClick={() => setReplyTo(r.id)}
                    >
                      <MessageSquare size={13} /> 回复这条评价
                    </Button>
                  ) : null}
                </Card>
              ))}
            </div>
          )}

          {tab === 'pending' && (
            <div className="space-y-3">
              {pending.length === 0 ? (
                <EmptyState
                  icon={<StarOff size={20} />}
                  title="没有待评价的订单"
                  desc="订单完成后的 14 天内可以评价，超过会自动关闭评价入口。"
                />
              ) : (
                pending.map((o) => (
                  <Card key={o.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-bold text-ink-900">{o.title}</p>
                      <p className="mt-1 text-[11px] text-ink-400">
                        {o.code} · 完成于 {fmtDate(o.dueAt)} · {currency === 'USD' ? `$${o.amount}` : `¥${o.amount}`}
                      </p>
                    </div>
                    <Link
                      to={`/dashboard/orders/${o.id}`}
                      className="inline-flex h-9 shrink-0 items-center rounded-[8px] bg-brand-600 px-3.5 text-[12px] font-semibold text-white hover:bg-brand-700"
                    >
                      去评价
                    </Link>
                  </Card>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      <Modal
        open={!!replyTo}
        onClose={() => setReplyTo(null)}
        title="回复评价"
        desc="公开回复会显示在评价下方。就事论事比情绪化回应更可信。"
        footer={
          <>
            <Button variant="ghost" onClick={() => setReplyTo(null)}>
              取消
            </Button>
            <Button
              onClick={() => {
                setReplyTo(null)
                setReply('')
              }}
            >
              发布回复
            </Button>
          </>
        }
      >
        <Field label="回复内容" required>
          <Textarea
            rows={4}
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            placeholder="例如：时间线确实晚了 4 天，原因是我们低估了数据脏乱程度。现在我会在开工前加一次数据可读性检查。"
          />
        </Field>
        <p className="mt-3 flex items-start gap-1.5 text-[11px] leading-relaxed text-ink-300">
          <Badge tone="neutral">提示</Badge>
          承认问题 + 说明改进了什么，是差评回复里转化率最高的写法。
        </p>
      </Modal>
    </div>
  )
}
