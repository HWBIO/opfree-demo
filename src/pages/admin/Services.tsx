import { useState } from 'react'
import { Check, ExternalLink, X } from 'lucide-react'
import { useStore } from '../../lib/store'
import { money, num } from '../../lib/utils'
import { Badge, Card, EmptyState } from '../../components/ui/primitives'
import { Button } from '../../components/ui/Button'
import { ServiceCover, Portrait, categoryName } from '../../components/shared/visuals'
import { Modal } from '../../components/ui/Modal'

export function AdminServices() {
  const { pendingServices, services, sellerOf, currency, approveService, rejectService } = useStore()
  const [preview, setPreview] = useState<string | null>(null)
  const target = pendingServices.find((s) => s.id === preview)
  const active = services.filter((s) => s.status === 'active')

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[20px] font-black tracking-[-0.02em] text-ink-900">服务审核</h1>
        <p className="mt-1 text-[12px] text-ink-400">
          新上架服务需人工审核后才能进入市场。重点检查：交付物是否可验收、价格是否异常、是否含违规承诺。
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ['待审核', pendingServices.length, 'SLA 12 小时'],
          ['在售服务', active.length, '含存量与本期'],
          ['本期下架', 2, '违规或主动下架'],
        ].map(([l, v, h]) => (
          <Card key={String(l)} className="p-4">
            <p className="text-[11px] text-ink-400">{l}</p>
            <p className="mt-1 text-[22px] font-black text-ink-900">{v}</p>
            <p className="text-[10.5px] text-ink-300">{h}</p>
          </Card>
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-line px-5 py-3">
          <p className="text-[13px] font-extrabold text-ink-900">待审核队列</p>
        </div>
        {pendingServices.length === 0 ? (
          <EmptyState icon={<Check size={20} />} title="队列已清空" desc="所有提交的服务都已处理完毕。" />
        ) : (
          <div className="divide-y divide-line-soft">
            {pendingServices.map((s) => {
              const seller = sellerOf(s.sellerId)
              return (
                <div key={s.id} className="flex flex-col gap-4 p-5 sm:flex-row">
                  <div className="w-full shrink-0 sm:w-[140px]">
                    <ServiceCover categoryId={s.categoryId} tone={s.coverTone} ratio="aspect-[16/10]" compact />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="warn">待审核</Badge>
                      <Badge tone="neutral">{categoryName(s.categoryId)}</Badge>
                      <span className="text-[11px] text-ink-300">提交于 3 小时前</span>
                    </div>
                    <p className="mt-1.5 text-[13.5px] font-bold text-ink-900">{s.title}</p>
                    <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-ink-400">{s.summary}</p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-ink-400">
                      {seller && (
                        <span className="inline-flex items-center gap-1.5">
                          <Portrait name={seller.name} size={16} /> {seller.name}
                        </span>
                      )}
                      <span>
                        起价 <b className="text-ink-900">{money(s.price, currency)}</b>
                      </span>
                      <span>
                        交付 <b className="text-ink-900">{s.deliveryDays} 天</b>
                      </span>
                      <span>{s.packages.length} 个套餐</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2 sm:flex-col">
                    <Button size="sm" onClick={() => approveService(s.id)}>
                      <Check size={12} /> 通过
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => setPreview(s.id)}>
                      <ExternalLink size={12} /> 详情
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => rejectService(s.id)}>
                      <X size={12} /> 驳回
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </Card>

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <p className="text-[13px] font-extrabold text-ink-900">在售服务</p>
          <span className="text-[11px] text-ink-300">共 {num(active.length)} 项</span>
        </div>
        <div className="divide-y divide-line-soft">
          {active.slice(0, 6).map((s) => (
            <div key={s.id} className="flex items-center gap-3 px-5 py-3">
              <span className="min-w-0 flex-1 truncate text-[12px] font-semibold text-ink-900">{s.title}</span>
              <span className="hidden text-[11px] text-ink-400 sm:block">
                {num(s.orders)} 单 · {s.rating.toFixed(1)} 分
              </span>
              <span className="w-[70px] text-right text-[12px] font-bold text-ink-900">
                {money(s.price, currency)}
              </span>
              <Badge tone="ok">在售</Badge>
            </div>
          ))}
        </div>
      </Card>

      <Modal
        open={!!preview}
        onClose={() => setPreview(null)}
        title="服务详情审核"
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setPreview(null)}>
              关闭
            </Button>
            <Button
              onClick={() => {
                if (preview) approveService(preview)
                setPreview(null)
              }}
            >
              通过审核
            </Button>
          </>
        }
      >
        {target && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="neutral">{categoryName(target.categoryId)}</Badge>
              <span className="text-[11px] text-ink-300">卖家：{sellerOf(target.sellerId)?.name}</span>
            </div>
            <h3 className="text-[15px] font-extrabold text-ink-900">{target.title}</h3>
            <p className="text-[12.5px] leading-relaxed text-ink-500">{target.description}</p>
            <div>
              <p className="text-[11.5px] font-bold text-ink-900">交付清单</p>
              <ul className="mt-1.5 space-y-1">
                {target.deliverables.map((d) => (
                  <li key={d} className="flex gap-2 text-[12px] text-ink-500">
                    <Check size={12} className="mt-[3px] shrink-0 text-ok" /> {d}
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid gap-2 rounded-[10px] border border-line bg-canvas/60 p-3.5 text-[11.5px]">
              <p className="flex justify-between">
                <span className="text-ink-400">套餐数量</span>
                <span className="font-bold text-ink-900">{target.packages.length}</span>
              </p>
              <p className="flex justify-between">
                <span className="text-ink-400">起价</span>
                <span className="font-bold text-ink-900">{money(target.price, currency)}</span>
              </p>
              <p className="flex justify-between">
                <span className="text-ink-400">交付周期</span>
                <span className="font-bold text-ink-900">{target.deliveryDays} 天</span>
              </p>
              <p className="flex justify-between">
                <span className="text-ink-400">审核检查项</span>
                <span className="font-bold text-ink-900">交付可验收 · 价格合理 · 无违规承诺</span>
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
