import { useMemo, useState } from 'react'
import { CalendarDays } from 'lucide-react'
import { events } from '../lib/mock'
import { ChannelHead, EmptyState } from '../components/ui/primitives'
import { EventCard } from '../components/shared/cards'
import { cn } from '../lib/utils'
import { usePageMeta } from '../lib/seo'

const filters = [
  { id: 'all', label: '全部' },
  { id: 'open', label: '报名中' },
  { id: 'closed', label: '报名已结束' },
] as const

type FilterId = (typeof filters)[number]['id']

export function Events() {
  usePageMeta({
    title: '粤港澳大湾区创业活动与创业比赛 – OPFree',
    description:
      '跨境创业比赛、AI 实训营、城市开放日、企业需求对接会与青年社群。连接导师、企业与同路人。',
    path: '/events',
  })
  const [filter, setFilter] = useState<FilterId>('all')

  const list = useMemo(() => {
    // 全量按报名截止时间倒序（晚截止的在前，已结束的自然落在末尾），筛选只做过滤不改顺序
    const sorted = [...events].sort(
      (a, b) => +new Date(b.signupEndAt) - +new Date(a.signupEndAt),
    )
    if (filter === 'open') return sorted.filter((e) => e.status === 'open')
    if (filter === 'closed') return sorted.filter((e) => e.status !== 'open')
    return sorted
  }, [filter])

  return (
    <div className="bg-canvas/30">
      {/* 页头：与专家会员、服务市场保持同一句式（白色带 + 小号大写 eyebrow + 标题下分类胶囊） */}
      <div className="border-b border-line bg-white">
        <div className="wrap py-6 md:py-10">
          <ChannelHead
            eyebrow="Event"
            title="参加活动"
            desc="跨境创业比赛、AI 实训营、城市开放日、企业需求对接会与青年社群。连接导师、企业与同路人。"
          />

          {/* 分类胶囊：与专家会员一致的筛选组合 */}
          <div className="no-scrollbar mt-7 flex gap-2 overflow-x-auto pb-1">
            {filters.map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                aria-pressed={filter === f.id}
                className={cn(
                  'shrink-0 rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors',
                  filter === f.id
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-line bg-white text-ink-500 hover:border-brand-200',
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="wrap py-8">
        <p className="mb-5 text-[12.5px] text-ink-400">共 {list.length} 场活动</p>

        {list.length === 0 ? (
          <EmptyState
            icon={<CalendarDays size={20} />}
            title="这个分类下暂时没有活动"
            desc="换个筛选看看，或者等下一期排期上线。"
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {list.map((e) => (
              <EventCard key={e.id} event={e} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
