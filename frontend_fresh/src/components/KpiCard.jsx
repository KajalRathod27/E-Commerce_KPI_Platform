import React from 'react'

export default function KpiCard({ title, value, sub, color = 'accent' }) {
  return (
    <div className="card" style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 4,
      minWidth: 0,        /* allow shrinking */
      overflow: 'hidden',
    }}>
      <div style={{
        fontSize: 11,
        color: 'var(--text2)',
        textTransform: 'uppercase',
        letterSpacing: '.05em',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}>
        {title}
      </div>

      <div style={{
        fontSize: 'clamp(18px, 2.5vw, 26px)',  /* shrinks on small screens */
        fontWeight: 700,
        color: `var(--${color})`,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}>
        {value}
      </div>

      {sub && (
        <div style={{
          fontSize: 11,
          color: 'var(--text2)',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}>
          {sub}
        </div>
      )}
    </div>
  )
}