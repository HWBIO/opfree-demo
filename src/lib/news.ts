import { asset } from './asset'
import { policies } from './news-policies'

/** OPC资讯：政策原文 + 转载访谈 + 行业观察 */
export type NewsKind = 'policy' | 'interview' | 'industry'

/** 四大区，与筛选器一一对应 */
export const NEWS_REGIONS = ['大湾区', '长三角', '京津冀', '中西南'] as const
export type NewsRegion = (typeof NEWS_REGIONS)[number]
/** 资讯归属地区：四大区 + 海外（出海项目没有国内城市） */
export type NewsArea = NewsRegion | '海外'

/**
 * 每个区域下的城市。列表页的城市筛选完全由这份数据驱动 ——
 * 以后加城市（比如珠海、东莞、苏州）只改这里，页面不用动。
 */
export const NEWS_CITY_GROUPS: Record<NewsRegion, string[]> = {
  大湾区: ['广州', '深圳', '珠海', '佛山', '东莞', '香港'],
  长三角: ['上海', '杭州'],
  京津冀: ['北京'],
  中西南: ['成都', '昆明'],
}

/** 城市 → 所属省级行政区。省级政策（如「广东」「四川」）要能在下辖城市的筛选里露出来 */
const PROVINCE_OF_CITY: Record<string, string> = {
  广州: '广东',
  深圳: '广东',
  珠海: '广东',
  佛山: '广东',
  东莞: '广东',
  香港: '香港',
  上海: '上海',
  杭州: '浙江',
  北京: '北京',
  成都: '四川',
  昆明: '云南',
}

export const NEWS_KIND_LABEL: Record<NewsKind, string> = {
  policy: '政策原文',
  interview: '项目访谈',
  industry: '行业观察',
}

export interface NewsArticle {
  title: string
  content: string
  /** 政策里的「补贴／支持力度」原文，单独高亮 */
  highlight?: string
}

export interface NewsSection {
  title: string
  articles: NewsArticle[]
}

/** 摘要里「橱窗」里的一张图 */
export interface NewsGalleryItem {
  src: string
  caption?: string
}

/**
 * 摘要区的多媒体容器，用来和普通资讯（纯文字摘要）区分：
 * - images：横向滑轨橱窗（多图）
 * - video：视频播放容器（有片源时直接给 src / poster，当前数据未用，先预留）
 */
export type NewsMedia =
  | { type: 'images'; label?: string; items: NewsGalleryItem[] }
  | { type: 'video'; label?: string; src: string; poster?: string; caption?: string }

export interface NewsItem {
  id: string
  kind: NewsKind
  region: NewsArea
  /** 北京 / 北京 · 朝阳 / 深圳 / 广东 … */
  city: string
  title: string
  /** 发文机关（政策）或转载来源（访谈 / 观察） */
  issuer: string
  /** 文号、有效期这类「时间性」标注，政策才有 */
  doc?: string
  /** 知道的写到日，只知道年份就写 '2026'（列表里不显示日） */
  date: string
  intro: string
  sections: NewsSection[]
  footer?: string[]
  sourceUrl?: string
  sourceName?: string
  tags: string[]
  /** 列表缩略图（public 下路径，已拼 base）；没有就由 NewsCover 生成渐变占位封面 */
  cover?: string
  /** 摘要区的图片橱窗 / 视频容器；普通资讯不填 */
  media?: NewsMedia
  /** 置顶：列表首条大图展示 */
  featured?: boolean
}

/** 「北京 · 朝阳」→「北京」，用于城市筛选归并 */
export function cityOf(item: NewsItem): string {
  return item.city.split(' · ')[0].trim()
}

/** 选「广州」时，广东省层面的政策也要出现在结果里 */
export function matchesCity(item: NewsItem, city: string): boolean {
  const own = cityOf(item)
  return own === city || PROVINCE_OF_CITY[city] === own
}

/**
 * 转载内容：项目访谈与行业观察。
 * 均为对公开报道的摘编，标题、事实、数字取自原文，原文链接见 sourceUrl。
 */
const posts: NewsItem[] = [
  /* 2026-12-15 置顶：36 氪「未来人类实验室」访谈报道（AI 摘要）。配图取自原文，已落到 public/news/wanaka/ */
  {
    id: 'talk-zhang-yang-wanaka',
    kind: 'interview',
    region: '海外',
    city: '北美',
    featured: true,
    title: '字节系创业者，想用AI做个游戏界的「抖音」',
    issuer: '转载 · 36氪 · 未来人类实验室',
    date: '2026-12-15',
    cover: asset('/news/wanaka/cover.jpg'),
    intro:
      '90 后连续创业者张阳做过北美社交 App LiveIn 与 AI 教育产品 Answer.AI。2025 年 5 月他启动 Wanaka Games：一套 AI 原生游戏引擎加 UGC 社交平台，目标是让「只要会打字」的普通人都能做游戏、发给朋友玩。项目已获数百万美元投资、估值 5000 万美元，引擎尚未开放，前端社交 App 已上线苹果内测。',
    media: {
      type: 'images',
      label: '项目橱窗 · 6 图',
      items: [
        {
          src: asset('/news/wanaka/01-promo.jpg'),
          caption: 'Wanaka 宣传片画面：复古电视里加载着一只像素小猫',
        },
        {
          src: asset('/news/wanaka/02-team.jpg'),
          caption: '张阳（中）和投资人 Patrick 合影',
        },
        {
          src: asset('/news/wanaka/03-studio.jpg'),
          caption: 'Wanaka Studio：左侧 3D 场景编辑器，右侧对话框直接下指令',
        },
        {
          src: asset('/news/wanaka/04-home.jpg'),
          caption: '用户可以布置自己的「小家」',
        },
        {
          src: asset('/news/wanaka/05-jump.jpg'),
          caption: '平台上的「万物皆可跳一跳」小游戏',
        },
        {
          src: asset('/news/wanaka/06-roblox.jpg'),
          caption: 'Roblox 爆款《Grow a Garden》：一个 16 岁少年做的偷菜游戏',
        },
      ],
    },
    sections: [
      {
        title: '为什么是游戏',
        articles: [
          {
            title: '视频、图片都被平台化了，游戏是最后一个',
            content:
              '张阳判断，游戏是唯一一个还没有被完全平台化的内容形态，卡点一直在创作工具上：从必须手写代码的汇编时代，到 Unity、Unreal 这类引擎，再到小朋友拖拽就能搭场景的 Roblox，门槛每降一次，创作者就多一批。但 Roblox 想加游戏逻辑仍要写代码，很多青少年就卡在这里。',
            highlight: 'Roblox 日活已达 1.44 亿；一个 16 岁少年做的《Grow a Garden》，上线当月总游玩次数超过 3 亿。',
          },
          {
            title: '玩法会被玩腻，内容不会',
            content:
              '他此前的教训都在这里：北美社交 App LiveIn 靠「桌面对送照片」冲到下载榜前三、超过 TikTok，三四个月后用户就离开了；另一款 Websim 在 2024 年 DAU 到过几百万，2025 年回落到约 10 万。结论是光有创新玩法留不住人，得靠源源不断的 UGC 内容。',
            highlight: '「游戏是少数能和 TikTok 抢时间的产品，而且它不只是玩，还承担了大量社交功能。」',
          },
        ],
      },
      {
        title: '和 Roblox 的区别',
        articles: [
          {
            title: '门槛低到「只要能打字」',
            content:
              '进 Wanaka 第一步是生成 3D 形象：随手拍个咖啡杯，就能在像素、钩织、芝麻街等 20 种风格里挑；游戏大厅像《动森》小岛，可以布置家园，再选跑酷、合成、模拟经营等类型开玩。',
          },
          {
            title: '不只是一只对话框，还有一块画布',
            content:
              '创作在 Wanaka Studio 网页端完成：左侧是 3D 场景编辑器，地图可自由拖拽、修改；右侧对话框直接说需求。张阳拿剪映作对比——「抖音拍摄器」做不了复杂编辑，「场景搭建很难靠语言描述，把一栋楼从 A 点挪到 B 点，用语言说很麻烦」。',
            highlight: '「我觉得场景部分人能参与的至少得有 30%–40%，才会好玩。」',
          },
          {
            title: '从 0 写一套 AI 原生引擎',
            content:
              '适配 AI 意味着操作要少（核心操作几十个）、界面要简单、代码框架要更轻——传统引擎基于 C++ 太复杂。张阳也承认引擎工程重、商业模式差是行业共识：「同样要花时间，不如去 bet 一个能走得更远的东西。」',
          },
        ],
      },
      {
        title: '引擎不赚钱，商业怎么做',
        articles: [
          {
            title: '不做工具，做双边平台',
            content:
              'Wanaka 想做创作、消费、熟人社交的闭环：先给一批高质量模板（跑酷、跳一跳、合成、肉鸽、赛车），用户换个角色、换套资产就能 Remix 出自己的版本，再发给朋友玩。张阳认为「你创作的东西一定是你的朋友才愿意玩」——比如做个清华校园场景的跑酷，学校里的人就想试。',
          },
          {
            title: '砍掉《动森》式经济系统，学会 say no',
            content:
              '团队一度想做每日任务、经营小岛那套重度游戏化，2025 年 12 月决定砍掉、聚焦把东西做出来。他引了乔布斯那句话：对那些你觉得非常好的东西说 no，才叫专注。',
            highlight: '「所有游戏抢的都是短视频的时间。」张阳想把用户每天 3 小时抖音、10 分钟游戏，变成 1 小时游戏、2 小时抖音。',
          },
        ],
      },
      {
        title: '三个判断',
        articles: [
          {
            title: '时间、创作与新社交网络',
            content:
              '一、人的时间会越来越多，需要更多可以玩的东西；二、更多人会出于爱好去创作更复杂的内容；三、会出现新的社交网络，而未来的社交网络里一定会混入大量 AI。',
          },
        ],
      },
    ],
    footer: ['本文为 36 氪「未来人类实验室」对张阳的访谈报道摘编，观点归原作者与受访者所有，完整内容见上方原文链接。'],
    sourceUrl: 'https://36kr.com/p/4113224328201993',
    sourceName: '36氪 · 未来人类实验室',
    tags: ['项目访谈', 'AI 游戏引擎', 'UGC', 'Wanaka Games'],
  },
  {
    id: 'talk-hz-peng-qingyun',
    kind: 'interview',
    region: '长三角',
    city: '杭州',
    title: '被 AI 淘汰后，他在杭州开了一家「一人公司」，月入数万',
    issuer: '转载 · 香港文汇报',
    date: '2026-09-01',
    cover: asset('/news/peng-qingyun/01-forum.jpg'),
    intro:
      '35 岁的彭青云做过品牌设计，2023 年被 AI 浪潮挤出公司，投出几百份简历石沉大海。今年 1 月，他在上城区成立一人公司，做 AI 影视、AI 培训与智能体定制。',
    media: {
      type: 'images',
      label: '报道橱窗 · 5 图',
      items: [
        {
          src: asset('/news/peng-qingyun/01-forum.jpg'),
          caption: '彭青云在杭州上城区 AIGC 视听产业创新生态大会上（香港文汇报发）',
        },
        {
          src: asset('/news/peng-qingyun/02-expo.jpg'),
          caption: 'AIGC 视听产业展区里，观众在巨幕前驻足观看（香港文汇报发）',
        },
        {
          src: asset('/news/peng-qingyun/03-office.jpg'),
          caption: 'AI 短剧公司的开放式办公区（香港文汇报发）',
        },
        {
          src: asset('/news/peng-qingyun/04-paper-plane.jpg'),
          caption:
            '清明前夕刷屏的 AI 短片《纸飞机》：孩子攥着攒下的 15 块钱，想买一部「纸手机」烧给奶奶（香港文汇报浙江传真）',
        },
        {
          src: asset('/news/peng-qingyun/05-paper.jpg'),
          caption: '《香港文汇报》2026 年 6 月 3 日 A11 版见报版面（香港文汇报）',
        },
      ],
    },
    sections: [
      {
        title: '三条业务线，一条现金牛',
        articles: [
          {
            title: '收入主要来自出海短剧承制',
            content:
              '他的公司叫杭州星境引擎科技，业务分三块：AI 影视、AI 培训、AI 智能体定制。收入主力是出海 AI 短剧的承制，刨除人力与算力成本，按一个月两部剧算，月收入有数万元。',
            highlight: '作品发在 B 站「彭青云 AI」，包括《众神之战》第一季合集。',
          },
        ],
      },
      {
        title: '为什么选「承制」而不是「原创 IP」',
        articles: [
          {
            title: '把产能卖给甲方，不赌爆款',
            content:
              '承制意味着订单可预期：客户要的是稳定产出，而不是一个不知道会不会爆的故事。对一个人的团队，这是把风险换成现金流的选择。',
          },
          {
            title: '凌晨两点还在接新的视频模型 API',
            content:
              '「一想到 AGI 即将到来就兴奋得睡不着觉。」采访里他刚把一个新视频模型 API 接进来测生成效果 —— 这种迭代密度，可能才是 OPC 真正的门槛。',
          },
        ],
      },
      {
        title: '城市给了什么',
        articles: [
          {
            title: '上城区：一年 1 亿专项资金 + 63 个入驻名额',
            content:
              '他入驻的未来数智港在上城区，是该区打造「OPC 创业首选城区」的核心载体。截至报道，社区收到超过 1600 份入驻申请，已有 63 个 OPC 正式入驻。',
          },
        ],
      },
    ],
    footer: [
      '本文为《香港文汇报》2026 年 6 月 3 日 A11 版报道的摘编转载（新浪财经转载），版权归原作者与原发布机构所有。',
    ],
    sourceUrl:
      'https://finance.sina.cn/hkstock/gggd/2026-06-03/detail-iniacnus0914840.d.html',
    sourceName: '香港文汇报 · 新浪财经',
    tags: ['访谈', 'AI 影视', '出海承制', '上城区'],
  },
  {
    id: 'talk-sh-zhao-huanhuan',
    kind: 'interview',
    region: '长三角',
    city: '上海',
    title: '月入百万、员工全是 AI：一位上海 OPC 的账本',
    issuer: '转载 · 嘉定报',
    date: '2026-08-05',
    intro:
      '朝梦夕拾创始人赵嬛嬛用 AI 搭了一整套数字员工：客户对接、方案输出、项目执行、财务核算全链路自动化，还给自己做了一个「AI CFO」。',
    sections: [
      {
        title: '成本结构：把自己变成唯一的固定支出',
        articles: [
          {
            title: '没有薪资、没有社保、没有大面积场地',
            content:
              '作为一人公司，她没有员工薪资与社保公积金的固定支出，也不用承担大面积办公场地租赁费用。在园区「拎包入住」的政策下，办公成本几乎可以忽略不计。',
            highlight: '「传统公司养一个程序员团队，一年人力成本就是几十万甚至上百万。」',
          },
          {
            title: 'AI CFO 把收入切成三层',
            content:
              '她用 AI 做了一个财务官：短期收入来自 ToC 一对一咨询（周结或月结），中期来自机器人营销增长服务（按季回款），长期来自 FA 融资对接（周期长但回报高）。余额一旦触及每月 2 万元的生活与学习成本线，AI 会自动弹窗提醒她调整重心。',
          },
        ],
      },
      {
        title: 'OPC 的优势不是「省」，是效率',
        articles: [
          {
            title: '按有效时薪算，账完全不同',
            content:
              '「在企业工作，年薪大几十万，但要算时薪的话，加上通勤、加班、周末待命，时薪可能连 100 块钱都不到。」她说，OPC 哪怕这个月到手只有 3 万元，真正付出的有效时间也远低于在企业里。',
          },
          {
            title: '不用做向上管理、向下疏导、会议对齐',
            content:
              '省下来的不是钱，是组织成本。她把时间集中在 ROI 最高的地方：客户合作、生态对接、售后复购。',
          },
        ],
      },
    ],
    footer: ['本文为公开报道的摘编转载，版权归原作者与原发布机构所有。'],
    sourceUrl: 'https://www.jiading.gov.cn/xinwen/jddt1/jjxw1/content_973094',
    sourceName: '嘉定报',
    tags: ['访谈', '数字员工', '收入结构', '嘉定'],
  },
  {
    id: 'talk-hz-tao-meng',
    kind: 'interview',
    region: '长三角',
    city: '杭州',
    title: '从大厂到一人公司：他先把商业闭环跑通，再 All in AI',
    issuer: '转载 · 天堂硅谷数字报',
    date: '2026-09-02',
    intro:
      '90 后陶萌辞去大厂研发工作，在滨江成立一人公司做企业 AI 落地。他的判断是：AI 降低了创业门槛，但解决不了商业的本质问题。',
    sections: [
      {
        title: '离职前先想清楚五件事',
        articles: [
          {
            title: '五维模型：产品、流量、销售、复购、交付',
            content:
              '离职前他花大量时间走通自己的商业闭环：产品是什么、为谁服务、客户为什么付费、怎么持续经营。五个环节缺一不可，AI 的作用是让这个闭环转得更快，而不是替代闭环本身。',
            highlight: '「AI 能当伙伴，但会让你更忙，因为你想做的事更多了。」',
          },
        ],
      },
      {
        title: '轻组织 + 外部合作',
        articles: [
          {
            title: '自己管决策与研发，其余按分成合作',
            content:
              '他负责核心决策和 AI 产品研发，直播、流量、线下交付则与专业团队按分成合作。第一个合作伙伴是一家商业培训公司，手里有大量中小企业老板资源。',
          },
          {
            title: '交付即营销',
            content:
              '获客两条腿：一是在小红书、抖音、视频号分享创业与交付过程，把交付本身做成内容；二是靠合作伙伴转介绍，直接对接有 AI 落地需求的企业创始人。',
          },
        ],
      },
      {
        title: '打法：先用低价产品建立信任',
        articles: [
          {
            title: '线上引流 + 线下深服务',
            content:
              '先用入门级智能体产品建立信任，再通过线下课程与面对面沟通，把意向客户转化成高客单价的企业 AI 化落地服务。据他透露，个人月收入已比离职前翻了几番。',
          },
        ],
      },
    ],
    footer: ['本文为公开报道的摘编转载，版权归原作者与原发布机构所有。'],
    sourceUrl: 'http://news.hhtznews.com.cn/html/2026-09/02/content_106103_19841992.htm',
    sourceName: '天堂硅谷数字报',
    tags: ['访谈', '企业 AI 落地', '五维模型', '滨江'],
  },
  {
    id: 'talk-sh-li-chuanming',
    kind: 'interview',
    region: '长三角',
    city: '上海',
    title: '20 多台机器人、一个人：硬科技 OPC 也能做到月流水百万',
    issuer: '转载 · 嘉定报',
    date: '2026-08-05',
    intro:
      '上海川合未来智能科技 CEO 李川鸣专做机器人二次开发与租赁商演，几乎不雇正式员工。入驻园区不到 3 个月，公司月营业额就稳定在 100 万元左右。',
    sections: [
      {
        title: '业务：把机器人改到能上台',
        articles: [
          {
            title: '从芯片级功能拓展到场景编排',
            content:
              '他在机器人本体芯片上做深度功能拓展：定制化舞蹈编排、自主导览系统、灵巧手弹钢琴、消防安防机器狗改装，业务覆盖娱乐、工业、安防多个场景。',
            highlight: '累计做过 500 多场活动：大型演唱会、政企晚会、教育教培，甚至婚宴与晚宴。',
          },
        ],
      },
      {
        title: '组织：员工几乎全是机器人',
        articles: [
          {
            title: '重资产、薄组织',
            content:
              '设备是重的，组织是薄的。他透露正在做一款 AI Agent 智能客服，完成后未来可能连销售都不需要，「公司只需一个人，剩下的会计、运营等角色都可以交给 AI」。',
          },
          {
            title: '这行很多人都是 OPC',
            content:
              '「因为大部分活儿都交给机器人去做了。」对想做硬件方向的人，这条路径的启示是：OPC 不等于纯软件，只要组织足够薄，重活也能一个人接。',
          },
        ],
      },
    ],
    footer: ['本文为公开报道的摘编转载，版权归原作者与原发布机构所有。'],
    sourceUrl:
      'http://jdbm.jiadingbao.cn/index.php/home/article/index/appkey/49/date/2026-08-05/page/1791535/aid/9937865.html',
    sourceName: '嘉定报',
    tags: ['访谈', '机器人', '硬件服务', '轻组织'],
  },
  {
    id: 'talk-km-song-peng',
    kind: 'interview',
    region: '中西南',
    city: '昆明',
    title: '90 后宋鹏：带着「银发地陪」住进云南首个 OPC 社区',
    issuer: '转载 · 昆明信息港',
    date: '2026-04-08',
    intro:
      '曾在呈贡一家外企负责居家养老的宋鹏，带着 AI 项目入驻昆明庾园社区 AI 青创空间，用 AI 为老年人提供云南旅游方案与生活建议。',
    sections: [
      {
        title: '项目：AI + 银发经济',
        articles: [
          {
            title: '「银发地陪」做两件事',
            content:
              '一是通过 AI 为老年人提供云南旅游方案与生活建议，二是为养老从业者提供技能培训。目前已为云南一些企业的 400 余名员工完成培训。',
          },
        ],
      },
      {
        title: '社区解决了什么',
        articles: [
          {
            title: '算力 Token、免费工位、开办一站式',
            content:
              '他在大会现场提的需求很实在：更多的算力 Token 扶持、免费的办公场地、公司开办的一站式服务。庾园社区给的就是这三样 —— 零租金工位、1V1 服务专员代办注册与社保、联合电信提供优惠甚至免费的算力。',
            highlight: '「OPC 不是一个人硬扛，而是一个人 + AI 先跑起来。」',
          },
        ],
      },
    ],
    footer: ['本文为公开报道的摘编转载，版权归原作者与原发布机构所有。'],
    sourceUrl: 'https://kunming.cn/news/c/2026-04-08/14032174.shtml',
    sourceName: '昆明信息港',
    tags: ['访谈', '银发经济', 'AI 应用', '西山'],
  },
  {
    id: 'ind-national-report-2026',
    kind: 'industry',
    region: '京津冀',
    city: '北京',
    title: '《中国 OPC 发展调研报告 2026》：OPC 集聚四大城市群，创业者以 90 后 00 后为主',
    issuer: '转载 · 市场监管总局课题组',
    date: '2026-03-01',
    intro:
      '报告显示，我国 OPC 呈快速增长态势，地域上集聚于长三角、珠三角、京津冀及中西部新兴产业城市，行业分布呈「轻资产、高智力、新业态」特点。',
    sections: [
      {
        title: '三个判断',
        articles: [
          {
            title: '地理：跟着城市群走',
            content:
              '长三角、珠三角、京津冀及中西部新兴产业城市是主要集聚区 —— 这正好对应目前出台专项政策最密集的四个城市群。',
          },
          {
            title: '行业：轻资产、高智力、新业态',
            content: '启动成本低，但对交付质量与专业度的要求更高；新业态意味着很多品类还没有形成标准报价。',
          },
          {
            title: '人群：90 后、00 后为主',
            content: '创业者结构明显年轻化，这也解释了为什么各地政策普遍把「青年人才」与「OPC」放在同一份文件里。',
          },
        ],
      },
    ],
    footer: ['数据与结论引自公开报道，报告全文以发布机构版本为准。'],
    sourceUrl: 'https://view.inews.qq.com/k/20260509A059XF00',
    sourceName: '腾讯新闻',
    tags: ['行业报告', '市场总局', '区域分布', '人群画像'],
  },
  {
    id: 'ind-hz-ai-opc-2026',
    kind: 'industry',
    region: '长三角',
    city: '杭州',
    title: '杭州提出打造全国「AI+OPC」创业新高地，同场报告给出冷水：整体存活率不到 10%',
    issuer: '转载 · 杭州市科技局',
    date: '2026-06-29',
    intro:
      '首届「AI+OPC」创新发展大会上，杭州发布三年行动计划与 12 条政策措施；同场发布的《全国 OPC 发展观察报告（2026）》给出了更冷静的判断。',
    sections: [
      {
        title: '目标与资源',
        articles: [
          {
            title: '2028 年的四个数字',
            content:
              '建成 OPC 社区 100 个以上、认定卓越级社区 10 个以上、培育营收超 1000 万元 OPC 100 家以上、集聚高成长性 OPC 5000 家以上、汇聚人才 3 万名以上。',
            highlight: 'OPC 每年申领算力券金额最高 1000 万元；语料采购最高可享 200 万元补助。',
          },
          {
            title: '首批 54 项场景清单',
            content:
              '覆盖城市建设、社会治理、医疗健康等领域。例如上城区卫健局发布「AI 智能糖尿病健康管理服务」场景，寻找整合可穿戴监测、AI 随访与运动处方推荐的产品。',
          },
        ],
      },
      {
        title: '冷水部分',
        articles: [
          {
            title: '超六成创业者存在认知偏差',
            content:
              '《全国 OPC 发展观察报告（2026）》认为，不少城市存在重硬件投入轻软件赋能、重资源投放轻需求匹配的问题；OPC 整体存活率不到 10%。',
          },
          {
            title: '拿单比拿补贴更重要',
            content:
              '杭州的解法是把「场景」推到前面：真实部门需求先发布，OPC 去接单 —— 先有收入，再谈补贴。',
          },
        ],
      },
    ],
    footer: ['本文为公开报道的摘编转载，版权归原作者与原发布机构所有。'],
    sourceUrl:
      'https://kj.hangzhou.gov.cn/col/col1228922127/art/2026/art_e1a48eba69be499aa5bd9b17b7d22a52.html',
    sourceName: '杭州市科学技术局',
    tags: ['行业观察', '场景清单', '算力券', '存活率'],
  },
  {
    id: 'ind-gd-opc-landscape',
    kind: 'industry',
    region: '大湾区',
    city: '广东',
    title: '广东形成「省市协同、多点突破」的 OPC 格局：海珠、前海、龙岗、香洲各出招',
    issuer: '转载 · 腾讯新闻',
    date: '2026-03-20',
    intro:
      '在省级《行动方案》的顶层设计之下，广东各地市与区级政策快速跟进，从算力、工位、场景到备案，形成了全国最密集的 OPC 政策带。',
    sections: [
      {
        title: '三层政策同时发力',
        articles: [
          {
            title: '省级定框架，区级拼兑现',
            content:
              '省级方案给出 2026—2028 的路线图与算力券、数据开放等基础制度；区级则把工位费、算力补贴、场景订单做成可直接申领的条款。',
          },
          {
            title: '各地切口不同',
            content:
              '海珠主打「OPC 创新发展十条」与琶洲模方的场景订单；深圳前海、龙岗侧重开源智能体与免费算力；珠海香洲、东莞松山湖则以社区载体承接落地。',
            highlight: '对创业者，同一件事在广东往往能在省、市、区三层找到不同的补贴入口。',
          },
        ],
      },
      {
        title: '一个提醒',
        articles: [
          {
            title: '政策密集 ≠ 申报容易',
            content:
              '三层政策叠加意味着材料口径更多、窗口期更碎。实际申报时建议先锁定一个社区或园区，由运营方带着走流程，比自己去啃文件快得多。',
          },
        ],
      },
    ],
    footer: ['本文为公开报道的摘编转载，观点归原作者。'],
    sourceUrl: 'https://news.qq.com/rain/a/20260320A03KCV00',
    sourceName: '腾讯新闻',
    tags: ['行业观察', '大湾区', '政策叠加'],
  },
]

/** 列表数据：政策在前（真实抓取），访谈与观察在后 */
export const news: NewsItem[] = [...policies, ...posts]

/** '2026-06-22' → '2026.06.22'；只知道年份的返回年份 */
export function newsDateLabel(date: string): string {
  if (!date) return ''
  const parts = date.split('-')
  if (parts.length < 3) return parts[0]
  return parts.join('.')
}

/** 按日期倒序；只有年份的排在同年的末尾 */
export function sortByDate(list: NewsItem[]): NewsItem[] {
  return [...list].sort((a, b) => {
    const norm = (d: string) => (d.split('-').length === 3 ? d : `${d}-00-00`)
    return norm(b.date).localeCompare(norm(a.date))
  })
}

export function newsById(id: string): NewsItem | undefined {
  return news.find((n) => n.id === id)
}
