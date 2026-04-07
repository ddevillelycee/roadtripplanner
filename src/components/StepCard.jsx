import { C, typeColor, typeIcon, formatDateFR } from '../utils/constants'
import { IconEdit } from './Icons'

export default function StepCard({ step, isActive, onClick, onEdit, segmentKm, segmentFuelCost }) {
  const color = typeColor(step.type)
  const isVisite = step.type === 'visite'
  const multiDay = step.type === 'nuitee' && (step.duration || 1) > 1

  return (
    <div
      onClick={onClick}
      style={{
        padding: '10px 14px',
        borderRadius: 6,
        cursor: 'pointer',
        transition: 'all 0.2s',
        background: isActive ? `${color}0d` : 'transparent',
        borderLeft: `3px solid ${isActive ? color : 'transparent'}`,
        display: 'flex',
        gap: 10,
        alignItems: 'flex-start',
      }}
      onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.02)' }}
      onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = 'transparent' }}
    >
      {/* Icon */}
      <div style={{
        width: 28, height: 28, borderRadius: '50%',
        background: `${color}18`, border: `1.5px solid ${color}50`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 13, flexShrink: 0, marginTop: 2,
      }}>
        {typeIcon(step.type)}
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <div style={{ fontSize: 13, color: C.text, fontWeight: 400, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {step.lieu}
          </div>
          {multiDay && (
            <span style={{ fontSize: 9, color: color, background: `${color}18`, padding: '1px 5px', borderRadius: 3, flexShrink: 0 }}>
              {step.duration} nuits
            </span>
          )}
        </div>

        <div style={{ fontSize: 10, color: C.textDim, marginTop: 2 }}>{formatDateFR(step.date)}</div>

        {step.hotel && (
          <div style={{ fontSize: 10, color: C.halte, marginTop: 2 }}>🏨 {step.hotel}</div>
        )}

        {step.type === 'nuitee' && step.nightCost > 0 && (
          <div style={{ fontSize: 10, color: C.nuitee, marginTop: 1 }}>
            💶 {step.nightCost} €/nuit
            {multiDay && ` · ${step.nightCost * step.duration} € total`}
          </div>
        )}

        {/* Segment distance — only for non-visite steps */}
        {!isVisite && segmentKm !== null && segmentKm !== undefined && (
          <div style={{ fontSize: 10, color: C.accent, marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
            🛣️ <span style={{ fontWeight: 500 }}>{segmentKm} km</span>
            {segmentFuelCost && (
              <span style={{ color: C.textDim }}>· ⛽ {segmentFuelCost} €</span>
            )}
          </div>
        )}

        {/* Visite badge */}
        {isVisite && (
          <div style={{ fontSize: 9, color: C.visite, marginTop: 2, opacity: 0.7 }}>
            non incluse dans l'itinéraire
          </div>
        )}
      </div>

      {/* Edit */}
      <button
        onClick={(e) => { e.stopPropagation(); onEdit() }}
        style={{ background: 'none', border: 'none', color: C.textDim, cursor: 'pointer', padding: 4, transition: 'color 0.2s', flexShrink: 0 }}
        onMouseEnter={(e) => { e.currentTarget.style.color = C.accent }}
        onMouseLeave={(e) => { e.currentTarget.style.color = C.textDim }}
      >
        <IconEdit />
      </button>
    </div>
  )
}
