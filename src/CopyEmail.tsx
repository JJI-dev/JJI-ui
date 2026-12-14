import { useRef, useState, type CSSProperties } from 'react'

/* ──────────────────────────────────────────────────────────────
   CopyEmail — 이메일 링크. 누르면 메일 앱으로 가지 않고 주소만 복사하고
   옆에 작게 'Copied!' 를 잠깐 띄운다.
   - 사이트 쪽 클래스(className)를 그대로 받으므로 기존 모양은 바뀌지 않음
   - Copied! 는 absolute → 나타나도 줄 정렬이 흔들리지 않음
   - tip: Copied! 위치. 화면 오른쪽 끝에 붙은 링크는 'left' / 'above' 로
   스타일: styles.css 의 .jji-copy / .jji-copy-tip
────────────────────────────────────────────────────────────── */

export interface CopyEmailProps {
  email: string
  className?: string
  style?: CSSProperties
  /** Copied! 위치 (기본 right) */
  tip?: 'right' | 'left' | 'above' | 'below'
}

/* 클립보드 API가 막힌 환경(권한·http 등)에서는 textarea + execCommand 로 복사 */
async function copyText(text: string) {
  try { await navigator.clipboard.writeText(text); return true } catch { /* 아래 방법으로 */ }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  } catch { return false }
}

export function CopyEmail({ email, className, style, tip = 'right' }: CopyEmailProps) {
  const [copied, setCopied] = useState(false)
  const timer = useRef(0)

  const copy = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault() // 메일 앱 열지 않고 복사만
    if (!(await copyText(email))) return
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 1600)
  }

  return (
    <a
      href={`mailto:${email}`}
      onClick={copy}
      className={'jji-copy' + (className ? ' ' + className : '')}
      style={style}
      aria-label={`${email} 복사`}
    >
      {email}
      <span className={`jji-copy-tip is-${tip}${copied ? ' is-on' : ''}`} aria-live="polite">
        {copied ? 'Copied!' : ''}
      </span>
    </a>
  )
}
