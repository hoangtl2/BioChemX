const names: Record<string, string> = {
  inorganic: 'Lõi Điện Cực & Hồ Quang',
  organic: 'Đại Phân Tử Vòng Benzen',
  applied: 'Lò Phản Ứng Áp Suất Cao',
}

export function taunt(theme: string) {
  switch (theme) {
    case 'inorganic':
      return 'Lệch dấu điện cực rồi! Boss vừa phản đòn!'
    case 'organic':
      return 'Cẩn thận bẫy nhóm chức! Boss vừa phản đòn!'
    case 'applied':
      return 'Sai số thực nghiệm! Lò phản ứng vừa dội ngược áp suất!'
    default:
      return 'Boss phản đòn! Kiểm tra lại dữ kiện nhé!'
  }
}

function Entity({ theme }: { theme: string }) {
  switch (theme) {
    case 'inorganic':
      return (
        <>
          {[0, 1].map((i) => (
            <g key={i} transform={i ? 'translate(120 0) scale(-1 1)' : undefined}>
              <path fill="var(--bg-surface)" d="M9 82h30v9H9zM15 82V40l5-9h8l5 9v42Z" />
              <path d="M12 70h24M12 63h24M12 56h24M20 31V21h8v10" />
            </g>
          ))}
          <path
            className="voltage"
            stroke="var(--accent-amber)"
            d="M24 21l18 11-1-12 19 14 12-20 6 17 18-10"
          />
          <path fill="var(--soft)" d="M60 34l18 21-18 33-18-33Z" />
          <path d="M42 55h36M60 34l-8 21 8 33 8-33Z" />
        </>
      )
    case 'organic':
      return (
        <>
          {[0, 34].map((x) => (
            <g key={x} transform={'translate(' + x + ' 0)'}>
              <path d="M43 40l17 10v20L43 80 26 70V50Z" />
              <circle cx="43" cy="60" r="11" />
            </g>
          ))}
          <path d="M26 50 15 44M94 70l11 6" />
          <g className="orbit" fill="var(--accent-success)">
            {[0, 120, 240].map((a) => (
              <circle key={a} cx="60" cy="17" r="6" transform={'rotate(' + a + ' 60 60)'} />
            ))}
          </g>
        </>
      )
    case 'applied':
      return (
        <>
          <path d="M25 82H14V44h11M95 82h11V44H95M40 90v13M80 90v13" />
          <rect x="30" y="29" width="60" height="67" rx="18" fill="var(--bg-surface)" />
          <circle cx="60" cy="29" r="16" fill="var(--soft)" />
          <path d="M49 29h2m9-11v2m9 9h2M60 29l6-7" />
          <path stroke="var(--accent-amber)" strokeWidth="5" d="M30 70l60-6-60 16 60-6-60 16" />
        </>
      )
    default:
      return (
        <>
          <circle cx="60" cy="60" r="40" strokeDasharray="52 11" strokeWidth="6" />
          <circle cx="60" cy="60" r="28" className="orbit" strokeDasharray="22 7" />
          <path d="M16 60h26m36 0h26M60 16v26m0 36v26" />
        </>
      )
  }
}

type Props = { theme: string; health: number; max: number; popup?: string }

export function BossVisual({ theme, health, max, popup }: Props) {
  const defeated = health === 0
  const hot = !defeated && health <= max / 2
  return (
    <div className={'specimen ' + (defeated ? 'offline' : hot ? 'overheat' : '')}>
      <svg
        role="img"
        aria-label={names[theme] ?? 'Lõi Thực Thể Phòng Lab'}
        viewBox="0 0 120 120"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={popup ? 'recoil' : ''}
      >
        <circle cx="60" cy="60" r="53" strokeDasharray="1 6" opacity=".5" />
        <g className="machine">
          <Entity theme={theme} />
          <circle className="nucleus" cx="60" cy="58" r="9" stroke="var(--bg-surface)" />
        </g>
        {defeated && (
          <path stroke="var(--text-primary)" d="M67 31 54 51l10 5-12 14 8 3-6 14M54 51l-13-5M64 56l13 6" />
        )}
        {popup && (
          <circle className="impact" cx="60" cy="60" r="55" stroke="var(--accent-danger)" strokeWidth="6" />
        )}
      </svg>
      {popup && <b className="damage">{popup}</b>}
      {defeated ? <b className="seal">Đã hạ gục</b> : hot && <b className="heat">Quá nhiệt</b>}
    </div>
  )
}
