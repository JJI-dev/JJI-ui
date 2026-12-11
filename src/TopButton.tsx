import { useEffect, useState } from 'react'

/* ──────────────────────────────────────────────────────────────
   TopButton — 맨 위로 버튼 (jji · ne · mo · space · career 공통)
   - 스크롤을 내리면 화면 하단 가운데에 천천히 떠오르며 나타남, 맨 위에서는 숨김
   - hover: 색 반전 (검정 배경 / 흰 글자)
   - 페이지 끝에서는 SiteFooter 하단 가운데에 살짝 겹친 채로 멈춤
     (위치는 SiteFooter 하단 여백과 짝 — 한쪽을 바꾸면 같이 조정)
   - 스타일: styles.css 의 .jji-top
   - 클래스 top-btn 도 함께 붙음 (사이트에서 메뉴 열림 시 숨김 등에 사용)
────────────────────────────────────────────────────────────── */

export function TopButton({ threshold = 300 }: { threshold?: number }) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > threshold)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [threshold])

  return (
    <button
      type="button"
      aria-label="맨 위로"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className={`jji-top top-btn ${show ? 'is-show' : ''}`}
    >
      Top
    </button>
  )
}
