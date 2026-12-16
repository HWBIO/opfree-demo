import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, ShieldCheck } from 'lucide-react'
import { sellers } from '../lib/mock'
import { Card, ChannelHead, ChannelSearch, EmptyState, SectionHeading } from '../components/ui/primitives'
import { SellerCard } from '../components/shared/cards'
import { cn } from '../lib/utils'
import { usePageMeta } from '../lib/seo'

const filters = [
  { id: 'all', label: '全部' },
  { id: 'design', label: '设计' },
  { id: 'dev', label: '开发' },
  { id: 'ai', label: 'AI 与自动化' },
  { id: 'copy', label: '文案' },
  { id: 'video', label: '影音' },
  { id: 'growth', label: '增长' },
  { id: 'biz', label: '商业' },
]

const skillMap: Record<string, string[]> = {
  design: ['品牌', 'UI', 'Logo', '设计系统', '包装'],
  dev: ['React', 'Node', 'Python', 'TypeScript', 'API'],
  ai: ['LLM', 'RAG', 'n8n', '自动化'],
  copy: ['SEO', 'Copy', '翻译', '文案'],
  video: ['短视频', 'After Effects', '剪辑'],
  growth: ['Ads', 'CRO', '增长'],
  biz: ['BP', '财务', '咨询'],
}

export function Talents() {
  usePageMeta({
    title: '认证会员 · 青年OPC与Freelancer专家库 – OPFree',
    description:
      '实名核验的青年 OPC 与 Freelancer，覆盖设计、开发、AI、内容、营销与金融等技能。看作品集与真实成交评价，直接合作。',
    path: '/talents',
  })
  const [params, setParams] = useSearchParams()
  const [filter, setFilter] = useState('all')
  const q = params.get('q') ?? ''
  const [keyword, setKeyword] = useState(q)

  /** 回车 / 清除时把关键词固化进 URL，链接可分享 */
  function submitSearch(value: string) {
    const next = new URLSearchParams(params)
    if (value.trim()) next.set('q', value.trim())
    else next.delete('q')
    setParams(next)
  }

  const list = useMemo(() => {
    let l = [...sellers]
    if (filter !== 'all') {
      const keys = skillMap[filter] ?? []
      l = l.filter((s) => s.skills.some((k) => keys.some((key) => k.toLowerCase().includes(key.toLowerCase()))))
    }
    const kwRaw = keyword.trim() || q
    if (kwRaw) {
      const kw = kwRaw.toLowerCase()
      l = l.filter(
        (s) =>
          s.name.toLowerCase().includes(kw) ||
          s.title.toLowerCase().includes(kw) ||
          s.skills.some((k) => k.toLowerCase().includes(kw)),
      )
    }
    return l.sort((a, b) => b.rating - a.rating)
  }, [filter, q, keyword])

  return (
    <div className="bg-canvas/30">
      <div className="border-b border-line bg-white">
        <div className="wrap py-6 md:py-10">
          <ChannelHead
            eyebrow="Verified talents"
            title="专家会员"
            desc="实名核验的青年 OPC 与 Freelancer，覆盖设计、开发、AI、内容、营销与金融等技能。看作品集与真实成交评价，直接合作。"
            search={
              <ChannelSearch
                value={keyword}
                onChange={setKeyword}
                onSubmit={submitSearch}
                placeholder="按名字或技能搜索"
              />
            }
          />

          {/* 分类胶囊：与另两个频道一样落在标题行下方的独立一行 */}
          <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1">
            {filters.map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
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
        <div className="mb-5 flex items-center justify-between">
          <p className="text-[12.5px] text-ink-400">
            {list.length} 位认证会员 · 按评分排序
          </p>
          <p className="inline-flex items-center gap-1.5 text-[11.5px] text-ink-300">
            <ShieldCheck size={13} className="text-brand-500" /> 全部通过实名与收款账户核验
          </p>
        </div>

        {list.length === 0 ? (
          <EmptyState icon={<Search size={20} />} title="没有匹配的认证会员" desc="换个技能关键词试试，或发布外包任务让认证会员主动找你。" />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((s) => (
              <SellerCard key={s.id} seller={s} />
            ))}
          </div>
        )}

        <Card className="mt-8 flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div>
            <SectionHeading eyebrow="Join as a talent" title="你也是认证会员？" desc="上架服务、接外包报价，0 会员费 · 0 行政费 · 0 项目抽成（0 佣金）。" />
          </div>
          <Link
            to="/register"
            className="inline-flex h-11 shrink-0 items-center rounded-[8px] bg-brand-600 px-5 text-[13.5px] font-semibold text-white hover:bg-brand-700"
          >
            创建会员主页
          </Link>
        </Card>
      </div>
    </div>
  )
}
