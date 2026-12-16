import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  adminUsers as seedAdminUsers,
  conversations as seedConversations,
  orders as seedOrders,
  payouts as seedPayouts,
  pendingServices as seedPending,
  services as seedServices,
  sellers,
  tasks as seedTasks,
} from './mock'
import { jobTasks } from './jobs'
import type {
  AdminUser,
  Conversation,
  Currency,
  Lang,
  Order,
  OrderStatus,
  PayoutRow,
  Service,
  Task,
} from './types'
import { uid } from './utils'
import {
  emptyKycState,
  type KycFile,
  type KycKind,
  type KycState,
  type KycStatus,
} from './kyc'

export interface CurrentUser {
  name: string
  username: string
  email: string
  role: '买家 · 卖家'
  country: string
  joinedAt: string
  balance: number
  pending: number
  spent: number
}

const demoUser: CurrentUser = {
  name: '郑好',
  username: 'zhenghao',
  email: 'zhenghao@studio.io',
  role: '买家 · 卖家',
  country: '中国 · 杭州',
  joinedAt: '2023-05-18',
  balance: 4820,
  pending: 2240,
  spent: 36800,
}

interface StoreValue {
  services: Service[]
  tasks: Task[]
  orders: Order[]
  conversations: Conversation[]
  pendingServices: Service[]
  adminUsers: AdminUser[]
  payouts: PayoutRow[]
  /** 会员认证：个人 / 企业双档案，各自独立状态 */
  kyc: KycState
  /** 收款账户：独立认证，同样个人 / 企业双档 */
  payout: KycState
  /** 用户手动选定的当前操作身份；为空则取唯一已认证的那档 */
  activeMember: KycKind | null
  user: CurrentUser | null
  currency: Currency
  lang: Lang
  cartCount: number
  setCurrency: (c: Currency) => void
  setLang: (l: Lang) => void
  login: (email: string) => void
  logout: () => void
  placeOrder: (service: Service, packageId: string, amount: number) => Order
  addTask: (task: Task) => void
  updateOrderStatus: (orderId: string, status: OrderStatus) => void
  markMilestoneReview: (orderId: string, milestoneId: string) => void
  payMilestone: (orderId: string, milestoneId: string) => void
  submitReview: (orderId: string) => void
  sendMessage: (conversationId: string, text: string) => void
  markConversationRead: (conversationId: string) => void
  approveService: (id: string) => void
  rejectService: (id: string) => void
  approveUser: (id: string) => void
  rejectUser: (id: string, note?: string) => void
  submitKyc: (kind: KycKind, data: Record<string, string>, files: Record<string, KycFile>) => void
  reviewKyc: (kind: KycKind, status: KycStatus, note?: string) => void
  resetKyc: (kind: KycKind) => void
  setActiveMember: (kind: KycKind) => void
  submitPayout: (kind: KycKind, data: Record<string, string>, files: Record<string, KycFile>) => void
  reviewPayout: (kind: KycKind, status: KycStatus, note?: string) => void
  resetPayout: (kind: KycKind) => void
  updatePayout: (id: string, status: PayoutRow['status']) => void
  sellerOf: (id: string) => (typeof sellers)[number] | undefined
  resetDemo: () => void
}

const StoreContext = createContext<StoreValue | null>(null)

const STORAGE_KEY = 'opfree.state.v1'

interface Persisted {
  services: Service[]
  tasks: Task[]
  orders: Order[]
  conversations: Conversation[]
  pendingServices: Service[]
  adminUsers: AdminUser[]
  payouts: PayoutRow[]
  /** 会员认证：个人 / 企业双档案，各自独立状态 */
  kyc: KycState
  /** 收款账户：独立认证，同样个人 / 企业双档 */
  payout: KycState
  /** 用户手动选定的当前操作身份；为空则取唯一已认证的那档 */
  activeMember: KycKind | null
  user: CurrentUser | null
  currency: Currency
  lang: Lang
}

/**
 * 职位数据是后加的（爬取 OPCGBA 原型 12 条），旧 localStorage 里没有。
 * 这里按 id 补齐：已存在的保持用户态（比如自己发布的单子），缺的补进来。
 */
function mergeJobs(list: Task[]): Task[] {
  const ids = new Set(list.map((t) => t.id))
  const missing = jobTasks.filter((j) => !ids.has(j.id))
  return missing.length ? [...list, ...missing] : list
}

function seed(): Persisted {
  return {
    services: seedServices,
    tasks: mergeJobs(seedTasks),
    orders: seedOrders,
    conversations: seedConversations,
    pendingServices: seedPending,
    adminUsers: seedAdminUsers,
    payouts: seedPayouts,
    user: demoUser,
    kyc: emptyKycState(),
    payout: emptyKycState(),
    activeMember: null,
    currency: 'USD',
    lang: 'zh',
  }
}

function load(): Persisted {
  if (typeof window === 'undefined') return seed()
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return seed()
    const parsed = JSON.parse(raw) as Partial<Persisted>
    const base = seed()
    return {
      services: parsed.services ?? base.services,
      tasks: mergeJobs(parsed.tasks ?? base.tasks),
      // 0 佣金口径：兼容旧本地缓存里的订单，平台佣金统一归零
      orders: (parsed.orders ?? base.orders).map((o) => ({ ...o, fee: 0 })),
      conversations: parsed.conversations ?? base.conversations,
      pendingServices: parsed.pendingServices ?? base.pendingServices,
      adminUsers: parsed.adminUsers ?? base.adminUsers,
      payouts: parsed.payouts ?? base.payouts,
      user: parsed.user === undefined ? base.user : parsed.user,
      kyc: {
        personal: parsed.kyc?.personal ?? base.kyc.personal,
        company: parsed.kyc?.company ?? base.kyc.company,
      },
      payout: {
        personal: parsed.payout?.personal ?? base.payout.personal,
        company: parsed.payout?.company ?? base.payout.company,
      },
      activeMember: parsed.activeMember ?? null,
      currency: parsed.currency ?? base.currency,
      lang: parsed.lang === 'en' ? 'en' : 'zh',
    }
  } catch {
    return seed()
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Persisted>(load)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* 忽略隐私模式下的写入失败 */
    }
  }, [state])

  const patch = useCallback((partial: Partial<Persisted>) => {
    setState((prev) => ({ ...prev, ...partial }))
  }, [])

  const login = useCallback(
    (email: string) => {
      patch({
        user: {
          ...demoUser,
          email: email || demoUser.email,
        },
      })
    },
    [patch],
  )

  const logout = useCallback(() => patch({ user: null }), [patch])

  const setCurrency = useCallback(
    (currency: Currency) => patch({ currency }),
    [patch],
  )

  const setLang = useCallback((lang: Lang) => patch({ lang }), [patch])

  const placeOrder = useCallback<StoreValue['placeOrder']>(
    (service, packageId, amount) => {
      const pkg = service.packages.find((p) => p.id === packageId) ?? service.packages[0]
      const order: Order = {
        id: uid('od'),
        code: `YC-${new Date()
          .toISOString()
          .slice(2, 10)
          .replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 8999)}`,
        type: 'service',
        title: `${pkg.name} · ${service.title.replace(/^我会/, '').trim()}`,
        serviceId: service.id,
        sellerId: service.sellerId,
        buyerName: '我',
        amount,
        fee: 0,
        status: 'pending',
        createdAt: new Date().toISOString(),
        dueAt: new Date(Date.now() + pkg.days * 86400000).toISOString(),
        progress: 0,
        milestones: [
          { id: uid('m'), name: '全额托管', amount, status: 'pending' },
        ],
        reviewDone: false,
      }
      setState((prev) => ({ ...prev, orders: [order, ...prev.orders] }))
      return order
    },
    [],
  )

  const addTask = useCallback<StoreValue['addTask']>((task) => {
    setState((prev) => ({ ...prev, tasks: [task, ...prev.tasks] }))
  }, [])

  const updateOrderStatus = useCallback<StoreValue['updateOrderStatus']>(
    (orderId, status) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status,
                progress: status === 'completed' ? 100 : o.progress,
                milestones:
                  status === 'completed'
                    ? o.milestones.map((m) => ({ ...m, status: 'paid' as const }))
                    : status === 'active'
                      ? o.milestones.map((m, i) =>
                          i === 0 ? { ...m, status: 'paid' as const } : m,
                        )
                      : o.milestones,
              }
            : o,
        ),
      }))
    },
    [],
  )

  const markMilestoneReview = useCallback<StoreValue['markMilestoneReview']>(
    (orderId, milestoneId) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: 'delivered' as OrderStatus,
                progress: 100,
                milestones: o.milestones.map((m) =>
                  m.id === milestoneId ? { ...m, status: 'review' as const } : m,
                ),
              }
            : o,
        ),
      }))
    },
    [],
  )

  const payMilestone = useCallback<StoreValue['payMilestone']>(
    (orderId, milestoneId) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: (o.status === 'pending' ? 'active' : o.status) as OrderStatus,
                milestones: o.milestones.map((m) =>
                  m.id === milestoneId ? { ...m, status: 'paid' as const } : m,
                ),
              }
            : o,
        ),
      }))
    },
    [],
  )

  const submitReview = useCallback<StoreValue['submitReview']>((orderId) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, reviewDone: true } : o,
      ),
    }))
  }, [])

  const sendMessage = useCallback<StoreValue['sendMessage']>(
    (conversationId, text) => {
      setState((prev) => ({
        ...prev,
        conversations: prev.conversations.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                unread: 0,
                messages: [
                  ...c.messages,
                  { id: uid('msg'), from: 'me' as const, text, at: new Date().toISOString() },
                ],
              }
            : c,
        ),
      }))
    },
    [],
  )

  const markConversationRead = useCallback<StoreValue['markConversationRead']>(
    (conversationId) => {
      setState((prev) => ({
        ...prev,
        conversations: prev.conversations.map((c) =>
          c.id === conversationId ? { ...c, unread: 0 } : c,
        ),
      }))
    },
    [],
  )

  const approveService = useCallback<StoreValue['approveService']>((id) => {
    setState((prev) => {
      const target = prev.pendingServices.find((s) => s.id === id)
      if (!target) return prev
      return {
        ...prev,
        pendingServices: prev.pendingServices.filter((s) => s.id !== id),
        services: [{ ...target, status: 'active' as const }, ...prev.services],
      }
    })
  }, [])

  const rejectService = useCallback<StoreValue['rejectService']>((id) => {
    setState((prev) => ({
      ...prev,
      pendingServices: prev.pendingServices.filter((s) => s.id !== id),
    }))
  }, [])

  /* ── 后台审核 ↔ 前台会员状态：me-personal / me-company 两行做双向同步 ── */
  const approveUser = useCallback<StoreValue['approveUser']>((id) => {
    setState((prev) => {
      const kind = id.startsWith('me-') ? (id.slice(3) as KycKind) : null
      return {
        ...prev,
        adminUsers: prev.adminUsers.map((u) =>
          u.id === id ? { ...u, kyc: '已认证' as const, status: '正常' as const, kycNote: undefined } : u,
        ),
        kyc: kind
          ? {
              ...prev.kyc,
              [kind]: {
                ...prev.kyc[kind],
                status: 'approved',
                reviewedAt: new Date().toISOString(),
                note: undefined,
              },
            }
          : prev.kyc,
      }
    })
  }, [])

  const rejectUser = useCallback<StoreValue['rejectUser']>((id, note) => {
    const reason = note?.trim() || '资料不清晰，请重新提交'
    setState((prev) => {
      const kind = id.startsWith('me-') ? (id.slice(3) as KycKind) : null
      return {
        ...prev,
        adminUsers: prev.adminUsers.map((u) =>
          u.id === id ? { ...u, kyc: '驳回' as const, kycNote: reason } : u,
        ),
        kyc: kind
          ? {
              ...prev.kyc,
              [kind]: {
                ...prev.kyc[kind],
                status: 'rejected',
                reviewedAt: new Date().toISOString(),
                note: reason,
              },
            }
          : prev.kyc,
      }
    })
  }, [])

  const submitKyc = useCallback<StoreValue['submitKyc']>((kind, data, files) => {
    const now = new Date()
    setState((prev) => {
      const id = `me-${kind}`
      const row: AdminUser = {
        id,
        name:
          kind === 'personal'
            ? data.realName || prev.user?.name || '我'
            : data.companyName || '我的企业',
        username: prev.user?.username ?? 'zhenghao',
        role: kind === 'personal' ? '卖家' : '买家',
        country: data.regRegion || '中国 · 杭州',
        joinedAt: now.toISOString().slice(0, 10),
        kyc: '待审核',
        status: '正常',
        risk: 'low',
        kycKind: kind,
        kycData: data,
      }
      return {
        ...prev,
        adminUsers: [row, ...prev.adminUsers.filter((u) => u.id !== id)],
        kyc: {
          ...prev.kyc,
          [kind]: { status: 'pending', submittedAt: now.toISOString(), data, files },
        },
      }
    })
  }, [])

  const reviewKyc = useCallback<StoreValue['reviewKyc']>((kind, status, note) => {
    setState((prev) => {
      const nextRow = status === 'approved' ? '已认证' : status === 'rejected' ? '驳回' : '待审核'
      return {
        ...prev,
        kyc: {
          ...prev.kyc,
          [kind]: {
            ...prev.kyc[kind],
            status,
            note: status === 'rejected' ? note?.trim() || '资料不清晰，请重新提交' : undefined,
            reviewedAt: status === 'pending' ? prev.kyc[kind].reviewedAt : new Date().toISOString(),
          },
        },
        adminUsers: prev.adminUsers.map((u) =>
          u.id === `me-${kind}` ? { ...u, kyc: nextRow as AdminUser['kyc'] } : u,
        ),
      }
    })
  }, [])

  const resetKyc = useCallback<StoreValue['resetKyc']>((kind) => {
    setState((prev) => ({
      ...prev,
      kyc: { ...prev.kyc, [kind]: { status: 'none' } },
      adminUsers: prev.adminUsers.filter((u) => u.id !== `me-${kind}`),
    }))
  }, [])

  const setActiveMember = useCallback<StoreValue['setActiveMember']>((kind) => {
    setState((prev) => ({ ...prev, activeMember: kind }))
  }, [])

  const submitPayout = useCallback<StoreValue['submitPayout']>((kind, data, files) => {
    const now = new Date()
    setState((prev) => ({
      ...prev,
      payout: {
        ...prev.payout,
        [kind]: { status: 'pending', submittedAt: now.toISOString(), data, files },
      },
    }))
  }, [])

  const reviewPayout = useCallback<StoreValue['reviewPayout']>((kind, status, note) => {
    setState((prev) => ({
      ...prev,
      payout: {
        ...prev.payout,
        [kind]: {
          ...prev.payout[kind],
          status,
          note: status === 'rejected' ? note?.trim() || '账户信息与实名不一致，请重新提交' : undefined,
          reviewedAt: new Date().toISOString(),
        },
      },
    }))
  }, [])

  const resetPayout = useCallback<StoreValue['resetPayout']>((kind) => {
    setState((prev) => ({ ...prev, payout: { ...prev.payout, [kind]: { status: 'none' } } }))
  }, [])

  const updatePayout = useCallback<StoreValue['updatePayout']>((id, status) => {
    setState((prev) => ({
      ...prev,
      payouts: prev.payouts.map((p) => (p.id === id ? { ...p, status } : p)),
    }))
  }, [])

  const resetDemo = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY)
    setState(seed())
  }, [])

  const sellerOf = useCallback<StoreValue['sellerOf']>(
    (id) => sellers.find((s) => s.id === id),
    [],
  )

  const value = useMemo<StoreValue>(
    () => ({
      ...state,
      cartCount: state.orders.filter((o) => o.status === 'pending').length,
      setCurrency,
      setLang,
      login,
      logout,
      placeOrder,
      addTask,
      updateOrderStatus,
      markMilestoneReview,
      payMilestone,
      submitReview,
      sendMessage,
      markConversationRead,
      approveService,
      rejectService,
      approveUser,
      rejectUser,
      submitKyc,
      reviewKyc,
      resetKyc,
      setActiveMember,
      submitPayout,
      reviewPayout,
      resetPayout,
      updatePayout,
      sellerOf,
      resetDemo,
    }),
    [
      state,
      setCurrency,
      setLang,
      login,
      logout,
      placeOrder,
      addTask,
      updateOrderStatus,
      markMilestoneReview,
      payMilestone,
      submitReview,
      sendMessage,
      markConversationRead,
      approveService,
      rejectService,
      approveUser,
      rejectUser,
      submitKyc,
      reviewKyc,
      resetKyc,
      setActiveMember,
      submitPayout,
      reviewPayout,
      resetPayout,
      updatePayout,
      sellerOf,
      resetDemo,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore 必须在 StoreProvider 内部使用')
  return ctx
}

export function useMoney() {
  const { currency } = useStore()
  return currency
}
