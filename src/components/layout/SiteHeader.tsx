import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  Bell,
  ChevronDown,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  ShieldCheck,
  User,
  UserRound,
  Wallet as WalletIcon,
  X,
} from 'lucide-react'
import { useStore } from '../../lib/store'
import { KIND_LABEL, approvedKinds, resolveActiveMember } from '../../lib/kyc'
import { BRAND } from '../../lib/mock'
import { cn } from '../../lib/utils'
import { Button, ButtonLink } from '../ui/Button'
import { Portrait } from '../shared/visuals'
import { Logo } from '../shared/Logo'

const nav = [
  { to: '/services', label: '服务市场' },
  { to: '/tasks', label: '工作大厅' },
  { to: '/talents', label: '专家会员' },
  { to: '/events', label: '参加活动' },
  { to: '/news', label: 'OPC资讯' },
  { to: '/about', label: '关于我们' },
]

export function SiteHeader() {
  const { user, logout, lang, setLang, conversations, orders, kyc, activeMember, setActiveMember } =
    useStore()
  const memberKinds = approvedKinds(kyc)
  const currentMember = resolveActiveMember(kyc, activeMember)

  /* 语言状态同步到 <html lang>：屏幕阅读器与浏览器翻译提示都依赖它 */
  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN'
  }, [lang])
  const [mobileOpen, setMobileOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()
  const unread = conversations.reduce((a, c) => a + c.unread, 0)
  const pendingOrders = orders.filter((o) => o.status === 'delivered').length

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/85 backdrop-blur-xl">
      <div className="wrap flex h-16 items-center gap-6">
        <Logo height={30} />

        <nav className="hidden items-center gap-1 lg:flex">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'rounded-full px-3.5 py-2 text-[13.5px] font-semibold transition-colors',
                  isActive
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-ink-600 hover:bg-line-soft hover:text-ink-900',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <button
            onClick={() => setLang(lang === 'en' ? 'zh' : 'en')}
            className="hidden items-center gap-1.5 rounded-[7px] px-2.5 py-1.5 text-[12px] font-bold uppercase tracking-[0.06em] text-ink-500 transition-colors hover:bg-line-soft hover:text-ink-900 sm:flex"
            title={lang === 'en' ? 'Switch to 简体中文' : 'Switch to English'}
            aria-label={`当前语言 ${lang === 'en' ? 'ENG' : 'CHN'}，点击切换`}
          >
            <Globe size={13} />
            {lang === 'en' ? 'ENG' : 'CHN'}
          </button>

          {user && (
            <>
              <Link
                to="/dashboard/messages"
                className="relative hidden rounded-[7px] p-2 text-ink-500 transition-colors hover:bg-line-soft hover:text-ink-900 sm:block"
                title="消息"
              >
                <MessageSquare size={18} />
                {unread > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">
                    {unread}
                  </span>
                )}
              </Link>
              <Link
                to="/dashboard/orders"
                className="relative hidden rounded-[7px] p-2 text-ink-500 transition-colors hover:bg-line-soft hover:text-ink-900 sm:block"
                title="待办"
              >
                <Bell size={18} />
                {pendingOrders > 0 && (
                  <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-danger ring-2 ring-white" />
                )}
              </Link>
            </>
          )}

          {user ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-line py-1 pl-1 pr-2 transition-colors hover:border-ink-200"
              >
                <Portrait name={user.name} size={28} />
                <span className="hidden text-[13px] font-semibold text-ink-900 sm:block">
                  {user.name}
                </span>
                <ChevronDown size={14} className="text-ink-300" />
              </button>
              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                  <div className="fade-up absolute right-0 z-20 mt-2 w-56 overflow-hidden rounded-[12px] border border-line bg-white shadow-[0_16px_48px_-16px_rgba(11,18,32,0.25)]">
                    <div className="border-b border-line px-4 py-3">
                      <p className="text-[13px] font-bold text-ink-900">{user.name}</p>
                      <p className="truncate text-[11.5px] text-ink-300">{user.email}</p>
                    </div>

                    {/* 会员身份：双档都认证时直接在这里切换，省得进档案页 */}
                    <div className="border-b border-line px-3 py-2.5">
                      <div className="flex items-center justify-between">
                        <p className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink-300">
                          当前身份
                        </p>
                        <Link
                          to="/dashboard/profile"
                          onClick={() => setMenuOpen(false)}
                          className="text-[10.5px] font-semibold text-brand-700 hover:underline"
                        >
                          我的档案
                        </Link>
                      </div>
                      {memberKinds.length > 1 ? (
                        <div className="mt-1.5 grid grid-cols-2 gap-1">
                          {memberKinds.map((k) => (
                            <button
                              key={k}
                              onClick={() => setActiveMember(k)}
                              className={cn(
                                'rounded-[7px] border px-2 py-1.5 text-[11.5px] font-semibold transition-colors',
                                currentMember === k
                                  ? 'border-brand-300 bg-brand-50 text-brand-800'
                                  : 'border-line text-ink-500 hover:border-brand-200 hover:text-brand-700',
                              )}
                            >
                              {KIND_LABEL[k]}
                            </button>
                          ))}
                        </div>
                      ) : currentMember ? (
                        <p className="mt-1 text-[12px] font-semibold text-ink-800">
                          {KIND_LABEL[currentMember]}
                          <span className="ml-1.5 text-[10.5px] font-normal text-ink-300">已认证</span>
                        </p>
                      ) : (
                        <Link
                          to="/dashboard/kyc"
                          onClick={() => setMenuOpen(false)}
                          className="mt-1 flex items-center justify-between rounded-[7px] bg-brand-50 px-2 py-1.5 text-[11.5px] font-semibold text-brand-700"
                        >
                          完成会员认证
                          <ArrowRight size={11} />
                        </Link>
                      )}
                      {memberKinds.length === 1 && (
                        <p className="mt-1 text-[10.5px] leading-tight text-ink-300">
                          另一档通过后可在档案里切换
                        </p>
                      )}
                    </div>

                    <div className="p-1.5">
                      {[
                        { to: '/dashboard', label: '工作台', icon: LayoutDashboard },
                        { to: '/dashboard/profile', label: '我的档案', icon: UserRound },
                        { to: '/dashboard/kyc', label: '会员认证', icon: BadgeCheck },
                        { to: '/dashboard/payout', label: '收款账户', icon: WalletIcon },
                        { to: '/dashboard/orders', label: '我的订单', icon: ShieldCheck },
                        { to: `/u/${user.username}`, label: '我的主页', icon: User },
                        { to: '/admin', label: '运营后台', icon: ShieldCheck },
                      ].map((it) => (
                        <Link
                          key={it.to}
                          to={it.to}
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-[7px] px-3 py-2 text-[13px] font-medium text-ink-600 transition-colors hover:bg-line-soft hover:text-ink-900"
                        >
                          <it.icon size={15} className="text-ink-300" />
                          {it.label}
                        </Link>
                      ))}
                    </div>
                    <div className="border-t border-line p-1.5">
                      <button
                        onClick={() => {
                          logout()
                          setMenuOpen(false)
                          navigate('/')
                        }}
                        className="flex w-full items-center gap-2.5 rounded-[7px] px-3 py-2 text-[13px] font-medium text-ink-500 transition-colors hover:bg-danger-soft hover:text-danger"
                      >
                        <LogOut size={15} />
                        退出登录
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-1.5 sm:flex">
              <ButtonLink to="/login" variant="ghost" size="sm">
                登录
              </ButtonLink>
              <ButtonLink to="/register" size="sm">
                免费注册
              </ButtonLink>
            </div>
          )}

          <Button
            variant="ghost"
            size="sm"
            className="lg:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="菜单"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-line bg-white px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-1">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'rounded-[7px] px-3 py-2.5 text-[14px] font-semibold transition-colors',
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-ink-700 hover:bg-line-soft',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/publish"
              onClick={() => setMobileOpen(false)}
              className="rounded-[7px] px-3 py-2.5 text-[14px] font-semibold text-brand-700 hover:bg-brand-50"
            >
              发布任务单
            </Link>
            {!user && (
              <div className="mt-2 flex gap-2">
                <ButtonLink to="/login" variant="secondary" size="sm" block>
                  登录
                </ButtonLink>
                <ButtonLink to="/register" size="sm" block>
                  免费注册
                </ButtonLink>
              </div>
            )}

            {/* 移动端语言切换：与页头 ENG/CHN、页脚中文版/英文版共用同一状态 */}
            <div className="mt-3 flex items-center gap-2 border-t border-line pt-3 text-[13px]">
              <span className="text-ink-300">语言</span>
              {(
                [
                  { id: 'zh', label: '简体中文' },
                  { id: 'en', label: 'ENG' },
                ] as const
              ).map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setLang(l.id)}
                  aria-pressed={lang === l.id}
                  className={cn(
                    'rounded-[7px] px-3 py-1.5 font-bold uppercase transition-colors',
                    lang === l.id
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-ink-500 hover:bg-line-soft hover:text-ink-900',
                  )}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}

export function SiteFooter() {
  const { lang, setLang } = useStore()
  const cols = [
    {
      title: '平台',
      links: [
        { label: '服务市场', to: '/services' },
        { label: '工作大厅', to: '/tasks' },
        { label: '专家会员', to: '/talents' },
        { label: '参加活动', to: '/events' },
        { label: 'OPC资讯', to: '/news' },
        { label: '关于我们', to: '/about' },
      ],
    },
    {
      title: '接单方',
      links: [
        { label: '成为认证会员', to: '/register' },
        { label: '发布服务', to: '/dashboard/services' },
        { label: '作品集设置', to: '/dashboard/portfolio' },
        { label: '报价单工具', to: '/dashboard/quotes' },
      ],
    },
    {
      title: '用工方',
      links: [
        { label: '发布任务单', to: '/publish' },
        { label: '订单管理', to: '/dashboard/orders' },
        { label: '资金托管说明', to: '/about' },
        { label: '争议处理', to: '/about' },
      ],
    },
    {
      title: '关于',
      links: [
        { label: '运营后台', to: '/admin' },
        { label: '平台规则', to: '/about' },
        { label: '隐私政策', to: '/about' },
        { label: '联系我们', to: '/about' },
      ],
    },
  ]

  return (
    <footer className="border-t border-line bg-canvas/60">
      <div className="wrap py-14">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
          <div>
            <Logo height={30} />
            <p className="mt-4 max-w-xs text-[11px] leading-relaxed text-ink-400">
              {BRAND.desc}
            </p>
            <p className="mt-4 text-[11px] font-semibold leading-relaxed text-ink-500">
              {BRAND.pricingTagline}
            </p>
            <p className="mt-1.5 max-w-xs text-[11px] leading-relaxed text-ink-400">{BRAND.feeNote}</p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-ink-300">{BRAND.regionLine}</p>
          </div>
          {cols.map((c) => (
            <div key={c.title}>
              <p className="mb-3.5 text-[12px] font-bold uppercase tracking-[0.1em] text-ink-900">
                {c.title}
              </p>
              <ul className="space-y-2.5">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      to={l.to}
                      className="text-[13px] text-ink-400 transition-colors hover:text-brand-700"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-[12px] text-ink-300 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {BRAND.nameEn} · 青年 OPC × Freelancer 发展平台</p>
          <p className="flex items-center gap-4">
            <span className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
                className={cn(
                  'transition-colors hover:text-brand-700',
                  lang === 'en' && 'font-semibold text-ink-600',
                )}
                title="English version"
              >
                English
              </button>
              <span className="h-3 w-px bg-line" />
              <button
                type="button"
                onClick={() => setLang('zh')}
                aria-pressed={lang === 'zh'}
                className={cn(
                  'transition-colors hover:text-brand-700',
                  lang === 'zh' && 'font-semibold text-ink-600',
                )}
                title="简体中文版"
              >
                简体中文
              </button>
            </span>
            <span>USD / CNY 结算</span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck size={13} /> 资金托管
            </span>
          </p>
        </div>
      </div>
    </footer>
  )
}
