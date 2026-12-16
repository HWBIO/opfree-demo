import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, Check, Eye, EyeOff, Mail, ShieldCheck, Wallet } from 'lucide-react'
import { platformStats } from '../lib/mock'
import { useStore } from '../lib/store'
import { cn, num } from '../lib/utils'
import { Button } from '../components/ui/Button'
import { Field, Input } from '../components/ui/Field'
import { Logo } from '../components/shared/Logo'

function AuthShell({
  children,
  side,
}: {
  children: React.ReactNode
  side: { title: string; desc: string; points: string[]; stat: [string, string][] }
}) {
  return (
    <div className="grid min-h-[calc(100vh-64px)] lg:grid-cols-[1fr_0.92fr]">
      <div className="flex items-center justify-center px-6 py-14">
        <div className="w-full max-w-[400px]">{children}</div>
      </div>
      <div className="relative hidden overflow-hidden bg-ink-900 lg:block">
        <div
          className="absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.16) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
        <div className="relative flex h-full flex-col justify-between p-12">
          <div>
            <Logo variant="light" height={27} />
            <h2 className="mt-5 max-w-sm text-[30px] font-black leading-[1.2] tracking-[-0.03em] text-white">
              {side.title}
            </h2>
            <p className="mt-4 max-w-sm text-[13.5px] leading-relaxed text-white/50">{side.desc}</p>
          </div>

          <ul className="space-y-3">
            {side.points.map((p) => (
              <li key={p} className="flex items-start gap-2.5 text-[12.5px] text-white/60">
                <span className="mt-[3px] flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white/10">
                  <Check size={10} className="text-sky-300" />
                </span>
                {p}
              </li>
            ))}
          </ul>

          <div
            className={cn(
              'grid gap-3 border-t border-white/10 pt-6',
              side.stat.length > 2 ? 'grid-cols-3' : 'grid-cols-2',
            )}
          >
            {side.stat.map(([k, v]) => (
              <div key={k}>
                <p className="text-[19px] font-black text-white">{v}</p>
                <p className="mt-0.5 text-[10.5px] text-white/40">{k}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function Login() {
  const { login } = useStore()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  /** 详情页登录拦截会带 ?next=/services/xxx，登录后直接回到那一页 */
  const next = params.get('next')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')

  const submit = () => {
    if (!email.includes('@')) {
      setError('请输入有效的邮箱地址')
      return
    }
    if (password.length < 6) {
      setError('密码至少 6 位')
      return
    }
    login(email)
    navigate(next && next.startsWith('/') ? next : '/dashboard')
  }

  return (
    <AuthShell
      side={{
        title: '把你的时间，留给真正该你做的事',
        desc: 'OPFree 同时支持买服务与发外包任务两种方式，资金全程托管，验收通过才放款。',
        points: [
          '明码标价的服务包，价格与交付物全部可查',
          '发一条外包任务，平均 4 小时收到第一份报价',
          '里程碑托管，钱不经过任何一方的手',
          '交付争议可申请平台仲裁，平均 3 个工作日',
        ],
        stat: [
          ['认证会员', num(platformStats.freelancers)],
          ['在售服务', num(platformStats.services)],
          ['满意度', `${platformStats.satisfaction}%`],
        ],
      }}
    >
      <span className="eyebrow">Welcome back</span>
      <h1 className="mt-3 text-[28px] font-black tracking-[-0.03em] text-ink-900">登录 OPFree</h1>
      <p className="mt-2 text-[13px] text-ink-400">
        还没有账号？
        <Link
          to={next ? `/register?next=${encodeURIComponent(next)}` : '/register'}
          className="ml-1 font-semibold text-brand-600 hover:text-brand-700"
        >
          免费注册
        </Link>
      </p>

      <div className="mt-7 space-y-4">
        <Field label="邮箱" required>
          <Input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setError('')
            }}
            placeholder="you@company.com"
            autoComplete="email"
          />
        </Field>
        <Field label="密码" required error={error}>
          <div className="relative">
            <Input
              type={show ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setError('')
              }}
              placeholder="至少 6 位"
              autoComplete="current-password"
              className="pr-10"
            />
            <button
              onClick={() => setShow((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-300 hover:text-ink-700"
              type="button"
              aria-label="显示密码"
            >
              {show ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </Field>

        <div className="flex items-center justify-between text-[12px]">
          <label className="flex items-center gap-2 text-ink-500">
            <input type="checkbox" defaultChecked className="h-3.5 w-3.5 accent-brand-600" />
            记住我
          </label>
          <button className="font-semibold text-brand-600 hover:text-brand-700">忘记密码？</button>
        </div>

        <Button block size="lg" onClick={submit}>
          登录 <ArrowRight size={15} />
        </Button>

        <div className="relative py-1 text-center">
          <span className="absolute inset-x-0 top-1/2 h-px bg-line" />
          <span className="relative bg-white px-3 text-[11px] text-ink-300">或</span>
        </div>

        <Button
          block
          variant="secondary"
          size="lg"
          onClick={() => {
            login('zhenghao@studio.io')
            navigate('/dashboard')
          }}
        >
          使用演示账号直接进入
        </Button>

        <p className="rounded-[8px] bg-brand-50 px-3 py-2.5 text-[11px] leading-relaxed text-brand-800/80">
          演示环境：无需真实注册，任意邮箱 + 6 位以上密码即可登录。数据保存在本地浏览器。
        </p>
      </div>
    </AuthShell>
  )
}

/** 演示环境：无后端，验证码固定，方便随时回归测试 */
const DEMO_CODE = '888888'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function passwordScore(v: string) {
  if (v.length < 6) return 0
  let s = 1
  if (/[a-zA-Z]/.test(v) && /\d/.test(v)) s += 1
  if (v.length >= 10 || /[^a-zA-Z0-9]/.test(v)) s += 1
  return s
}

export function Register() {
  const { login } = useStore()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [agree, setAgree] = useState(false)
  const [sentTo, setSentTo] = useState('')
  const [countdown, setCountdown] = useState(0)
  const [errors, setErrors] = useState<{ email?: string; code?: string; password?: string; agree?: string }>({})

  useEffect(() => {
    if (countdown <= 0) return
    const t = window.setTimeout(() => setCountdown((v) => v - 1), 1000)
    return () => window.clearTimeout(t)
  }, [countdown])

  const emailOk = EMAIL_RE.test(email.trim())
  const strength = passwordScore(password)

  const sendCode = () => {
    if (!emailOk) {
      setErrors((e) => ({ ...e, email: '请输入有效的邮箱地址' }))
      return
    }
    setErrors((e) => ({ ...e, email: undefined, code: undefined }))
    setSentTo(email.trim())
    setCountdown(60)
    setCode('')
  }

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault()
    const next: typeof errors = {}
    if (!emailOk) next.email = '请输入有效的邮箱地址'
    if (!sentTo) next.code = '请先获取邮箱验证码'
    else if (code.length !== 6) next.code = '请输入 6 位数字验证码'
    else if (code !== DEMO_CODE) next.code = '验证码不正确，请核对后重试'
    if (password.length < 6) next.password = '密码至少 6 位'
    if (!agree) next.agree = '请先阅读并同意服务条款与隐私政策'
    setErrors(next)
    if (Object.keys(next).length) return

    login(email.trim())
    navigate('/dashboard')
  }

  return (
    <AuthShell
      side={{
        title: '注册只要一分钟，剩下的交给流程',
        desc: '无论你是想找人干活，还是想接活赚钱，同一个账号两种身份都能开。',
        points: [
          '邮箱验证码注册，一个账号买家与认证会员身份都能开',
          '卖家：发任务单免费，报价免费，成交才产生费用',
          '认证会员：上架服务、投标外包任务，成交收 8–10% 服务费',
          '资金托管 + 里程碑放款，双方都有保障',
        ],
        stat: [
          ['平均交付', `${platformStats.avgDelivery} 天`],
          ['复购率', '58%'],
        ],
      }}
    >
      <span className="eyebrow">Create account</span>
      <h1 className="mt-3 text-[28px] font-black tracking-[-0.03em] text-ink-900">创建账号</h1>
      <p className="mt-2 text-[13px] text-ink-400">
        已有账号？
        <Link to="/login" className="ml-1 font-semibold text-brand-600 hover:text-brand-700">
          直接登录
        </Link>
      </p>

      <form className="mt-7" onSubmit={submit} noValidate>
        <div className="space-y-4">
          <Field label="邮箱" required error={errors.email}>
            <Input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (e.target.value.trim() !== sentTo) setSentTo('')
                setErrors((p) => ({ ...p, email: undefined }))
              }}
              placeholder="you@company.com"
              autoComplete="email"
              inputMode="email"
            />
          </Field>

          <Field
            label="邮箱验证码"
            required
            error={errors.code}
            hint={
              sentTo
                ? `验证码已发送至 ${sentTo}，10 分钟内有效。`
                : '点击右侧按钮获取，验证码 10 分钟内有效。'
            }
          >
            <div className="flex gap-2">
              <Input
                value={code}
                onChange={(e) => {
                  setCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                  setErrors((p) => ({ ...p, code: undefined }))
                }}
                placeholder="6 位数字"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                className="flex-1 font-semibold tracking-[0.3em] placeholder:font-normal placeholder:tracking-normal"
              />
              <Button
                type="button"
                variant="secondary"
                className={cn(
                  'h-10 w-[108px] shrink-0 px-0 text-[12.5px] tabular-nums disabled:opacity-100',
                  countdown > 0 && 'bg-canvas text-ink-400',
                )}
                disabled={countdown > 0}
                onClick={sendCode}
              >
                {countdown > 0 ? `${countdown}s 后重发` : sentTo ? '重新获取' : '获取验证码'}
              </Button>
            </div>
          </Field>

          <div>
            <Field label="密码" required error={errors.password}>
              <div className="relative">
                <Input
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setErrors((p) => ({ ...p, password: undefined }))
                  }}
                  placeholder="设置登录密码，至少 6 位"
                  autoComplete="new-password"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-300 hover:text-ink-700"
                  aria-label={show ? '隐藏密码' : '显示密码'}
                >
                  {show ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </Field>
            {password.length > 0 && !errors.password && (
              <div className="mt-2 flex items-center gap-2">
                <span className="flex flex-1 gap-1">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className={cn(
                        'h-1 flex-1 rounded-full transition-colors',
                        i < strength
                          ? strength === 1
                            ? 'bg-danger'
                            : strength === 2
                              ? 'bg-warn'
                              : 'bg-brand-600'
                          : 'bg-line',
                      )}
                    />
                  ))}
                </span>
                <span className="text-[11px] text-ink-400">
                  {['太短', '弱', '中等', '强'][strength]}
                </span>
              </div>
            )}
          </div>

          <div>
            <label className="flex items-start gap-2 text-[11.5px] leading-relaxed text-ink-500">
              <input
                type="checkbox"
                checked={agree}
                onChange={(e) => {
                  setAgree(e.target.checked)
                  setErrors((p) => ({ ...p, agree: undefined }))
                }}
                className="mt-[3px] h-3.5 w-3.5 accent-brand-600"
              />
              我已阅读并同意《服务条款》与《隐私政策》，理解平台仅在成交时收取 8–10% 服务费。
            </label>
            {errors.agree && <p className="mt-1.5 text-[12px] text-danger">{errors.agree}</p>}
          </div>

          <Button block size="lg" type="submit">
            创建账号 <ArrowRight size={15} />
          </Button>
        </div>
      </form>

      <div className="mt-4 rounded-[8px] border border-brand-100 bg-brand-50 px-3 py-2.5 text-[11px] leading-relaxed text-brand-800/80">
        <span className="font-semibold">演示环境</span> · 不会真的发送邮件，验证码固定为{' '}
        <span className="font-mono font-bold">{DEMO_CODE}</span>；账号仅保存在本地浏览器。
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] text-ink-300">
        <span className="inline-flex items-center gap-1">
          <ShieldCheck size={11} className="text-brand-500" /> 资金托管
        </span>
        <span className="inline-flex items-center gap-1">
          <Mail size={11} className="text-brand-500" /> 邮箱验证
        </span>
        <span className="inline-flex items-center gap-1">
          <Wallet size={11} className="text-brand-500" /> T+1 结算
        </span>
      </div>
    </AuthShell>
  )
}
