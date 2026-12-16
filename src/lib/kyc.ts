import {
  BadgeCheck,
  Briefcase,
  Building2,
  CreditCard,
  IdCard,
  Landmark,
  ListChecks,
  ReceiptText,
  Smartphone,
  Upload,
  UserRound,
  type LucideIcon,
} from 'lucide-react'

/* ════════════════════════════════════════════════════════════════
   会员认证（KYC）领域模型
   ── 三层身份：游客 → 注册账号（登录可进列表）→ 认证会员（可看详情 / 可发布 / 可交易）
   ── 会员档案双档：个人 / 企业，各自独立状态，并存但界面互斥
   ── 收款账户是独立认证：与会员认证解耦，先有会员再来绑卡
   ── 纯前端演示：无后端，图片本地压缩后存 localStorage
   ════════════════════════════════════════════════════════════════ */

export type KycKind = 'personal' | 'company'
export type KycStatus = 'none' | 'pending' | 'approved' | 'rejected'

export interface KycFile {
  name: string
  dataUrl: string
}

export interface KycRecord {
  status: KycStatus
  submittedAt?: string
  reviewedAt?: string
  /** 驳回原因 */
  note?: string
  data?: Record<string, string>
  files?: Record<string, KycFile>
}

/** 会员档案与收款档案共用这一结构（各自 personal / company 两档） */
export interface KycState {
  personal: KycRecord
  company: KycRecord
}

export const emptyKycState = (): KycState => ({
  personal: { status: 'none' },
  company: { status: 'none' },
})

export const KIND_LABEL: Record<KycKind, string> = {
  personal: '个人会员',
  company: '企业会员',
}

export const KIND_DESC: Record<KycKind, string> = {
  personal: '看详情 · 投标接活',
  company: '看详情 · 发布任务',
}

export const STATUS_LABEL: Record<KycStatus, string> = {
  none: '未认证',
  pending: '审核中',
  approved: '已认证',
  rejected: '已驳回',
}

export function statusTone(s: KycStatus): 'neutral' | 'warn' | 'ok' | 'danger' {
  return s === 'approved' ? 'ok' : s === 'pending' ? 'warn' : s === 'rejected' ? 'danger' : 'neutral'
}

/* ── 字段定义：一套迷你表单引擎，会员与收款共用 ── */
export type KycFieldType = 'text' | 'textarea' | 'date' | 'select' | 'phone' | 'upload' | 'agree'

export interface KycField {
  name: string
  label: string
  type: KycFieldType
  placeholder?: string
  hint?: string
  options?: string[]
  /** 两列并排（默认整行） */
  half?: boolean
  /** 选填：留空不拦，填了才校验 */
  optional?: boolean
  /** 随某个 select 的值动态改标签，如企业注册号按注册地切换 */
  labelWhen?: Record<string, string>
  /** 必须与另一字段完全一致（开户名 vs 实名、二次确认账号） */
  sameAs?: { field: string; name: string }
  /** agree 类型的条款列表 */
  items?: string[]
  maxLength?: number
}

export interface KycStep {
  key: string
  title: string
  desc: string
  icon: LucideIcon
  fields: KycField[]
}

const ID_TYPES = ['内地居民身份证', '港澳居民来往内地通行证', '港澳居民居住证', '台湾居民居住证', '护照']
const REGIONS = ['中国内地', '中国香港', '中国澳门', '中国台湾', '其他']
const BANKS = [
  '招商银行',
  '中国银行',
  '中国工商银行',
  '中国建设银行',
  '中国农业银行',
  '交通银行',
  '汇丰银行',
  '恒生银行',
  '中银香港',
]
const FIELDS = [
  '品牌与平面设计',
  'UI / UX 设计',
  '前端开发',
  '后端与运维',
  '短视频与剪辑',
  '摄影与后期',
  '文案与策划',
  '翻译与本地化',
  '运营与增长',
  '其他',
]

/* ── 个人会员 ── */
export const PERSONAL_STEPS: KycStep[] = [
  {
    key: 'notice',
    title: '认证须知',
    desc: '一个人一份档案。姓名、证件、人脸必须是同一个人。',
    icon: ListChecks,
    fields: [
      {
        name: 'acceptNotice',
        label: '我已阅读并同意以上要求',
        type: 'agree',
        items: [
          '会员认证只核验身份，不收取任何费用；收款账户在通过会员认证后单独绑定。',
          '证件与本人必须一致，姓名含生僻字请与证件保持完全相同的写法。',
          '提交后进入人工审核，通常 1 个工作日内出结果；驳回会写明原因，可修改重提。',
          '提供虚假资料将被永久限制交易，已结算款项可能被追回。',
        ],
      },
    ],
  },
  {
    key: 'identity',
    title: '基本信息',
    desc: '与证件完全一致，包括姓名中的生僻字与英文大小写。',
    icon: UserRound,
    fields: [
      { name: 'realName', label: '法定姓名', type: 'text', placeholder: '与证件一致', half: true },
      { name: 'nameEn', label: '英文名 / 拼音', type: 'text', placeholder: 'ZHENG HAO', half: true, optional: true },
      { name: 'gender', label: '性别', type: 'select', options: ['男', '女', '不愿透露'], half: true },
      { name: 'birthday', label: '出生日期', type: 'date', half: true },
      { name: 'nationality', label: '国籍 / 地区', type: 'select', options: REGIONS, half: true },
      { name: 'residence', label: '现居城市', type: 'text', placeholder: '如 中国 · 杭州', half: true },
      { name: 'idType', label: '证件类型', type: 'select', options: ID_TYPES, half: true },
      { name: 'idExpiry', label: '证件有效期至', type: 'date', half: true, hint: '长期有效可选 2099-12-31' },
      {
        name: 'idNumber',
        label: '证件号码',
        type: 'text',
        placeholder: '输入证件上的完整号码',
        maxLength: 20,
        hint: '身份证 18 位；护照填护照号，含字母。',
      },
      { name: 'idIssuer', label: '签发机关', type: 'text', placeholder: '如 杭州市公安局', half: true, optional: true },
    ],
  },
  {
    key: 'contact',
    title: '联系方式',
    desc: '手机号选填。填了用于订单与提现通知，不填则只走站内信与邮箱。',
    icon: Smartphone,
    fields: [
      {
        name: 'phone',
        label: '手机号',
        type: 'phone',
        optional: true,
        hint: '选填；境外号码请在左侧切换区号。',
      },
      {
        name: 'backupEmail',
        label: '备用邮箱',
        type: 'text',
        placeholder: 'name@example.com',
        half: true,
        optional: true,
        hint: '默认使用注册邮箱，可另填一个常用邮箱。',
      },
      { name: 'im', label: '微信 / WhatsApp', type: 'text', placeholder: '选填，仅用于交付沟通', half: true, optional: true },
    ],
  },
  {
    key: 'docs',
    title: '证件与本人',
    desc: '照片需四角完整、文字清晰，单张不超过 5MB。',
    icon: IdCard,
    fields: [
      { name: 'idFront', label: '证件人像面', type: 'upload', half: true, hint: '身份证正面 / 护照资料页' },
      { name: 'idBack', label: '证件国徽面', type: 'upload', half: true, hint: '护照可再传一次资料页' },
      {
        name: 'selfie',
        label: '手持证件照',
        type: 'upload',
        hint: '手持证件置于胸前，脸部与证件同时清晰；仅用于本人比对。',
      },
      {
        name: 'addressProof',
        label: '地址证明',
        type: 'upload',
        optional: true,
        hint: '选填。近三个月水电单、银行对账单或信用卡账单，含姓名与地址。',
      },
    ],
  },
  {
    key: 'career',
    title: '职业信息',
    desc: '决定你在专家会员中的展示位置，也帮我们匹配合适的任务单。',
    icon: Briefcase,
    fields: [
      {
        name: 'occupation',
        label: '职业身份',
        type: 'select',
        options: ['自由职业者', '全职在职', '学生', '创业者', '其他'],
        half: true,
      },
      { name: 'primaryField', label: '主攻领域', type: 'select', options: FIELDS, half: true },
      {
        name: 'experience',
        label: '从业年限',
        type: 'select',
        options: ['1 年以内', '1–3 年', '3–5 年', '5–10 年', '10 年以上'],
        half: true,
      },
      {
        name: 'rate',
        label: '期望时薪',
        type: 'text',
        placeholder: '如 300 / 小时',
        half: true,
        optional: true,
        hint: '选填，可稍后在报价单里细化。',
      },
      {
        name: 'skills',
        label: '技能标签',
        type: 'text',
        placeholder: '用逗号分隔，如 Figma, 品牌 VI, 动态设计',
        optional: true,
        maxLength: 80,
        hint: '选填，最多 6 个，会展示在认证会员卡片上。',
      },
      {
        name: 'bio',
        label: '个人简介',
        type: 'textarea',
        placeholder: '两三句话说明你擅长什么、服务过谁',
        optional: true,
        maxLength: 200,
      },
    ],
  },
  {
    key: 'confirm',
    title: '确认提交',
    desc: '提交后不可自行修改，如需更正请在「我的档案」里更新资料。',
    icon: BadgeCheck,
    fields: [
      {
        name: 'acceptTruth',
        label: '我确认以上资料真实有效',
        type: 'agree',
        items: [
          '资料真实、完整，证件为本人所有。',
          '同意平台在审核期留存证件影像，审核结束后按隐私政策处理。',
          '若资料变更（改名、换证件），我会主动更新并接受复审。',
        ],
      },
    ],
  },
]

/* ── 企业会员 ── */
export const COMPANY_STEPS: KycStep[] = [
  {
    key: 'notice',
    title: '认证须知',
    desc: '企业认证核的是主体，不是个人。对公账户在通过后单独绑定。',
    icon: ListChecks,
    fields: [
      {
        name: 'acceptNotice',
        label: '我已阅读并同意以上要求',
        type: 'agree',
        items: [
          '企业资料仅用于主体核验、合同签署与结算，不对外展示。',
          '营业执照 / 商业登记证需在有效期内，法人信息需与证件一致。',
          '经办人非法人本人时，须上传加盖公章的授权书。',
          '企业会员与个人会员可并存，界面一次只展示当前操作身份。',
        ],
      },
    ],
  },
  {
    key: 'entity',
    title: '主体信息',
    desc: '按注册地填写对应证照编号，内地与香港口径不同。',
    icon: Building2,
    fields: [
      { name: 'companyName', label: '企业名称', type: 'text', placeholder: '营业执照 / 商业登记证上的全称' },
      { name: 'companyNameEn', label: '英文名称', type: 'text', placeholder: '选填，无则留空', optional: true },
      { name: 'regRegion', label: '注册地', type: 'select', options: ['中国内地', '中国香港'], half: true },
      {
        name: 'regNumber',
        label: '统一社会信用代码',
        type: 'text',
        half: true,
        maxLength: 32,
        placeholder: '18 位',
        labelWhen: { 中国香港: '商业登记号（BR）' },
      },
      {
        name: 'companyType',
        label: '企业类型',
        type: 'select',
        options: ['有限责任公司', '股份有限公司', '个体工商户', '合伙企业', '其他'],
        half: true,
      },
      { name: 'industry', label: '所属行业', type: 'select', options: FIELDS, half: true },
      { name: 'foundedAt', label: '成立日期', type: 'date', half: true },
      {
        name: 'capital',
        label: '注册资本',
        type: 'text',
        placeholder: '如 500 万人民币',
        half: true,
        optional: true,
      },
      {
        name: 'staffSize',
        label: '员工规模',
        type: 'select',
        options: ['1–10 人', '11–50 人', '51–200 人', '200 人以上'],
        half: true,
      },
      { name: 'regAddress', label: '注册地址', type: 'text', half: true, placeholder: '证照上的注册地址' },
      {
        name: 'officeAddress',
        label: '实际办公地址',
        type: 'text',
        optional: true,
        placeholder: '选填，与注册地址不同时填写',
      },
    ],
  },
  {
    key: 'legal',
    title: '法人信息',
    desc: '法定代表人本人信息，用于签署电子合同。',
    icon: UserRound,
    fields: [
      { name: 'legalName', label: '法人姓名', type: 'text', half: true },
      { name: 'legalIdType', label: '证件类型', type: 'select', options: ID_TYPES, half: true },
      { name: 'legalIdNumber', label: '证件号码', type: 'text', maxLength: 20, placeholder: '证件上的完整号码' },
      { name: 'legalIdExpiry', label: '证件有效期至', type: 'date', half: true },
      {
        name: 'legalPhone',
        label: '法人手机号',
        type: 'phone',
        optional: true,
        hint: '选填，用于法人意愿核验，不会用于营销。',
      },
    ],
  },
  {
    key: 'contact',
    title: '经办人',
    desc: '平台的所有通知都发给这个人，需能随时接听电话。',
    icon: Smartphone,
    fields: [
      { name: 'agentName', label: '经办人姓名', type: 'text', half: true },
      { name: 'agentRole', label: '与法人关系', type: 'select', options: ['法人本人', '授权经办人', '员工'], half: true },
      { name: 'agentTitle', label: '职位', type: 'text', placeholder: '如 采购经理', half: true },
      { name: 'agentEmail', label: '企业邮箱', type: 'text', placeholder: 'name@company.com', half: true },
      {
        name: 'agentPhone',
        label: '手机号',
        type: 'phone',
        optional: true,
        hint: '选填；填了会收到订单与结算短信。',
      },
    ],
  },
  {
    key: 'docs',
    title: '证照上传',
    desc: '证照需在有效期内、四角完整；授权书需加盖公章。',
    icon: Upload,
    fields: [
      { name: 'license', label: '营业执照 / 商业登记证', type: 'upload', half: true, hint: '内地传营业执照，香港传 BR' },
      { name: 'authorization', label: '授权委托书', type: 'upload', half: true, hint: '经办人非法人时必传，需盖章' },
      { name: 'officePhoto', label: '办公场所照片', type: 'upload', hint: '含门牌或公司标识，用于辅助核验。' },
      {
        name: 'bankPermit',
        label: '开户许可证',
        type: 'upload',
        optional: true,
        hint: '选填。有则上传可加快审核，没有可在绑定收款账户时补。',
      },
    ],
  },
  {
    key: 'finance',
    title: '开票信息',
    desc: '结算后需要发票时按这里的信息开具，可稍后在钱包里修改。',
    icon: ReceiptText,
    fields: [
      {
        name: 'invoiceType',
        label: '开票类型',
        type: 'select',
        options: ['增值税专用发票', '增值税普通发票', '暂不开票'],
        half: true,
      },
      {
        name: 'invoiceTitle',
        label: '发票抬头',
        type: 'text',
        half: true,
        optional: true,
        placeholder: '默认与企业名称一致',
      },
      {
        name: 'taxNumber',
        label: '纳税人识别号',
        type: 'text',
        half: true,
        optional: true,
        placeholder: '一般与统一社会信用代码相同',
        maxLength: 32,
      },
    ],
  },
  {
    key: 'confirm',
    title: '确认提交',
    desc: '提交后不可自行修改，如需更正请在「我的档案」里更新资料。',
    icon: BadgeCheck,
    fields: [
      {
        name: 'acceptTruth',
        label: '我确认以上资料真实有效',
        type: 'agree',
        items: [
          '企业主体真实存续，证照与公章真实有效。',
          '授权经办人已获得企业正式授权，可代表企业签署平台协议。',
        ],
      },
    ],
  },
]

/* ── 收款账户：独立认证，与会员认证解耦 ── */
export const PAYOUT_PERSONAL_STEPS: KycStep[] = [
  {
    key: 'account',
    title: '本人银行卡',
    desc: '平台只向这张卡放款，开户名必须与会员认证的法定姓名一致。',
    icon: CreditCard,
    fields: [
      {
        name: 'bankAccountName',
        label: '开户名',
        type: 'text',
        placeholder: '与会员认证的法定姓名一致',
        sameAs: { field: 'realName', name: '法定姓名' },
      },
      { name: 'bankRegion', label: '开户地', type: 'select', options: ['中国内地', '中国香港'], half: true },
      { name: 'bankName', label: '开户银行', type: 'select', options: BANKS, half: true },
      { name: 'bankBranch', label: '开户支行', type: 'text', placeholder: '如 西湖支行', half: true },
      {
        name: 'currency',
        label: '结算币种',
        type: 'select',
        options: ['CNY 人民币', 'HKD 港币', 'USD 美元'],
        half: true,
      },
      {
        name: 'bankAccount',
        label: '银行账号',
        type: 'text',
        placeholder: '仅数字，不含空格',
        maxLength: 32,
        hint: '账号错误会导致放款失败，请逐位核对。',
      },
      {
        name: 'bankAccountConfirm',
        label: '确认账号',
        type: 'text',
        placeholder: '再输入一次',
        maxLength: 32,
        half: true,
        sameAs: { field: 'bankAccount', name: '银行账号' },
      },
      {
        name: 'bankStatement',
        label: '银行对账单 / 存折首页',
        type: 'upload',
        hint: '含姓名与完整卡号，用于核对账户归属。',
      },
      {
        name: 'acceptPayout',
        label: '我确认这张卡为本人所有',
        type: 'agree',
        items: [
          '开户名与本人法定姓名完全一致，不使用他人账户收款。',
          '如账户变更会主动更新，因账户错误导致的放款失败由本人承担。',
        ],
      },
    ],
  },
]

export const PAYOUT_COMPANY_STEPS: KycStep[] = [
  {
    key: 'account',
    title: '企业对公账户',
    desc: '只支持企业对公账户，个人卡无法通过审核；开户名须等于企业全称。',
    icon: Landmark,
    fields: [
      {
        name: 'bankAccountName',
        label: '开户名（企业全称）',
        type: 'text',
        placeholder: '与企业名称一致',
        sameAs: { field: 'companyName', name: '企业名称' },
      },
      { name: 'bankRegion', label: '开户地', type: 'select', options: ['中国内地', '中国香港'], half: true },
      { name: 'bankName', label: '开户银行', type: 'select', options: BANKS, half: true },
      { name: 'bankBranch', label: '开户支行', type: 'text', half: true },
      {
        name: 'currency',
        label: '结算币种',
        type: 'select',
        options: ['CNY 人民币', 'HKD 港币', 'USD 美元'],
        half: true,
      },
      { name: 'bankAccount', label: '对公账号', type: 'text', placeholder: '仅数字，不含空格', maxLength: 32 },
      {
        name: 'bankAccountConfirm',
        label: '确认账号',
        type: 'text',
        placeholder: '再输入一次',
        maxLength: 32,
        half: true,
        sameAs: { field: 'bankAccount', name: '对公账号' },
      },
      {
        name: 'swiftCode',
        label: 'SWIFT / BIC',
        type: 'text',
        placeholder: '选填，跨境收款时填写',
        half: true,
        optional: true,
        maxLength: 11,
      },
      {
        name: 'bankLicense',
        label: '开户许可证 / 银行开户证明',
        type: 'upload',
        hint: '需体现企业名称与账号。',
      },
      {
        name: 'acceptPayout',
        label: '我确认该账户为企业对公账户',
        type: 'agree',
        items: [
          '账户名称与企业全称完全一致，不使用个人账户收款。',
          '已获得企业授权办理结算与提现。',
        ],
      },
    ],
  },
]

export function stepsOf(kind: KycKind): KycStep[] {
  return kind === 'personal' ? PERSONAL_STEPS : COMPANY_STEPS
}

export function payoutStepsOf(kind: KycKind): KycStep[] {
  return kind === 'personal' ? PAYOUT_PERSONAL_STEPS : PAYOUT_COMPANY_STEPS
}

/** 已通过认证的档位（可能有 0 / 1 / 2 个） */
export function approvedKinds(kyc: KycState): KycKind[] {
  const out: KycKind[] = []
  if (kyc.personal.status === 'approved') out.push('personal')
  if (kyc.company.status === 'approved') out.push('company')
  return out
}

/**
 * 当前操作身份：优先用户手动选的，其次唯一已通过的那个。
 * 注意：这里不读 React state，纯函数，layout 与页面都能直接用。
 */
export function resolveActiveMember(kyc: KycState, active: KycKind | null): KycKind | null {
  const ok = approvedKinds(kyc)
  if (active && ok.includes(active)) return active
  return ok[0] ?? null
}

/** 兼容旧调用：任一档案已认证即视为会员 */
export function memberOf(kyc: KycState): KycKind | null {
  return approvedKinds(kyc)[0] ?? null
}

/** 任一档案在审核中即视为「已提交，等结果」 */
export function pendingKindOf(kyc: KycState): KycKind | null {
  if (kyc.personal.status === 'pending') return 'personal'
  if (kyc.company.status === 'pending') return 'company'
  return null
}

/** 收款账户状态：优先看当前操作身份那一档 */
export function payoutOf(payout: KycState, member: KycKind | null): KycRecord | null {
  if (!member) return null
  return payout[member]
}

/* ── 校验 ── */
export function validateField(
  f: KycField,
  data: Record<string, string>,
  files: Record<string, KycFile>,
): string | undefined {
  if (f.type === 'agree') return data[f.name] === '1' ? undefined : '请先勾选确认'

  if (f.type === 'upload') {
    if (files[f.name]) return undefined
    return f.optional ? undefined : `请上传${f.label}`
  }

  if (f.type === 'phone') {
    const p = (data[f.name] ?? '').replace(/\D/g, '')
    if (!p) return f.optional ? undefined : '请输入手机号'
    if (p.length < 6) return '请输入有效的手机号'
    return undefined
  }

  const v = (data[f.name] ?? '').trim()
  if (!v) return f.optional ? undefined : '此项必填'
  if (f.sameAs) {
    const other = (data[f.sameAs.field] ?? '').trim()
    if (other && v !== other) return `必须与${f.sameAs.name}完全一致`
  }
  if (f.type === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(v)) return '请选择日期'
  if (f.name === 'idNumber' && v.length < 6) return '证件号码位数不足'
  if (f.name === 'backupEmail' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return '邮箱格式不正确'
  return undefined
}

export function validateStep(
  step: KycStep,
  data: Record<string, string>,
  files: Record<string, KycFile>,
): Record<string, string> {
  const errs: Record<string, string> = {}
  for (const f of step.fields) {
    const e = validateField(f, data, files)
    if (e) errs[f.name] = e
  }
  return errs
}

/** 全量校验（单页表单用）：返回字段 → 错误 */
export function validateAll(
  steps: KycStep[],
  data: Record<string, string>,
  files: Record<string, KycFile>,
): Record<string, string> {
  return steps.reduce<Record<string, string>>(
    (acc, s) => ({ ...acc, ...validateStep(s, data, files) }),
    {},
  )
}

/** 某字段的展示值：上传类显示文件名，select 原样，agree 显示已确认 */
export function displayValue(
  f: KycField,
  data: Record<string, string>,
  files: Record<string, KycFile>,
): string {
  if (f.type === 'upload') return files[f.name]?.name ?? '—'
  if (f.type === 'agree') return data[f.name] === '1' ? '已确认' : '—'
  if (f.type === 'phone') {
    const v = data[f.name]
    if (!v) return '未填写'
    return `${data[`${f.name}Country`] ?? '+86'} ${v}`
  }
  const v = data[f.name]?.trim()
  if (!v) return f.optional ? '未填写' : '—'
  return v
}

/** 动态标签：注册号随注册地变、证件相关可随证件类型变 */
export function labelOf(f: KycField, data: Record<string, string>): string {
  const dyn = f.labelWhen
  if (!dyn) return f.label
  return dyn[data.regRegion ?? ''] ?? dyn[data.idType ?? ''] ?? f.label
}
