import { C } from '../utils/constants'

const font = "'Jost', system-ui, sans-serif"

// ── Button ──
export function Btn({ children, onClick, variant = 'default', small, className, style: sx, ...rest }) {
  const base = {
    fontFamily: font,
    fontSize: small ? 11 : 12,
    fontWeight: 300,
    letterSpacing: '0.04em',
    border: 'none',
    borderRadius: 4,
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    transition: 'all 0.2s',
    padding: small ? '5px 10px' : '8px 16px',
    whiteSpace: 'nowrap',
  }
  const variants = {
    default: { background: 'rgba(91,155,213,0.12)', color: C.accent, border: '1px solid rgba(91,155,213,0.25)' },
    primary: { background: C.accent, color: '#0a0e1a', fontWeight: 400 },
    ghost: { background: 'transparent', color: C.textDim, border: '1px solid rgba(255,255,255,0.08)' },
    danger: { background: 'rgba(220,60,60,0.12)', color: '#e06060', border: '1px solid rgba(220,60,60,0.25)' },
  }
  return (
    <button onClick={onClick} style={{ ...base, ...variants[variant], ...sx }} className={className} {...rest}>
      {children}
    </button>
  )
}

// ── Input ──
export function Input({ label, value, onChange, textarea, placeholder, type = 'text', min, max, step, style: sx }) {
  const st = {
    fontFamily: font,
    fontSize: 12,
    fontWeight: 300,
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 4,
    color: C.text,
    padding: '8px 12px',
    width: '100%',
    outline: 'none',
    resize: textarea ? 'vertical' : undefined,
    letterSpacing: '0.02em',
    colorScheme: type === 'date' ? 'dark' : undefined,
    ...sx,
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {label && (
        <label style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.textDim, fontWeight: 200 }}>
          {label}
        </label>
      )}
      {textarea ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} style={{ ...st, minHeight: 70 }} placeholder={placeholder} />
      ) : (
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)} style={st} placeholder={placeholder} min={min} max={max} step={step} />
      )}
    </div>
  )
}

// ── Select ──
export function Select({ label, value, onChange, options }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {label && (
        <label style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.textDim, fontWeight: 200 }}>
          {label}
        </label>
      )}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          fontFamily: font,
          fontSize: 12,
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 4,
          color: C.text,
          padding: '8px 12px',
          outline: 'none',
        }}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  )
}
