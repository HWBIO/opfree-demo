# OPFree

OPFree 官网前端高保真工程：面向青年 OPC（一人公司）与 Freelancer 的在线社区与全球对接平台，立足湾港澳，链接内地与东盟，面向全球。

- **业务参照**：Fiverr/tabao式“服务商品”、发案+接案+里程碑托管
- **视觉参照**：科技感：亮白底、大留白、细边框卡片、极小阴影、小号大写英文标签；配色：OPFree品牌四色
- **形态**：纯前端高保真站点 · Mock 数据 + localStorage 持久化 · 简体中文双语展示

## 品牌与配色

| 用途 | 色值 | 令牌 |
|---|---|---|
| 主色 · 深海军蓝（logo 字标） | `#022a67` | `brand-600`，同时是 `ink-900`（标题/深色面板） |
| 强调 · 品牌红（logo 圆环） | `#ea453d` | `ember-400`，语义 `danger` |
| 强调 · 品牌橙（logo 弧线） | `#f36d34` | `flame-400`，语义 `warn`、评分星、外包轨标识 |
| 浅蓝（logo 箭头） | `#3fa3dc` | `sky-400`，次级信息、图表第二序列 |

- **logo 资产**：`public/brand/opfree-lockup.png`（浅底）、`opfree-lockup-light.png`（深底）、`opfree-mark.png`（仅图形）、`opfree-mark-512.png`、`public/favicon.png`
- **用法**：`import { Logo, LogoMark } from '../shared/Logo'` → `<Logo height={30} />` / `<Logo variant="light" />`
- **双轨色彩语义**：服务商品轨＝深蓝，外包任务轨＝橙，红只用于紧迫/风险（逾期、争议、退款）

## 品牌文案与收费口径（全站统一）

- **主 Slogan**：`让本地人才，接全球项目`（暂不设副 Slogan）
- **定位**：青年 OPC（一人公司）× Freelancer 发展平台 / 在线社区 · 全球对接；立足湾港澳，链接内地与东盟，面向全球
- **收费口径**：`0 会员费 · 0 行政费 · 0 项目抽成（0 佣金）`。`BRAND.commissionService` / `BRAND.commissionTask` 均为 0；订单 `fee`、会员中心收入结算、运营后台概览与结算页均按 0 佣金展示。旧 localStorage 订单加载时自动将 `fee` 归零。
- **第三方通道成本**：平台侧不收取项目佣金；支付、提现等环节产生的第三方通道成本由用户按实际发生额承担，平台不代垫。统一文案见 `BRAND.feeNote`，已展示于首页信任条与底部 CTA、关于页费用区与 FAQ、页脚、注册协议、任务/服务详情、提现弹窗与后台财务页。
- **联系邮箱**：`hello@opfree.net`（`BRAND.email`，用于页脚、报价单与活动通知）。
- **频道命名**：维持现状（`OPC资讯`、`专家会员` 频道名与 `认证会员` 身份名不变）。演示环境提示待接入真实后端后处理；首页 mock 评价、案例/成员数据与 Banner 按现方案保留。正式 `opfree.net` 上线另配正式构建与部署环境（不注入 `VITE_NOINDEX`）。
- **SEO**：正式域名为 `https://opfree.net`。`index.html` 提供默认 title / description / canonical / OG / Organization+WebSite JSON-LD；公共主频道通过 `lib/seo.ts` 的 `usePageMeta` 写入路由级标题、描述与 canonical；`public/robots.txt`、`public/sitemap.xml` 已按正式域名配置。演示站部署（GitHub Actions）注入 `VITE_NOINDEX=1` 自动加 `noindex,nofollow`；正式官网构建不要设置该变量。上线前仍需预渲染（SSG）以适配不执行 JS 的中国搜索引擎。
- **暂缓内容**：官方介绍文档中的顾问/合作伙伴名单、RWA·Token 相关内容按合规要求暂不上线。

## 启动

```bash
cd web
npm install
npm run dev      # http://127.0.0.1:5173
npm run build    # 产物在 dist/
```

> ⚠️ **类型检查必须指定子项目**：`tsconfig.json` 只有 `files: []` + references，直接跑 `npx tsc --noEmit` 什么都不检查、永远返回 0（假绿）。正确命令：
> `npx tsc -p tsconfig.app.json --noEmit`

## 页面清单（29 个路由）

**公共区**

| 路由 | 页面 |
|---|---|
| `/` | 首页（首屏双模式搜索 + 首屏信任条、双轨入口、精选服务 8 条、在招外包任务 8 条、专家会员、三零承诺、评价、CTA） |
| `/ask` | **Wade 对话式检索**（意图解析 → 理解标签 → 服务/任务/人才结果 → 可多轮追问） |
| `/services` | 服务市场（分类/预算/在线/工期筛选 + 排序 + 搜索） |
| `/services/:id` | 服务详情（画廊封面、三档套餐切换、交付清单、FAQ、评价、下单弹窗） |
| `/tasks` | **工作大厅**（组合式筛选：一级 全部/全职/兼职 互斥 + 二级分类下拉多选；任务单与招聘职位混排；最新/预算/截止排序） |
| `/tasks/:id` | 外包任务单详情（预算、发布方信用、投标弹窗） |
| `/jobs/:id` | **招聘职位详情**（雇主卡、职责/资历/待遇/申请方式 JD 分块、申请弹窗、原始来源外链） |
| `/publish` | 发布任务单（三步向导，发布后真实写入工作大厅；未登录被拦截） |
| `/talents` | 专家会员（技能筛选 + 搜索，整卡可点） |
| `/events` | 参加活动（活动列表：全部/报名中/报名已结束 三档筛选 + 双列卡片，真实头图） |
| `/events/:id` | 活动详情（封面、关键信息四宫格、详情/亮点/日程/嘉宾/须知/FAQ、右侧报名卡 + 主办方 + 已报名，移动端吸底报名条） |
| `/u/:username` | 会员主页（可靠性指标、在售服务、作品集、评价） |
| `/news` | OPC 资讯（内容类型一级筛选；置顶大图卡 + 左图右文「图 + 标 + 导语」信息流） |
| `/news/:id` | 资讯详情（发文机关/来源、日期、原文外链、摘要区图片橱窗/视频容器、分节正文、补贴高亮、同类条目；公开可读） |
| `/about` | 关于我们（定位首屏、双轨对比表、托管流程、0 佣金费用、7 分类、四步流程、FAQ；旧 `/how-it-works` 自动 301 到此处） |
| `/login` `/register` | 登录 / 注册 |

**详情页 / 发布页访问控制**

除「关于我们」外，四个频道的详情页（`/services/:id`、`/tasks/:id`、`/jobs/:id`、`/events/:id`、`/u/:username`）与**发布任务单页 `/publish`**都包在 `RequireLogin`（`components/shared/LoginGate.tsx`）里：未登录时只渲染一张空画布 + 登录拦截对话框，页面内容完全不挂载，因此不存在"先渲染再遮住"的信息泄露。

- 对话框两个出口：**返回列表 / 回到首页**（`backTo`）与 **去登录**（`/login?next=<当前 pathname>`）。
- 登录页读取 `?next`，登录成功后直接回到原本要看的详情页 / 发布页；注册链接同样透传 `next`。
- `RequireLogin` 支持按场景改写文案：`title` / `desc` / `body` / `points`，详情页用默认文案，发布页传「登录后才能发布需求」那套。
- 列表页、首页不设拦截，未登录可自由浏览。
- **全站已无面包屑导航**：服务市场、任务大厅两个列表页顶部的「首页 / 服务市场」「首页 / 任务大厅」，以及服务详情、任务详情、活动详情、发布页顶部的「返回 xxx / 类型」横条全部移除，页面直接从 eyebrow 标题带或横幅图开始（头部容器统一 `py-10`，与活动列表页同一节奏）。

**OPC 资讯（`/news`）**

导航里位于「关于我们」左侧，是站内唯一「内容型」频道，三类内容混排：政策原文、项目访谈、行业观察（原「创业者访谈」已改名）。

| 数据文件 | 内容 |
|---|---|
| `lib/news.ts` | 类型、转载项目访谈与行业观察、排序与查询工具 |
| `lib/news-policies.ts` | 10 份政策原文（分节、补贴亮点、发文机关、原文链接） |
| `public/news/wanaka/` | 置顶报道的封面 + 6 张橱窗配图（取自 36 氪原文） |

- **一级筛选只有内容类型**：全部 / 政策原文 / 项目访谈 / 行业观察（带条数）。原「地区 / 城市」两级筛选已从界面删除，`NEWS_CITY_GROUPS` / `matchesCity` 仍保留在 `lib/news.ts` 但不再驱动 UI。
- **列表版式**：36 氪信息流式「图 + 标 + 导语」——置顶条目（`featured: true`）用大图卡（封面 + 置顶标 + 类型标签 + 标题 + 3 行导语 + 来源），其余为左侧 16:10 缩略图 + 右列（类型标签 / 标题 / 2 行导语 / 来源·日期）。无图条目由 `components/shared/NewsCover.tsx` 生成品牌渐变占位封面（类型色 + 图标 + 关键词），整列对齐、不破图不依赖外链。
- **城市只在政策出现**：列表行的城市小标签、详情页的「地区 · 城市」标签都只在 `kind === 'policy'` 时渲染；访谈 / 观察的详情右栏是「同类阅读」，条目只带日期不带城市。
- **摘要区分**：详情页摘要区在有 `item.media` 时渲染白色阴影卡 + `components/shared/MediaShowcase.tsx`（图片横向滑轨橱窗：首图大 / 露边下一张、`n / 总数` 计数、圆形箭头、点图开灯箱支持 ← → Esc；`type: 'video'` 走原生 `<video>` 容器，字段已备好待填片源）；普通资讯保持原来的浅蓝纯文字摘要卡。
- **置顶报道**：`talk-zhang-yang-wanaka`（36 氪 · 未来人类实验室，2026-12-15，AI 生成摘要）带 `featured`、`cover`（`objectPosition: 84% 50%` 保住右侧 Future Lab 字标）与 6 图橱窗；`region: '海外'` 为新增的 `NewsArea` 成员。
- **可信度处理**：政策标发文机关 + 文号 + 政府网站原文链接；访谈与观察标「转载 · 媒体名」并附原文外链，正文为摘编，底部注明版权归属。
- **不设登录拦截**：资讯是公开信息，与「关于我们」同级处理（与详情页那套拦截不同）。

**频道标题（双端两套）**

`components/ui/primitives.tsx` 的 `ChannelTitle` 统一公共频道页头，按 768px 断点分两套：

| | PC（≥768px） | mobile（<768px） |
|---|---|---|
| eyebrow 英文小字 | 显示（`hidden md:block` 包裹） | **不渲染** —— 中英互斥，只留中文 |
| 中文标题 | 30px（关于我们 42px） | **21px**（关于我们 24px） |
| 辅助说明文案 | 显示 | **不渲染**，节省页头高度 |
| 页头上下内边距 | `py-10` | `py-6` |

覆盖：服务市场、任务大厅、专家会员、参加活动、关于我们、发布需求，以及会员中心 8 个内页（标题 24→20px）。

- **页头统一标准**：服务市场 / 工作大厅 / 专家会员 / 参加活动 / OPC 资讯共用 `ChannelHead`（eyebrow 悬浮、标题与可选搜索同一行，行盒最小高度移动端 40px / 桌面 44px），页头带 `py-6 md:py-10`，标题下筛选胶囊统一 `mt-7`；参加活动与 OPC 资讯不带搜索框也保持同一行高与间距。

> 两个和 `.eyebrow` 有关的坑（都在 `index.css` 的 `@layer utilities` 里）：
> 1. **`display` 压不住**：`.eyebrow` 自带 `display:inline-block`，与 Tailwind 的 `hidden` 同层且声明在后，直接写 `className="eyebrow hidden …"` 会被覆盖失效 —— 必须用外层 `<div className="hidden md:block">` 收起。
> 2. **`color` 曾经压不住（已修）**：`.eyebrow` 原来直接写 `color: brand-600`，深色区块写 `eyebrow text-brand-300` 时颜色改不动 —— 深蓝字贴在深蓝底上等于隐形。现在颜色单独放进 `:where(.eyebrow)`（特异性 0），`text-*` 可以正常覆盖。

**会员中心**（`/dashboard/*`）

工作台 · 我的订单（买家/卖家 + 状态筛选）· 订单详情（里程碑放款、交付物、争议、评价）· 站内消息 · 我的服务 · 作品集（拖拽排序/增删改）· 报价单（实时 A4 预览）· 评价管理 · 钱包与提现

**运营后台**（`/admin/*`）

运营概览（GMV/客单价 KPI + GMV 趋势图 + 分类柱状图 + 平台收费项）· 用户与认证 · 服务审核 · 订单仲裁 · 结算与出款（月份/分类/批次三视图，0 佣金口径）· 提现审批

## 架构

```
src/
  lib/          types.ts（领域模型）· mock.ts（种子数据）· jobs.ts（12 条招聘职位，含 JD 分块）· news.ts / news-policies.ts（OPC 资讯）· wade.ts（意图解析 + 检索）· store.tsx（状态 + 动作 + 持久化）· utils.ts（金额/时间/样式工具）
  components/
    ui/         Button · Card/Badge/Stars/Progress/Stat · Field/Toggle · Modal · Tabs 分段控件
    layout/     SiteHeader + SiteFooter · PublicLayout · DashboardLayout · AdminLayout
    shared/     ServiceCover/CategoryIcon/Portrait（纯 CSS 封面，零外部图片）· 各种卡片 · BottomPromoBar（首页底部常驻双入口）
  pages/        公共页 / dashboard / admin
```

- **金额**：内部统一以 USD 存储，展示层按 `RATES` 汇率换算，`money()` 统一格式化；顶栏可切 USD/CNY。
- **样式**：Tailwind v4 `@theme` 定义品牌色/中性色/语义色令牌；`cn()` 用 tailwind-merge 消解类名冲突，保证组件变体可被安全覆盖。
- **封面**：全部由 CSS 渐变 + 分类图标 + 色板生成，不依赖任何外链图片，离线可用。
- **持久化**：`localStorage['opfree.state.v1']`，后台侧边栏底部可「重置演示数据」。

**首页底部双入口条**（`components/shared/BottomPromoBar.tsx`）

1:1 复刻猪八戒首页 `.home-ylc-fold` 折叠态：`fixed bottom` 全宽 80px 黑条（`rgba(0,0,0,.8)`），内层 1190 居中分左右两半，每半＝小人插画（高 116、`top:-36` 探出条外）+ 文字图（高 40、`top:20`、右 20 左 12 内边距）+ 圆形箭头（28×28、`top:25`），左半右缘另有一条 45° 白色斜切高光；右上角 31×31 关闭按钮。左右分别跳 `/publish` 与 `/register`。

- 素材在 `public/promo/`（7 张 PNG，共 168KB），从原站取回本地化，不依赖对方域名。
- 断点：≥1200 原版；768–1199 收掉小人、文字图降到 32px（复用原站 `is-no-active` 的降级思路）；<768 改上下两行、文字图 20px，避免 745px 宽的文字图在 195px 半区溢出。
- 关闭后写 `localStorage['opfree.promoBar.closed']`，刷新不再出现；清掉该 key 即恢复。


## 会员认证（KYC）与收款账户

三层身份：**游客 → 注册账号 → 认证会员**。登录只拿到账号；会员认证是第二道门，**详情页 / 发布任务单都要求会员**；收款账户是第三件、也是独立的一件事。

### 会员认证

- **单页铺开**：所有区块一次渲染（不再是分步向导），桌面左侧锚点目录 + 顶部进度、移动端横向锚点条；底部一次提交，失败自动滚到第一个错误字段。
- **双档案并存、界面互斥**：`kyc.personal` 与 `kyc.company` 同时存在，Tab 切换才换一份，不同屏打架。
- **个人 6 区块**：认证须知 → 基本信息（姓名/英文名/性别/生日/国籍/现居/证件四项） → 联系方式（手机选填、备用邮箱、IM） → 证件与本人（人像面/国徽面/手持，地址证明选填） → 职业信息（职业身份/主攻领域/从业年限/期望时薪/技能标签/简介） → 确认提交。
- **企业 7 区块**：认证须知 → 主体信息（企业名称/英文名/注册地/注册号/企业类型/行业/成立日期/注册资本/员工规模/注册地址/办公地址） → 法人信息（含法人手机，选填） → 经办人 → 证照上传（执照/授权书/办公场所/开户许可证选填） → 开票信息（类型/抬头/税号） → 确认提交。
- **状态机**：`none / pending / approved / rejected`；驳回带原因并保留已填内容，改完重提。
- **当前操作身份**：`store.activeMember` 记录手动选定的档位；两档都通过后在「我的档案」或站点头像弹窗里切换，`resolveActiveMember()` 兜底取唯一已认证那档。
- **全站催办条** `components/shared/MemberBar.tsx`：已登录且未认证时，除 `/about`、`/login`、`/register`、`/admin`、`/dashboard/kyc` 外所有页面底部常驻；与首页 `BottomPromoBar` 互斥（催办条优先）。
- **前后台联动**：提交写入 `adminUsers` 一行（`me-personal` / `me-company`，待审核），后台可「通过 / 驳回 / 查看资料」；前台也提供「模拟审核」按钮。

### 收款账户（独立认证）

- 与会员认证解耦：`payout.personal` / `payout.company` 两组记录，各自 `none/pending/approved/rejected`，换卡不用重做实名。
- 只有已通过会员认证的档位能绑：个人卡（开户名须等于法定姓名）或对公账户（开户名须等于企业全称）。
- 校验含「账号二次确认」，摘要与卡片上卡号一律打码（`•••• •••• 6789`）。
- 入口：工作台侧栏「收款账户」、钱包「结算账户」卡、会员卡底部、「我的档案」。
- 无后端：`FileReader` + canvas 压到长边 520px / JPEG 0.72 存 localStorage，不做 OCR、不真打款验证。

### 会员闸门

`components/shared/RequireMember.tsx`：`/services/:id`、`/tasks/:id`、`/jobs/:id`、`/publish` 四类入口。未登录 → 登录弹窗；已登录未认证 → 会员认证弹窗（审核中则给「查看审核进度」）；已认证放行。

## 演示路径

1. 首页 → 服务市场 → 打开任一服务 → 选套餐 → 下单（订单进入「我的订单」）
2. 发布需求向导 → 发布后回到任务大厅，新任务排在最前
3. 订单详情 → 待验收里程碑 → 验收并放款 → 评价
4. 后台 → 服务审核 / 订单仲裁 / 提现审批 均可实际操作并写入状态
5. 任意页底部催办条「完成会员认证」→ 选个人 / 企业 → 单页填完 → 提交 → 模拟审核通过 → 催办条消失、会员卡出现
6. 未认证时点任一任务 / 服务 / 职位详情或「发布任务单」→ 被会员闸门拦住 → 去认证
7. 「我的档案」→ 两档都认证后切换当前身份；「收款账户」→ 绑卡 → 模拟核验通过 → 钱包页显示尾号

## 已知限制

- 无后端：注册为「邮箱 + 邮箱验证码 + 密码」三步，验证码固定 `888888`（不真发信）；密码只填一次、可切换明文；登录为任意邮箱 + 6 位密码。数据仅存本地，刷新保留、换浏览器重置。
- **Wade 是本地规则引擎，不是真模型**：`lib/wade.ts` 用「分类别名表 + 技能词表 + 槽位抽取（预算/工期/意图类型）」模拟意图理解，零成本、零延迟、可离线；不理解为「模型变傻了」时，先看 `CATEGORY_ALIASES` 是否缺词。换真 LLM 只需把 `parseIntent()` 换成一次 API 调用并返回同结构 `WadeIntent`，检索、排序、文案、UI 均不用改。
- **预算按当前货币口径解析**：内部以 USD 存储，用户说「1 万内」按显示货币理解，跨币种时口径需人工确认。
- 无真实支付/上传：支付、导出 PDF、消息附件均为交互演示。
- 生产构建体积约 1MB（gzip 301KB），主因是 recharts；上线前建议对后台路由做 `lazy` 分包。

## 「参加活动」页

列表页结构对齐 flcopc.com/act，详情页结构对齐活动行（huodongxing），视觉统一用 OPFree 令牌。

- **数据**：`src/lib/mock.ts` 的 `events: EventItem[]`；字段（类型、价格、状态、标题、摘要、报名截止、主办方、城市+场馆、开始时间、已报名/容量、封面）在卡片与详情页**一一对应**，详情页只在此之上展开正文（`sections/highlights/agenda/guests/notices/faqs/host`）。
- **状态**：`open`（报名中）· `full`（名额已满）· `ended`（活动已结束）；筛选把后两者归入「报名已结束」，全量按报名截止时间（`signupEndAt`）倒序，筛选只过滤不重排。
- **封面双模式**：`EventCover`（`components/shared/visuals.tsx`）接受 `src`。
  - **有真实头图**（`EventItem.cover`）：卡片按 16:9 `object-cover` 裁切（海报比例 1.7 左右，几乎不丢内容）；详情页 21:9 横幅比海报更扁，改用「模糊铺底 + `object-contain`」，海报完整呈现、不切掉时间地点。容器尺寸一律不动。
  - **无图或加载失败**：回落品牌四色构图——细网格 + 双径向光晕 + 日期块 + 巨型英文肌理，按文案散列换位。
  - 现有 7 场活动均已配站内头图（`public/events/covers/`）；换图只改 `cover` 字段，`coverTone` 作为兜底背景色保留。
- **报名**：纯前端演示，点击后名额 +1、按钮转「已报名」并出现成功提示；无真实票务与短信。

## 「关于我们」视频位

顶部 banner 右侧是视频位，配置集中在 `src/lib/mock.ts` 的 `BRAND.aboutVideo`：

```ts
aboutVideo: [
  {
    provider: 'bilibili',
    id: 'BV13H4yzcEtX',
    label: '品牌片 · Bilibili',
    src: 'https://player.bilibili.com/player.html?isOutside=true&aid=…&bvid=BV13H4yzcEtX&cid=…&p=1',
  },
]
```

- `provider`：`bilibili`（填 BV 号）或 `youtube`（填 `watch?v=` 后的 ID）
- `src`（可选）：**完整播放地址**，给了就原样使用。B 站「嵌入代码」里常带 `aid` / `cid` / `p` / `isOutside`，只靠 BV 号拼不出来，照搬整串最稳
- `autoLoad`（组件参数）：`true` 直接挂播放器；`false`（默认）先画 CSS 封面、点按才加载 iframe
- 配两条时默认播第一条，播放卡下方提供源切换；只配一条则隐藏切换；设为 `[]` 整个视频位不渲染
- 当前「关于我们」用 `autoLoad`，一进页面就是 B 站播放器本体（B 站站外播放器默认静音自动播放）

## 首页 Banner 位

首屏右栏轮播，数据全在 `src/lib/banners.ts` 的 `HOMEBANNERS`（顺序即播放顺序，加一条就多一张），交互在 `src/components/shared/BannerCarousel.tsx`：自动播放 5.2s、悬停暂停、底部圆点、右上箭头、触摸滑动 40px、方向键切换。

三种形态按字段优先级：

| 形态 | 触发字段 | 说明 |
| --- | --- | --- |
| 视频卡 | `video` | 复用 `BRAND.aboutVideo`，封面点按后才挂 B 站 iframe；播放期间暂停自动轮播，切走自动停 |
| 整图 | `image` | 图片铺满 + 整块可点，投放图自带文案时不叠加文字 |
| 文字 | 无 | 渐变底 + 标题/描述/CTA/数据条，离线可看；图片 404 也会回落到这一版 |

图片版式（`layout` / `fit`）——两张投放图宽高比完全不同，不能一套裁法：

- `layout: 'band'`：宽幅图（如 2.66:1）**贴顶按原比例铺满宽度**，下半用站内深蓝文案带承接（标签 + 标题 + 描述 + CTA）。图里的标题不会被裁，也不会出现「图片没铺满」的空档。
- `fit: 'contain'`：整图居中完整显示，四周留白用同一张图放大 `blur-[70px]` 补满，图片边缘做 16px 羽化融入底色。适合比例接近 banner 位、裁切会切到主体的图。
- `fit: 'cover'`：裁切铺满（默认），适合比例基本一致的图。

素材放 `public/banner/`：`banner-1.jpg`（冬季招聘，1100×414）、`banner-2.jpg`（最佳雇主，1100×909），都已压到 2 倍屏够用的宽度、JPEG 86–88 质量（155–180 KB）。换图只改文件名或替换同名文件即可。


## 部署（GitHub Pages）

仓库：https://github.com/HWBIO/opfree-demo ，线上地址：https://hwbio.github.io/opfree-demo/

推送到 `main` 即自动部署，工作流在 `.github/workflows/deploy.yml`（`actions/upload-pages-artifact` + `actions/deploy-pages`）。仓库根目录就是应用根，`package.json` 在顶层。

| 环节 | 做法 |
| --- | --- |
| 构建 base | 构建时注入 `VITE_BASE_PATH=/opfree-demo/`，`vite.config.ts` 里 `base: process.env.VITE_BASE_PATH \|\| '/'`（本地仍是 `/`） |
| 路由 | `App.tsx` 的 `<BrowserRouter basename>` 取 `import.meta.env.BASE_URL`（去掉尾斜杠），站内 `<Link>` 自动带 `/opfree-demo/` 前缀 |
| public 资源 | **不要手写 `src="/brand/..."`**，统一用 `lib/asset.ts` 的 `asset('/brand/x.png')`（拼 `import.meta.env.BASE_URL`）。已接入：`Logo.tsx`、`BottomPromoBar.tsx`、`banners.ts`；`index.html` 里的 favicon / og:image 由 Vite 自动改写，无需处理 |
| SPA 深链 | 构建后 `cp dist/index.html dist/404.html`，刷新 `/opfree-demo/tasks/1` 这类路径由 404.html 接管再交给前端路由 |
| 首次启用 | 仓库 Settings → Pages → Build and deployment → Source 选 **GitHub Actions**（只需点一次） |

本地验证子路径：`VITE_BASE_PATH=/opfree-demo/ npm run build`，看 `dist/index.html` 里资源是否都带 `/opfree-demo/` 前缀；本地开发仍是 `npm run serve:dev`（http://127.0.0.1:5173/）。
