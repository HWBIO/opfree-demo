import { useEffect } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ShieldCheck, UserCheck, Wallet as WalletIcon } from 'lucide-react'
import { PublicLayout } from './components/layout/PublicLayout'
import { RequireLogin } from './components/shared/LoginGate'
import { RequireMember } from './components/shared/RequireMember'
import { DashboardLayout } from './components/layout/DashboardLayout'
import { AdminLayout } from './components/layout/AdminLayout'
import { Home } from './pages/Home'
import { Ask } from './pages/Ask'
import { Services } from './pages/Services'
import { ServiceDetail } from './pages/ServiceDetail'
import { Tasks } from './pages/Tasks'
import { TaskDetail } from './pages/TaskDetail'
import { JobDetail } from './pages/JobDetail'
import { Publish } from './pages/Publish'
import { Talents } from './pages/Talents'
import { FreelancerProfile } from './pages/FreelancerProfile'
import { About } from './pages/About'
import { News } from './pages/News'
import { NewsDetail } from './pages/NewsDetail'
import { Events } from './pages/Events'
import { EventDetail } from './pages/EventDetail'
import { Login, Register } from './pages/Auth'
import { Dashboard } from './pages/dashboard/Dashboard'
import { Orders } from './pages/dashboard/Orders'
import { OrderDetail } from './pages/dashboard/OrderDetail'
import { Messages } from './pages/dashboard/Messages'
import { Wallet } from './pages/dashboard/Wallet'
import { MyServices } from './pages/dashboard/MyServices'
import { Portfolio } from './pages/dashboard/Portfolio'
import { Quote } from './pages/dashboard/Quote'
import { Reviews } from './pages/dashboard/Reviews'
import { Kyc } from './pages/dashboard/Kyc'
import { Payout } from './pages/dashboard/Payout'
import { Profile } from './pages/dashboard/Profile'
import { AdminOverview } from './pages/admin/Overview'
import { AdminUsers } from './pages/admin/Users'
import { AdminServices } from './pages/admin/Services'
import { AdminOrders } from './pages/admin/Orders'
import { AdminFinance } from './pages/admin/Finance'
import { AdminPayouts } from './pages/admin/Payouts'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])
  return null
}

function NotFound() {
  return (
    <div className="wrap py-28 text-center">
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-600">404</p>
      <h1 className="mt-3 text-[32px] font-black tracking-tight text-ink-900">页面不存在</h1>
      <p className="mt-2 text-[13.5px] text-ink-400">链接可能已失效，或者你输错了地址。</p>
      <div className="mt-7 flex justify-center gap-3">
        <Link
          to="/"
          className="inline-flex h-11 items-center rounded-[8px] bg-brand-600 px-5 text-[13.5px] font-semibold text-white"
        >
          回到首页
        </Link>
        <Link
          to="/services"
          className="inline-flex h-11 items-center rounded-[8px] border border-line bg-white px-5 text-[13.5px] font-semibold text-ink-900"
        >
          逛服务市场
        </Link>
      </div>
    </div>
  )
}

// 子路径部署（GitHub Pages /opfree-demo/）时，路由也要挂到同一个 basename 上
const BASENAME = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

export default function App() {
  return (
    <BrowserRouter basename={BASENAME}>
      <ScrollToTop />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          {/* Wade 对话式检索：意图解析 + 结果，公开可访问 */}
          <Route path="/ask" element={<Ask />} />
          <Route path="/services" element={<Services />} />
          {/* 详情页需登录：未登录用对话框拦截，关闭即退回频道列表 */}
          <Route
            path="/services/:id"
            element={
              <RequireMember backTo="/services" channel="服务市场">
                <ServiceDetail />
              </RequireMember>
            }
          />
          <Route path="/tasks" element={<Tasks />} />
          {/* 工作大厅里两种条目：外包任务单走 /tasks/:id，招聘职位走 /jobs/:id */}
          <Route
            path="/tasks/:id"
            element={
              <RequireMember backTo="/tasks" channel="工作大厅">
                <TaskDetail />
              </RequireMember>
            }
          />
          <Route
            path="/jobs/:id"
            element={
              <RequireMember
                backTo="/tasks"
                channel="工作大厅"
                title="职位详情只对会员开放"
              >
                <JobDetail />
              </RequireMember>
            }
          />
          {/* 发任务单需登录：未登录不允许进入发布页 */}
          <Route
            path="/publish"
            element={
              <RequireMember
                backTo="/"
                channel="发布任务单"
                title="发布任务单需要先完成会员认证"
                body="任务单会推送给 2,000+ 认证会员，报价、里程碑与结算都挂在这个账号下——认证后才能发布，也能避免无效任务单与恶意压价。"
                loginTitle="登录后才能发布任务单"
                loginDesc="发布任务单需要一个实名账号，报价与结算才落得到你手里。"
                loginBody="任务单会推送给 2,000+ 认证会员，报价、里程碑与结算也都挂在这个账号下——所以先确认你是谁，再写任务单。"
                loginPoints={[
                  [ShieldCheck, '任务单内容、预算区间与截止时间仅登录后填写'],
                  [UserCheck, '实名认证后才能发布，避免无效任务单与恶意压价'],
                  [WalletIcon, '托管付款走你的账户，验收与退款记录全程留痕'],
                ]}
              >
                <Publish />
              </RequireMember>
            }
          />

          <Route path="/talents" element={<Talents />} />
          <Route path="/events" element={<Events />} />
          {/* OPC资讯：政策原文与转载访谈，公开可读（与「关于我们」同级） */}
          <Route path="/news" element={<News />} />
          <Route path="/news/:id" element={<NewsDetail />} />
          <Route
            path="/events/:id"
            element={
              <RequireLogin backTo="/events" channel="参加活动">
                <EventDetail />
              </RequireLogin>
            }
          />
          <Route
            path="/u/:username"
            element={
              <RequireLogin backTo="/talents" channel="专家会员">
                <FreelancerProfile />
              </RequireLogin>
            }
          />
          <Route path="/about" element={<About />} />
          {/* 旧链接兜底：/how-it-works 永久指向「关于我们」 */}
          <Route path="/how-it-works" element={<Navigate to="/about" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="orders" element={<Orders />} />
          <Route path="orders/:id" element={<OrderDetail />} />
          <Route path="messages" element={<Messages />} />
          <Route path="wallet" element={<Wallet />} />
          <Route path="services" element={<MyServices />} />
          <Route path="portfolio" element={<Portfolio />} />
          <Route path="quotes" element={<Quote />} />
          <Route path="reviews" element={<Reviews />} />
          {/* 会员认证：必须先登录（账号层），再补会员档案（会员层） */}
          <Route
            path="kyc"
            element={
              <RequireLogin
                backTo="/"
                channel="会员认证"
                title="登录后才能做会员认证"
                desc="会员档案挂在你自己的账号下，认证通过后发单、投标、结算才会放开。"
                body="认证要核验实名、证件与收款账户是否属于同一个人，这些资料不能游离在账号之外。"
              >
                <Kyc />
              </RequireLogin>
            }
          />
          <Route path="profile" element={<Profile />} />
          <Route path="payout" element={<Payout />} />
        </Route>

        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminOverview />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="services" element={<AdminServices />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="finance" element={<AdminFinance />} />
          <Route path="payouts" element={<AdminPayouts />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
