import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { CopyEmail } from './CopyEmail'

/* ──────────────────────────────────────────────────────────────
   SiteFooter — JJI 계열 사이트 공통 푸터 (jji.kr 서브 페이지 푸터 기준)
   사용처: ne / mo / space / career

   구성 (화면 전체 높이)
     1) 사이트 메뉴: JJI · NE · MO · PROJECT REQUEST/CAREER/SPACE
     2) 구분선
     3) Korea 시계 / Pages: JJI, NE, MO, CAREER, SPACE (현재 사이트만 검정 밑줄)
     4) 큰 타이틀 (예: JJI-NE) — 글자를 가로 전체에 균등 배치
     5) 라벨 + 이메일 / 저작권

   스크롤 효과 (curtain reveal, jji.kr 과 동일한 느낌):
     - 푸터를 화면 맨 아래에 고정(fixed)해 두고, 감싸는 상자(clip-path)가 자기 자리만큼만 보여줌
       → 본문이 위로 걷히며 그 밑의 완성된 푸터가 드러남. 푸터 자체는 움직이지 않음
     - 사이트 페이지 구조를 바꾸지 않아도 동작
     - 본문이 화면보다 짧으면(목록 항목이 적을 때) 푸터 앞에 빈 공간을 둬서 첫 화면에 푸터가 비치지 않게 함
     - 푸터가 화면보다 크거나(모바일 등), 조상 요소의 transform 때문에 고정이 안 되면 일반 스크롤로 전환

   폰트: 메뉴 GMarketSans(-9%), 작은 라벨 D2Coding, 나머지 Zalando Sans(-3%)
         → styles.css 에서 로드 (사이트에서 '@jji/ui/styles.css' import 필요)
   스타일: styles.css 의 .jji-sf-* (사이트 Tailwind와 무관하게 동작)
────────────────────────────────────────────────────────────── */

export type SiteKey = 'JJI' | 'NE' | 'MO' | 'CAREER' | 'SPACE'

export interface SiteFooterProps {
  /** 현재 사이트 — Pages 목록에서 활성화, 같은 사이트 링크는 현재 탭으로 이동 */
  current: SiteKey
  /** 큰 타이틀 (예: 'JJI-NE', 'JO-YEJIN') */
  title: string
  /** 하단 왼쪽 첫 줄 (예: 'Canvas Studio') */
  label: string
  /** 하단 왼쪽 이메일 */
  email: string
}

const SITE_URL: Record<SiteKey, string> = {
  JJI: 'https://jji.kr',
  NE: 'https://ne.jji.kr',
  MO: 'https://mo.jji.kr',
  CAREER: 'https://career.jji.kr',
  SPACE: 'https://space.jji.kr',
}
const PAGES: SiteKey[] = ['JJI', 'NE', 'MO', 'CAREER', 'SPACE']

type Item = { label: string; site: SiteKey; path: string }

const JJI_LINKS: Item[] = [
  { label: 'ABOUT', site: 'JJI', path: '/about' },
  { label: 'WORKROOM', site: 'JJI', path: '/workroom' },
  { label: 'BLOG', site: 'JJI', path: '/blog' },
  { label: 'CONTACT', site: 'JJI', path: '/contact' },
]
const NE_LINKS: Item[] = [
  { label: 'About', site: 'NE', path: '/about' },
  { label: 'Work', site: 'NE', path: '/work' },
  { label: 'Rkgk', site: 'NE', path: '/rkgk' },
  { label: 'Blog', site: 'NE', path: '/blog' },
  { label: 'Contact', site: 'NE', path: '/contact' },
]
const MO_LINKS: Item[] = [
  { label: 'About', site: 'MO', path: '/about' },
  { label: 'Work', site: 'MO', path: '/work' },
  { label: 'Blog', site: 'MO', path: '/blog' },
  { label: 'Contact', site: 'MO', path: '/contact' },
]
const EXTRA_LINKS: { label: string; href: string }[] = [
  { label: 'PROJECT REQUEST', href: 'https://req.jji.kr' },
  { label: 'CAREER', href: 'https://career.jji.kr' },
  { label: 'SPACE', href: 'https://space.jji.kr' },
]

const Arrow = () => (
  <span aria-hidden className="jji-sf-arrow">
    <svg viewBox="0 0 24 24" fill="none" width="100%" height="100%">
      <path d="M7 17L17 7M17 7H7M17 7V17" stroke="currentColor" strokeWidth="2" />
    </svg>
  </span>
)

/* 같은 사이트 → Link(현재 탭) / 다른 사이트 → 새 탭 */
function SiteLink({ item, current, className }: { item: Item; current: SiteKey; className: string }) {
  if (item.site === current) {
    return <Link href={item.path} className={className}>{item.label}</Link>
  }
  return (
    <a href={SITE_URL[item.site] + item.path} target="_blank" rel="noopener noreferrer" className={className}>
      {item.label}
    </a>
  )
}

function Group({ label, labelHref, desc, items, align, current }: {
  label: string; labelHref?: string; desc?: string; items: Item[]; align: 'left' | 'right'; current: SiteKey
}) {
  return (
    <div className={`jji-sf-group ${align === 'right' ? 'is-right' : ''}`}>
      {labelHref ? (
        <a href={labelHref} target="_blank" rel="noopener noreferrer" className="jji-sf-label">{label}<Arrow /></a>
      ) : (
        <span className="jji-sf-label">{label}</span>
      )}
      {desc && <p className="jji-sf-desc">{desc}</p>}
      <div className="jji-sf-items">
        {items.map(it => <SiteLink key={it.label} item={it} current={current} className="jji-sf-big" />)}
      </div>
    </div>
  )
}

function KoreanTime() {
  const [t, setT] = useState('00 : 00 : 00')
  useEffect(() => {
    const update = () =>
      setT(
        new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
          .format(new Date())
          .replace(/:/g, ' : '),
      )
    update()
    const id = setInterval(update, 1000)
    return () => clearInterval(id)
  }, [])
  return <span className="jji-sf-time">{t}</span>
}

/* 큰 타이틀 — 글자 수가 많을수록 작게 (JJI-HUB 7글자 = 17vw 기준) */
function BigTitle({ text }: { text: string }) {
  const chars = text.split('')
  const vw = Math.min(17, (17 * 7) / Math.max(chars.length, 1))
  return (
    <div className="jji-sf-title" aria-label={text} style={{ fontSize: `clamp(44px, min(${vw.toFixed(2)}vw, 24vh), 360px)` }}>
      {chars.map((ch, i) => <span key={i} aria-hidden>{ch}</span>)}
    </div>
  )
}

const Muted = ({ children }: { children: ReactNode }) => <span className="jji-sf-muted">{children}</span>

/* 화면 안에 들어오면 푸터 높이(px), 아니면 null → curtain reveal 여부 */
function useRevealHeight(ref: React.RefObject<HTMLElement | null>) {
  const [height, setHeight] = useState<number | null>(null)
  const [broken, setBroken] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || broken) return
    const check = () => {
      const h = el.offsetHeight
      setHeight(h <= window.innerHeight ? h : null)
    }
    check()
    const ro = new ResizeObserver(check)
    ro.observe(el)
    window.addEventListener('resize', check)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', check)
    }
  }, [ref, broken])

  // 고정했는데 화면 아래에 붙지 않으면(조상 transform 등) 효과 끄기
  useEffect(() => {
    const el = ref.current
    if (!el || height === null || broken) return
    const id = requestAnimationFrame(() => {
      if (Math.abs(el.getBoundingClientRect().bottom - window.innerHeight) > 2) setBroken(true)
    })
    return () => cancelAnimationFrame(id)
  }, [ref, height, broken])

  return broken ? null : height
}

/* 본문이 짧아 푸터 자리가 첫 화면 안에서 시작하면, 스크롤 전부터 목록 밑으로 푸터가 비쳐 보임
   → 모자란 만큼(px) 푸터 앞에 빈 공간을 둬서 푸터는 항상 스크롤해야 드러나게 */
function useTopGap(ref: React.RefObject<HTMLElement | null>, enabled: boolean) {
  const [gap, setGap] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el || !enabled) { setGap(0); return }
    // 빈 공간은 상자의 padding-top으로 넣음 → 상자의 시작 위치(top)는 gap과 무관해 측정이 흔들리지 않음
    const check = () => {
      const top = el.getBoundingClientRect().top + window.scrollY
      setGap(Math.max(0, Math.ceil(window.innerHeight - top)))
    }
    check()
    const ro = new ResizeObserver(check)   // 목록 필터·이미지 로딩 등으로 본문 높이가 바뀔 때
    ro.observe(document.body)
    if (el.parentElement) ro.observe(el.parentElement)
    window.addEventListener('resize', check)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', check)
    }
  }, [ref, enabled])

  return enabled ? gap : 0
}

export function SiteFooter({ current, title, label, email }: SiteFooterProps) {
  const ref = useRef<HTMLElement>(null)
  const revealHeight = useRevealHeight(ref)
  const fixed = revealHeight !== null
  const wrapRef = useRef<HTMLDivElement>(null)
  const gap = useTopGap(wrapRef, fixed)

  return (
    <div
      ref={wrapRef}
      className="jji-sf-reveal"
      style={fixed ? {
        boxSizing: 'content-box',            // 사이트의 border-box 리셋과 무관하게 height = 푸터 높이
        height: revealHeight,
        paddingTop: gap,                     // 짧은 페이지용 빈 공간 (useTopGap)
        clipPath: `inset(${gap}px 0 0 0)`,   // 빈 공간에는 푸터가 비치지 않게
      } : undefined}
    >
    <footer ref={ref} className={`jji-sf ${fixed ? 'is-fixed' : ''}`}>
      {/* 1) 사이트 메뉴 */}
      <div className="jji-sf-nav">
        <div className="jji-sf-half">
          <div className="jji-sf-jji">
            <Group label="JJI" items={JJI_LINKS} align="left" current={current} />
          </div>
          <Group label="NE: Canvas Studio" labelHref={SITE_URL.NE} desc="3D Illustration Graphics Video Design" items={NE_LINKS} align="right" current={current} />
        </div>
        <div className="jji-sf-half is-second">
          <Group label="MO: Product Studio" labelHref={SITE_URL.MO} desc="Branding UIUX Design Development" items={MO_LINKS} align="left" current={current} />
          <div className="jji-sf-extra">
            {EXTRA_LINKS.map(l => (
              <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="jji-sf-extra-link">
                {l.label}<Arrow />
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="jji-sf-spacer" />

      {/* 2) 구분선 */}
      <div className="jji-sf-line-wrap"><div className="jji-sf-line" /></div>

      <div className="jji-sf-body">
        {/* 3) Korea / Pages */}
        <div className="jji-sf-row">
          <p>Korea:<span style={{ marginLeft: '0.6em' }}><KoreanTime /></span></p>
          <p>
            Pages:{' '}
            {PAGES.map((p, i) => (
              <Fragment key={p}>
                {p === current ? (
                  <a href="/" aria-current="page" className="jji-sf-ul">{p}</a>
                ) : (
                  <a href={SITE_URL[p]} target="_blank" rel="noopener noreferrer" className="jji-sf-muted jji-sf-hover">{p}</a>
                )}
                {i < PAGES.length - 1 && <Muted>, </Muted>}
              </Fragment>
            ))}
          </p>
        </div>

        {/* 4) 큰 타이틀 */}
        <div className="jji-sf-title-wrap"><BigTitle text={title} /></div>

        {/* 5) 하단 정보 */}
        <div className="jji-sf-bottom">
          <div>
            <p>{label}</p>
            <CopyEmail email={email} className="jji-sf-ul jji-sf-hover" />
          </div>
          <div className="jji-sf-center" />
          <div className="jji-sf-right">
            <p>(2026-Now)</p>
            <p>© 2026 JJI. All Rights Reserved.</p>
          </div>
        </div>
      </div>
    </footer>
    </div>
  )
}
