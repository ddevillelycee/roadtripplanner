import { C, typeColor, formatDateFR } from '../utils/constants'

const fontSerif = "'Cormorant Garamond', Georgia, serif"

export default function DetailPanel({ step, isOpen, onClose, segmentKm, segmentFuelCost }) {
  if (!step) return null
  const color = typeColor(step.type)
  const multiDay = step.type === 'nuitee' && (step.duration || 1) > 1

  return (
    <div style={{
      position: 'absolute', top: 0, right: 0, bottom: 0,
      width: '32%', minWidth: 300,
      background: 'rgba(8,12,22,0.97)',
      borderLeft: `1px solid ${color}33`,
      zIndex: 30,
      display: 'flex', flexDirection: 'column',
      transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
      transition: 'transform 0.4s cubic-bezier(0.4,0,0.2,1)',
    }}>
      {/* Close */}
      <button
        onClick={onClose}
        style={{
          position: 'absolute', top: 12, right: 14, zIndex: 5,
          background: 'none', border: 'none', color: C.textDim,
          cursor: 'pointer', fontSize: 18, fontFamily: 'inherit',
          transition: 'color 0.2s',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.color = C.accent }}
        onMouseLeave={(e) => { e.currentTarget.style.color = C.textDim }}
      >
        ✕
      </button>

      {/* Photo */}
      <div style={{ position: 'relative', height: '28%', overflow: 'hidden', flexShrink: 0 }}>
        {step.img
          ? <img src={step.img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.75)' }} />
          : <div style={{ width: '100%', height: '100%', background: `${color}10` }} />
        }
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          padding: '20px 24px 14px',
          background: 'linear-gradient(transparent, rgba(8,12,22,0.95))',
        }}>
          <div style={{ fontFamily: fontSerif, fontStyle: 'italic', fontSize: 'clamp(18px, 2.4vw, 28px)', color: '#fff', fontWeight: 300 }}>
            {step.lieu}
          </div>
          <div style={{ fontSize: 10, letterSpacing: '0.16em', textTransform: 'uppercase', color: C.textDim, marginTop: 3, fontWeight: 200 }}>
            {step.pays}
          </div>
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: '18px 24px', flex: 1, display: 'flex', flexDirection: 'column', gap: 10, overflowY: 'auto' }}>

        <div style={{ fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: `${color}cc`, fontWeight: 200 }}>
          {formatDateFR(step.date)}
          {multiDay && (
            <span style={{ marginLeft: 8, background: `${color}20`, padding: '1px 6px', borderRadius: 3 }}>
              {step.duration} nuits
            </span>
          )}
        </div>

        {step.title && (
          <div style={{ fontFamily: fontSerif, fontSize: 'clamp(15px, 1.8vw, 22px)', color: C.text, fontWeight: 300, lineHeight: 1.3 }}>
            {step.title}
          </div>
        )}

        {step.desc && (
          <div style={{ fontSize: 12, color: C.textDim, fontWeight: 200, lineHeight: 1.8, letterSpacing: '0.02em' }}>
            {step.desc}
          </div>
        )}

        {/* Segment distance (calculée) */}
        {step.type !== 'visite' && segmentKm != null && (
          <div style={{
            display: 'flex', gap: 16, alignItems: 'center',
            padding: '8px 12px', borderRadius: 4,
            background: `${color}0a`, border: `1px solid ${color}22`,
          }}>
            <div>
              <div style={{ fontFamily: fontSerif, fontSize: 22, color, fontWeight: 300 }}>
                {segmentKm} km
              </div>
              <div style={{ fontSize: 9, letterSpacing: '0.14em', textTransform: 'uppercase', color: C.textVDim }}>
                depuis l'étape précédente
              </div>
            </div>
            {segmentFuelCost && (
              <div style={{ borderLeft: `1px solid ${color}22`, paddingLeft: 16 }}>
                <div style={{ fontFamily: fontSerif, fontSize: 18, color: C.accent, fontWeight: 300 }}>
                  {segmentFuelCost} €
                </div>
                <div style={{ fontSize: 9, letterSpacing: '0.14em', textTransform: 'uppercase', color: C.textVDim }}>
                  carburant estimé
                </div>
              </div>
            )}
          </div>
        )}

        {step.type === 'visite' && (
          <div style={{ fontSize: 10, color: C.visite, opacity: 0.7, fontStyle: 'italic' }}>
            📍 Visite · non incluse dans le calcul d'itinéraire
          </div>
        )}

        {/* Hôtel */}
        {step.hotel && (
          <div style={{ fontSize: 11, color: C.halte, background: 'rgba(232,168,56,0.08)', padding: '6px 10px', borderRadius: 4, border: '1px solid rgba(232,168,56,0.2)' }}>
            🏨 {step.hotel}
            {step.nightCost > 0 && (
              <span style={{ marginLeft: 8, color: C.nuitee }}>
                {step.nightCost} €/nuit
                {multiDay && ` · ${step.nightCost * step.duration} € total`}
              </span>
            )}
          </div>
        )}

        {/* Tags */}
        {step.tags?.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {step.tags.map((t, i) => (
              <span key={i} style={{
                fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase',
                padding: '3px 8px', borderRadius: 2,
                background: `${color}15`, color: `${color}bb`,
                border: `0.5px solid ${color}40`,
              }}>
                {t}
              </span>
            ))}
          </div>
        )}

        {/* Activités globales */}
        {step.activities?.length > 0 && (
          <div style={{ borderTop: `1px solid ${color}22`, paddingTop: 10 }}>
            <div style={{ fontSize: 10, fontWeight: 400, color, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>
              Activités recommandées
            </div>
            {step.activities.map((a, i) => (
              <div key={i} style={{ fontSize: 11, color: '#c9d8ec', paddingLeft: 14, position: 'relative', marginBottom: 4, lineHeight: 1.5 }}>
                <span style={{ position: 'absolute', left: 0, color }}>•</span> {a}
              </div>
            ))}
          </div>
        )}

        {/* Sub-steps (nuitées multi-jours) */}
        {multiDay && step.subSteps?.length > 0 && (
          <div style={{ borderTop: `1px solid ${color}22`, paddingTop: 10 }}>
            <div style={{ fontSize: 10, fontWeight: 400, color, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 8 }}>
              Programme jour par jour
            </div>
            {step.subSteps.map((ss, idx) => (
              <div key={ss.id || idx} style={{
                marginBottom: 10, padding: '8px 10px',
                background: `${color}08`, borderRadius: 4,
                border: `1px solid ${color}18`,
              }}>
                <div style={{ fontSize: 10, color, fontWeight: 400, marginBottom: 4 }}>
                  Jour {idx + 1}{ss.date ? ` · ${formatDateFR(ss.date)}` : ''}
                </div>
                {ss.activities?.map((a, i) => (
                  <div key={i} style={{ fontSize: 11, color: '#c9d8ec', paddingLeft: 12, position: 'relative', lineHeight: 1.5 }}>
                    <span style={{ position: 'absolute', left: 0, color }}>·</span> {a}
                  </div>
                ))}
                {(!ss.activities || ss.activities.length === 0) && (
                  <div style={{ fontSize: 10, color: C.textVDim, fontStyle: 'italic' }}>Aucune activité planifiée</div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
