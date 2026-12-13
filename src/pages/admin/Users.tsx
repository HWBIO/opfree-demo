import { useMemo, useState } from 'react'
import { Check, Search, ShieldAlert, X } from 'lucide-react'
import { useStore } from '../../lib/store'
import type { AdminUser } from '../../lib/types'
import { fmtDate } from '../../lib/utils'
import { Modal } from '../../components/ui/Modal'
import { Textarea } from '../../components/ui/Field'
import { Badge, Card } from '../../components/ui/primitives'
import { Tabs } from '../../components/ui/Tabs'
import { Button } from '../../components/ui/Button'
import { Portrait } from '../../components/shared/visuals'
import { cn } from '../../lib/utils'

export function AdminUsers() {
  const { adminUsers, approveUser, rejectUser } = useStore()
  const [tab, setTab] = useState('all')
  const [q, setQ] = useState('')
  const [reject, setReject] = useState<AdminUser | null>(null)
  const [note, setNote] = useState('证件照片边缘模糊，请重新上传清晰照片')
  const [detail, setDetail] = useState<AdminUser | null>(null)

  const list = useMemo(() => {
    let l = adminUsers
    if (tab === 'pending') l = l.filter((u) => u.kyc === '待审核')
    if (tab === 'review') l = l.filter((u) => u.kyc === '驳回')
    if (tab === 'risk') l = l.filter((u) => u.risk !== 'low')
    if (q) l = l.filter((u) => u.name.includes(q) || u.username.includes(q) || u.country.includes(q))
    return l
  }, [adminUsers, tab, q])

  const kycTone = { 待审核: 'warn', 已认证: 'ok', 驳回: 'danger' } as const
  const riskTone = { low: 'ok', medium: 'warn', high: 'danger' } as const

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-black tracking-[-0.02em] text-ink-900">用户与认证</h1>
          <p className="mt-1 text-[12px] text-ink-400">
            实名与收款账户核验。高风险账号需二次人工复核后才能放行收款。
          </p>
        </div>
        <div className="relative w-full max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-300" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="搜索姓名、账号或地区"
            className="h-9 w-full rounded-[8px] border border-line bg-white pl-9 pr-3 text-[12.5px] focus:border-brand-500 focus:outline-none"
          />
        </div>
      </div>

      <Tabs
        variant="pill"
        items={[
          { id: 'all', label: '全部', count: adminUsers.length },
          { id: 'pending', label: '待审核', count: adminUsers.filter((u) => u.kyc === '待审核').length },
          { id: 'review', label: '已驳回', count: adminUsers.filter((u) => u.kyc === '驳回').length },
          { id: 'risk', label: '高风险', count: adminUsers.filter((u) => u.risk !== 'low').length },
        ]}
        value={tab}
        onChange={setTab}
      />

      <Card className="overflow-hidden">
        <div className="hidden grid-cols-[1.4fr_1fr_100px_90px_150px] gap-4 border-b border-line bg-canvas/60 px-5 py-2.5 text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink-400 lg:grid">
          <span>用户</span>
          <span>地区 / 角色</span>
          <span>实名状态</span>
          <span>风险</span>
          <span className="text-right">操作</span>
        </div>
        <div className="divide-y divide-line-soft">
          {list.map((u) => (
            <div
              key={u.id}
              className="grid grid-cols-1 items-center gap-3 px-5 py-3.5 lg:grid-cols-[1.4fr_1fr_100px_90px_150px] lg:gap-4"
            >
              <div className="flex items-center gap-3">
                <Portrait name={u.name} size={34} />
                <div className="min-w-0">
                  <p className="truncate text-[12.5px] font-bold text-ink-900">{u.name}</p>
                  <p className="truncate text-[11px] text-ink-300">
                    @{u.username} · 注册 {fmtDate(u.joinedAt)}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[11.5px]">
                <span className="text-ink-500">{u.country}</span>
                <Badge tone="neutral">{u.role}</Badge>
              </div>
              <div>
                <Badge tone={kycTone[u.kyc]}>{u.kyc}</Badge>
              </div>
              <div>
                <Badge tone={riskTone[u.risk]}>
                  {u.risk === 'low' ? '低' : u.risk === 'medium' ? '中' : '高'}
                </Badge>
              </div>
              <div className={cn('flex gap-1.5 lg:justify-end')}>
                {u.kyc !== '已认证' ? (
                  <>
                    <Button size="sm" onClick={() => approveUser(u.id)}>
                      <Check size={12} /> 通过
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setNote('证件照片边缘模糊，请重新上传清晰照片')
                        setReject(u)
                      }}
                    >
                      <X size={12} /> 驳回
                    </Button>
                  </>
                ) : (
                  <Button size="sm" variant="ghost" onClick={() => setDetail(u)}>
                    查看资料
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Modal
        open={!!reject}
        onClose={() => setReject(null)}
        title={`驳回 ${reject?.name ?? ''} 的认证`}
        desc="驳回原因会展示在用户的会员认证页，并允许其修改后重新提交。"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setReject(null)}>
              取消
            </Button>
            <Button
              onClick={() => {
                if (reject) rejectUser(reject.id, note)
                setReject(null)
              }}
            >
              确认驳回
            </Button>
          </>
        }
      >
        <label className="block">
          <span className="mb-1.5 block text-[12.5px] font-semibold text-ink-700">驳回原因</span>
          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder="写清楚哪一项不合格，用户才知道怎么改"
          />
        </label>
      </Modal>

      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title={`${detail?.name ?? ''} 的认证资料`}
        desc={detail?.kycKind ? `档案类型：${detail.kycKind === 'personal' ? '个人会员' : '企业会员'}` : undefined}
        size="md"
        footer={
          <Button variant="secondary" onClick={() => setDetail(null)}>
            关闭
          </Button>
        }
      >
        {detail?.kycData && Object.keys(detail.kycData).length ? (
          <dl className="divide-y divide-line-soft">
            {Object.entries(detail.kycData)
              .filter(([, v]) => v && v !== '1')
              .map(([k, v]) => (
                <div key={k} className="flex items-start justify-between gap-4 py-2">
                  <dt className="shrink-0 text-[12px] text-ink-400">{FIELD_LABEL[k] ?? k}</dt>
                  <dd className="min-w-0 truncate text-right text-[12.5px] font-semibold text-ink-900">
                    {v}
                  </dd>
                </div>
              ))}
          </dl>
        ) : (
          <p className="text-[12.5px] text-ink-400">
            这名用户还没有通过会员认证表单提交资料（历史种子数据只含审核状态）。
          </p>
        )}
      </Modal>

      <Card className="flex items-start gap-3 border-warn-soft bg-warn-soft/60 p-4">
        <ShieldAlert size={16} className="mt-[2px] shrink-0 text-warn" />
        <div>
          <p className="text-[12px] font-bold text-warn">风险判定规则（演示）</p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-warn/80">
            同设备注册多账号、收款账户与实名不一致、历史仲裁记录多于 3 次、短期高频提现，任一条命中即标记为高风险，
            需人工复核后才允许收款。
          </p>
        </div>
      </Card>
    </div>
  )
}

const FIELD_LABEL: Record<string, string> = {
  realName: '法定姓名',
  idType: '证件类型',
  idNumber: '证件号码',
  idExpiry: '证件有效期',
  idIssuer: '签发机关',
  phone: '手机号',
  phoneCountry: '区号',
  bankAccountName: '开户名',
  bankName: '开户银行',
  bankBranch: '开户支行',
  bankAccount: '银行账号',
  companyName: '企业名称',
  regRegion: '注册地',
  regNumber: '注册号',
  foundedAt: '成立日期',
  regAddress: '注册地址',
  legalName: '法人姓名',
  legalIdType: '法人证件类型',
  legalIdNumber: '法人证件号码',
  legalIdExpiry: '法人证件有效期',
  agentName: '经办人',
  agentRole: '与法人关系',
  agentEmail: '企业邮箱',
  agentTitle: '职位',
  agentPhone: '经办人手机',
}
