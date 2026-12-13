import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Paperclip, Search, Send, Smile } from 'lucide-react'
import { useStore } from '../../lib/store'
import { cn, timeAgo } from '../../lib/utils'
import { Badge, Card, EmptyState } from '../../components/ui/primitives'
import { Button } from '../../components/ui/Button'
import { Portrait } from '../../components/shared/visuals'

export function Messages() {
  const { conversations, sendMessage, markConversationRead } = useStore()
  const [activeId, setActiveId] = useState(conversations[0]?.id ?? '')
  const [draft, setDraft] = useState('')
  const [q, setQ] = useState('')
  const endRef = useRef<HTMLDivElement>(null)

  const active = conversations.find((c) => c.id === activeId)
  const list = conversations.filter(
    (c) =>
      !q ||
      c.peerName.toLowerCase().includes(q.toLowerCase()) ||
      c.messages.some((m) => m.text.toLowerCase().includes(q.toLowerCase())),
  )

  useEffect(() => {
    if (active && active.unread > 0) markConversationRead(active.id)
  }, [active, markConversationRead])

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [active?.messages.length, activeId])

  const send = () => {
    if (!draft.trim() || !active) return
    sendMessage(active.id, draft.trim())
    setDraft('')
  }

  return (
    <div className="space-y-5">
      <div>
        <div className="hidden md:block"><span className="eyebrow">Messages</span></div>
        <h1 className="text-[20px] font-black tracking-[-0.03em] text-ink-900 md:mt-2.5 md:text-[24px]">站内消息</h1>
        <p className="mt-1.5 hidden text-[12.5px] text-ink-400 md:block">
          所有沟通留痕，争议仲裁时作为依据。请不要把沟通搬到站外。
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="grid min-h-[560px] lg:grid-cols-[300px_1fr]">
          {/* 列表 */}
          <div className="border-b border-line lg:border-b-0 lg:border-r">
            <div className="border-b border-line p-3">
              <div className="relative">
                <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-300" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="搜索会话"
                  className="h-9 w-full rounded-[7px] border border-line bg-canvas/50 pl-8 pr-2 text-[12.5px] focus:border-brand-500 focus:outline-none"
                />
              </div>
            </div>
            <div className="max-h-[520px] overflow-y-auto p-1.5">
              {list.length === 0 && (
                <p className="px-3 py-8 text-center text-[12px] text-ink-300">没有匹配的会话</p>
              )}
              {list.map((c) => {
                const last = c.messages[c.messages.length - 1]
                return (
                  <button
                    key={c.id}
                    onClick={() => setActiveId(c.id)}
                    className={cn(
                      'flex w-full items-start gap-2.5 rounded-[9px] p-2.5 text-left transition-colors',
                      activeId === c.id ? 'bg-brand-50' : 'hover:bg-line-soft',
                    )}
                  >
                    <Portrait name={c.peerName} size={36} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-[12.5px] font-bold text-ink-900">{c.peerName}</p>
                        {c.unread > 0 && (
                          <span className="ml-auto shrink-0 rounded-full bg-brand-600 px-1.5 text-[10px] font-bold text-white">
                            {c.unread}
                          </span>
                        )}
                      </div>
                      <p className="truncate text-[11px] text-ink-400">{last?.text}</p>
                      <p className="mt-0.5 text-[10px] text-ink-300">{timeAgo(last?.at ?? '')}</p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 会话 */}
          {active ? (
            <div className="flex min-h-[560px] flex-col">
              <div className="flex items-center gap-3 border-b border-line px-4 py-3">
                <Portrait name={active.peerName} size={34} />
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-bold text-ink-900">{active.peerName}</p>
                  <p className="truncate text-[11px] text-ink-400">{active.peerTitle}</p>
                </div>
                {active.orderCode && (
                  <Link
                    to="/dashboard/orders"
                    className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-canvas px-2.5 py-1 text-[10.5px] font-semibold text-ink-600 hover:bg-brand-50 hover:text-brand-700"
                  >
                    关联订单 <span className="font-mono">{active.orderCode}</span>
                  </Link>
                )}
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto bg-canvas/40 p-4">
                {active.messages.map((m) => (
                  <div
                    key={m.id}
                    className={cn('flex gap-2.5', m.from === 'me' ? 'justify-end' : 'justify-start')}
                  >
                    {m.from === 'them' && <Portrait name={active.peerName} size={28} />}
                    <div className={cn('max-w-[74%]', m.from === 'me' && 'items-end')}>
                      <div
                        className={cn(
                          'rounded-[12px] px-3.5 py-2.5 text-[12.5px] leading-relaxed',
                          m.from === 'me'
                            ? 'rounded-br-[4px] bg-brand-600 text-white'
                            : 'rounded-bl-[4px] border border-line bg-white text-ink-700',
                        )}
                      >
                        {m.text}
                        {m.attachment && (
                          <div
                            className={cn(
                              'mt-2 flex items-center gap-2 rounded-[7px] px-2.5 py-2 text-[11px]',
                              m.from === 'me' ? 'bg-white/15' : 'bg-canvas',
                            )}
                          >
                            <Paperclip size={12} /> {m.attachment}
                          </div>
                        )}
                      </div>
                      <p
                        className={cn(
                          'mt-1 text-[10px] text-ink-300',
                          m.from === 'me' ? 'text-right' : 'text-left',
                        )}
                      >
                        {timeAgo(m.at)}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={endRef} />
              </div>

              <div className="border-t border-line p-3">
                <div className="flex items-end gap-2">
                  <button className="rounded-[7px] p-2 text-ink-300 hover:bg-line-soft hover:text-ink-700" title="附件">
                    <Paperclip size={16} />
                  </button>
                  <button className="rounded-[7px] p-2 text-ink-300 hover:bg-line-soft hover:text-ink-700" title="表情">
                    <Smile size={16} />
                  </button>
                  <textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault()
                        send()
                      }
                    }}
                    rows={1}
                    placeholder="输入消息，Enter 发送，Shift + Enter 换行"
                    className="max-h-28 min-h-10 flex-1 resize-none rounded-[8px] border border-line px-3 py-2.5 text-[12.5px] focus:border-brand-500 focus:outline-none focus:ring-3 focus:ring-brand-100"
                  />
                  <Button size="md" onClick={send} disabled={!draft.trim()}>
                    <Send size={14} />
                  </Button>
                </div>
                <p className="mt-2 flex items-center gap-1.5 pl-1 text-[10.5px] text-ink-300">
                  <Badge tone="neutral">留痕</Badge>
                  站内沟通记录可作为仲裁依据，站外承诺不受保护
                </p>
              </div>
            </div>
          ) : (
            <EmptyState icon={<Send size={18} />} title="选择左侧会话开始沟通" />
          )}
        </div>
      </Card>
    </div>
  )
}
