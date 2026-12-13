import { useState } from 'react'
import { GripVertical, ImagePlus, Pencil, Plus, Trash2 } from 'lucide-react'
import { useStore } from '../../lib/store'
import { categories } from '../../lib/mock'
import { cn } from '../../lib/utils'
import { Button } from '../../components/ui/Button'
import { Badge, Card, EmptyState } from '../../components/ui/primitives'
import { ServiceCover } from '../../components/shared/visuals'
import { Modal } from '../../components/ui/Modal'
import { Field, Input, Select, Textarea } from '../../components/ui/Field'
import type { CoverTone } from '../../lib/types'

interface Item {
  id: string
  title: string
  cat: string
  year: string
  tone: CoverTone
  note: string
  visible: boolean
}

const initial: Item[] = [
  { id: 'p1', title: 'NORDVIK 户外装备品牌重塑', cat: 'design', year: '2025', tone: 'ink', note: '品牌策略 + 完整 Vi，投放后月转化提升 22%', visible: true },
  { id: 'p2', title: 'Roam Coffee 电商视觉体系', cat: 'design', year: '2025', tone: 'blue', note: '包装 + 主图 + 详情页，6 个月翻单 3 次', visible: true },
  { id: 'p3', title: 'Arcline SaaS 品牌升级', cat: 'growth', year: '2024', tone: 'slate', note: '含投放素材系统，CPC 下降 18%', visible: true },
  { id: 'p4', title: 'Nestwell 家居包装线', cat: 'design', year: '2024', tone: 'sky', note: '12 SKU 统一视觉语言', visible: false },
]

const tones: CoverTone[] = ['blue', 'ink', 'sky', 'slate', 'indigo', 'steel']

export function Portfolio() {
  const { user } = useStore()
  const [items, setItems] = useState<Item[]>(initial)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Item | null>(null)
  const [drag, setDrag] = useState<string | null>(null)

  const openNew = () => {
    setEditing({ id: `p${Date.now()}`, title: '', cat: 'design', year: '2025', tone: 'blue', note: '', visible: true })
    setOpen(true)
  }

  const save = () => {
    if (!editing) return
    setItems((prev) => {
      const exists = prev.some((p) => p.id === editing.id)
      return exists ? prev.map((p) => (p.id === editing.id ? editing : p)) : [...prev, editing]
    })
    setOpen(false)
  }

  const move = (target: string) => {
    if (!drag || drag === target) return
    setItems((prev) => {
      const from = prev.findIndex((p) => p.id === drag)
      const to = prev.findIndex((p) => p.id === target)
      const next = [...prev]
      const [moved] = next.splice(from, 1)
      next.splice(to, 0, moved)
      return next
    })
    setDrag(null)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="hidden md:block"><span className="eyebrow">Portfolio</span></div>
          <h1 className="text-[20px] font-black tracking-[-0.03em] text-ink-900 md:mt-2.5 md:text-[24px]">作品集</h1>
          <p className="mt-1.5 hidden text-[12.5px] text-ink-400 md:block">
            买家在服务详情页与会看到你的作品集。案例写清「做了什么 + 结果」，比堆图有效。
          </p>
        </div>
        <Button onClick={openNew}>
          <Plus size={15} /> 添加案例
        </Button>
      </div>

      <Card className="flex flex-wrap items-center justify-between gap-4 p-4">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-brand-600">
            <ImagePlus size={16} />
          </span>
          <div>
            <p className="text-[12.5px] font-bold text-ink-900">主页地址</p>
            <p className="text-[11.5px] text-ink-400">
              opfree.io/u/{user?.username ?? 'zhenghao'} · 已公开
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge tone="ok">{items.filter((i) => i.visible).length} 个案例公开展示</Badge>
          <Button variant="secondary" size="sm">
            预览主页
          </Button>
        </div>
      </Card>

      {items.length === 0 ? (
        <EmptyState
          icon={<ImagePlus size={20} />}
          title="还没有案例"
          desc="至少添加 2 个案例，买家才会觉得你靠谱。"
          action={<Button onClick={openNew}>添加第一个案例</Button>}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((it) => (
            <Card
              key={it.id}
              hover
              className={cn('group overflow-hidden p-3', drag === it.id && 'opacity-50')}
            >
              <div
                draggable
                onDragStart={() => setDrag(it.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => move(it.id)}
              >
                <div className="relative">
                  <ServiceCover categoryId={it.cat} tone={it.tone} ratio="aspect-[16/10]" compact />
                  <span className="absolute right-2 top-2 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      onClick={() => {
                        setEditing(it)
                        setOpen(true)
                      }}
                      className="rounded-[6px] bg-white/90 p-1.5 text-ink-600 backdrop-blur hover:text-brand-700"
                    >
                      <Pencil size={12} />
                    </button>
                    <button
                      onClick={() => setItems((prev) => prev.filter((p) => p.id !== it.id))}
                      className="rounded-[6px] bg-white/90 p-1.5 text-ink-600 backdrop-blur hover:text-danger"
                    >
                      <Trash2 size={12} />
                    </button>
                  </span>
                  {!it.visible && (
                    <span className="absolute left-2 top-2 rounded-full bg-ink-900/80 px-2 py-0.5 text-[10px] font-bold text-white">
                      已隐藏
                    </span>
                  )}
                </div>
                <p className="mt-2.5 line-clamp-1 text-[13px] font-bold text-ink-900">{it.title || '未命名案例'}</p>
                <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-ink-400">{it.note}</p>
                <div className="mt-2 flex items-center gap-2 text-[10.5px] text-ink-300">
                  <GripVertical size={11} className="cursor-grab" />
                  {it.year}
                  <span className="text-ink-200">·</span>
                  {categories.find((c) => c.id === it.cat)?.name}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={items.some((p) => p.id === editing?.id) ? '编辑案例' : '添加案例'}
        desc="案例图片用于演示站点，此处不接入真实上传。"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              取消
            </Button>
            <Button onClick={save}>保存</Button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            <Field label="案例标题" required>
              <Input
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="NORDVIK 户外装备品牌重塑"
              />
            </Field>
            <div className="grid grid-cols-3 gap-3">
              <Field label="分类">
                <Select value={editing.cat} onChange={(e) => setEditing({ ...editing, cat: e.target.value })}>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="年份">
                <Input value={editing.year} onChange={(e) => setEditing({ ...editing, year: e.target.value })} />
              </Field>
              <Field label="封面色调">
                <Select
                  value={editing.tone}
                  onChange={(e) => setEditing({ ...editing, tone: e.target.value as CoverTone })}
                >
                  {tones.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field label="案例说明" hint="写清你在项目里做了什么、结果如何。">
              <Textarea
                rows={3}
                value={editing.note}
                onChange={(e) => setEditing({ ...editing, note: e.target.value })}
                placeholder="品牌策略 + 完整 Vi，投放后月转化提升 22%"
              />
            </Field>
            <label className="flex items-center gap-2 text-[12px] text-ink-600">
              <input
                type="checkbox"
                checked={editing.visible}
                onChange={(e) => setEditing({ ...editing, visible: e.target.checked })}
                className="h-3.5 w-3.5 accent-brand-600"
              />
              在主页公开展示
            </label>
          </div>
        )}
      </Modal>
    </div>
  )
}
