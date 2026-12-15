import { useState } from 'react'
import { Link } from 'react-router-dom'
import { asset } from '../../lib/asset'

/* 底部常驻双入口条：1:1 复刻猪八戒首页 .home-ylc-fold（折叠态）
   ── 原站可测得的真实数值 ──
   条：fixed bottom / 全宽 / h80 / rgba(0,0,0,.8) / z-index 1000
   内层：w1190 居中，左半 595、右半 595（右容器 right:-30 外扩）
   条目：display:flex / align-items:flex-start / h80 / cursor:pointer
   小人 pig：高 116，relative top:-36（头顶探出条外 36px）
   文案 title：高 40，relative top:20，padding 0 20px 0 12px
   箭头 circle：28×28，relative top:25
   左半右缘另有一条 45° 白色斜切高光（原 .entry-left-bg::after）
   窄屏（<768）按 is-no-active 降级：收起小人、文案缩到 24px、箭头 20px，避免 745px 宽的文字图溢出。 */

const skew =
  'linear-gradient(to right bottom, transparent 0%, transparent 49%, rgba(255,255,255,0.3) 49%, rgba(255,255,255,0.3) 50%, transparent 50%, transparent 100%)'

/* 关闭状态只记在当前标签页（sessionStorage）：
   避免一次误点 ✕ 之后永久看不到这条双入口（原 localStorage 实现会一直隐藏）。
   键名带 v2，让旧的 opfree.promoBar.closed=1 不再生效。 */
const KEY = 'opfree.promoBar.v2.closed'

const IMG = {
  titleEmployer: asset('/promo/title-employer.png'),
  titleSeller: asset('/promo/title-seller.png'),
  arrowEmployer: asset('/promo/arrow-employer.png'),
  arrowSeller: asset('/promo/arrow-seller.png'),
  close: asset('/promo/close.png'),
  employer: asset('/promo/employer.png'),
  seller: asset('/promo/seller.png'),
}

export function BottomPromoBar() {
  const [closed, setClosed] = useState(() => {
    try {
      return sessionStorage.getItem(KEY) === '1'
    } catch {
      return false
    }
  })

  if (closed) return null

  const close = () => {
    setClosed(true)
    try {
      sessionStorage.setItem(KEY, '1')
    } catch {
      /* 隐私模式下忽略 */
    }
  }

  return (
    <div className="fixed bottom-0 left-0 z-[1000] h-20 w-full bg-[rgba(0,0,0,0.8)]">
      {/* ── 手机（<768）：左右并排塞不下 745px 宽的文字图，改为上下两行，各占 40px ── */}
      <div className="flex h-20 flex-col md:hidden">
        <Link
          to="/publish"
          aria-label="我想找人完成任务单"
          className="flex h-10 grow items-center gap-2 pl-4 pr-10"
        >
          <img
            src={IMG.titleEmployer}
            alt="我想找人完成任务单"
            className="h-5 w-auto max-w-[calc(100%-28px)] object-contain object-left"
          />
          <img src={IMG.arrowEmployer} alt="" className="h-4 w-4 shrink-0" />
        </Link>
        <Link
          to="/register"
          aria-label="我想在平台赚钱"
          className="flex h-10 grow items-center gap-2 border-t border-white/15 pl-4 pr-10"
        >
          <img
            src={IMG.titleSeller}
            alt="我想在平台赚钱"
            className="h-5 w-auto max-w-[calc(100%-28px)] object-contain object-left"
          />
          <img src={IMG.arrowSeller} alt="" className="h-4 w-4 shrink-0" />
        </Link>
        <img
          src={IMG.close}
          alt="关闭底部入口"
          onClick={close}
          className="absolute right-1 top-1 z-10 h-7 w-7 cursor-pointer opacity-80"
        />
      </div>

      {/* ── PC：≥1200 为 1:1 原版；768–1199 收掉小人、文案降到 32px（原站 is-no-active 的做法），避免 595px 半区塞不下 ── */}
      <div className="relative mx-auto hidden h-20 w-full max-w-[1190px] md:block">

        {/* 左：我想找人完成任务单 */}
        <div className="absolute left-0 top-0 h-full w-1/2 pl-4 min-[1200px]:pl-0">
          <Link
            to="/publish"
            aria-label="我想找人完成任务单"
            className="flex h-20 cursor-pointer items-start"
          >
            <img
              src={IMG.employer}
              alt=""
              className="relative -top-4 h-[72px] w-auto shrink-0 min-[1200px]:-top-9 min-[1200px]:h-[116px]"
            />
            <img
              src={IMG.titleEmployer}
              alt="我想找人完成任务单"
              className="relative top-4 h-8 w-auto min-w-0 max-w-[calc(100%-90px)] shrink object-contain object-left pl-0 pr-3 min-[1200px]:top-5 min-[1200px]:h-10 min-[1200px]:max-w-none min-[1200px]:pl-3 min-[1200px]:pr-5"
            />
            <img
              src={IMG.arrowEmployer}
              alt=""
              className="relative top-[22px] h-5 w-5 shrink-0 min-[1200px]:top-[25px] min-[1200px]:h-7 min-[1200px]:w-7"
            />
          </Link>
          {/* 45° 白色斜切分隔（原 ::after） */}
          <span
            aria-hidden
            className="pointer-events-none absolute -right-[25px] top-0 h-full w-[50px]"
            style={{ background: skew }}
          />
        </div>

        {/* 右：我想在平台赚钱 */}
        <div className="absolute right-0 top-0 h-full w-1/2 pl-4 pr-9 min-[1200px]:-right-[30px] min-[1200px]:pl-0 min-[1200px]:pr-0">
          <Link
            to="/register"
            aria-label="我想在平台赚钱"
            className="flex h-20 cursor-pointer items-start"
          >
            <img
              src={IMG.seller}
              alt=""
              className="relative -top-4 h-[72px] w-auto shrink-0 min-[1200px]:-top-9 min-[1200px]:h-[116px]"
            />
            <img
              src={IMG.titleSeller}
              alt="我想在平台赚钱"
              className="relative top-4 h-8 w-auto min-w-0 max-w-[calc(100%-90px)] shrink object-contain object-left pl-0 pr-3 min-[1200px]:top-5 min-[1200px]:h-10 min-[1200px]:max-w-none min-[1200px]:pl-3 min-[1200px]:pr-5"
            />
            <img
              src={IMG.arrowSeller}
              alt=""
              className="relative top-[22px] h-5 w-5 shrink-0 min-[1200px]:top-[25px] min-[1200px]:h-7 min-[1200px]:w-7"
            />
          </Link>
        </div>

        <img
          src={IMG.close}
          alt="关闭底部入口"
          onClick={close}
          className="absolute right-0 top-0 z-10 h-[31px] w-[31px] cursor-pointer opacity-80 transition-opacity hover:opacity-100"
        />
      </div>
    </div>
  )
}
