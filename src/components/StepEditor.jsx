import { useState } from 'react'
import { C, STEP_TYPES, makeSubStep, formatDateFR } from '../utils/constants'
import { Btn, Input, Select } from './ui'
import { IconSearch, IconTrash } from './Icons'
import ImageSearchModal from './ImageSearchModal'
import { geocodePlace } from '../utils/routing'

export default function StepEditor({ step, onChange, onClose, onDelete, mapTilerKey }) {
  const [imgSearch, setImgSearch] = useState(false)
  const [actText, setActText] = useState('')
  const [geoQuery, setGeoQuery] = useState('')
  const [geoLoading, setGeoLoading] = useState(false)
  const [geoError, setGeoError] = useState('')

  const upd = (k, v) => onChange({ ...step, [k]: v })
  const updTags = (v) => upd('tags', v.split(',').map((t) => t.trim()).filter(Boolean))

  // ── Geocoding ──
  const handleGeocode = async () => {
    if (!geoQuery.trim()) return
    setGeoLoading(true)
    setGeoError('')
    const result = await geocodePlace(geoQuery, mapTilerKey)
    if (result) {
      onChange({ ...step, lat: result.lat, lng: result.lng })
      setGeoError('')
    } else {
      setGeoError('Lieu introuvable. Essayez un nom plus précis.')
    }
    setGeoLoading(false)
  }

  // ── Multi-day subSteps ──
  const addSubStep = () => {
    const existing = step.subSteps || []
    upd('subSteps', [...existing, makeSubStep(step.date)])
  }

  const removeSubStep = (idx) => {
    upd('subSteps', (step.subSteps || []).filter((_, i) => i !== idx))
  }

  const updateSubStep = (idx, field, value) => {
    const updated = (step.subSteps || []).map((ss, i) =>
      i === idx ? { ...ss, [field]: value } : ss
    )
    upd('subSteps', updated)
  }

  const addSubActivity = (idx, text) => {
    if (!text.trim()) return
    const updated = (step.subSteps || []).map((ss, i) =>
      i === idx ? { ...ss, activities: [...(ss.activities || []), text.trim()] } : ss
    )
    upd('subSteps', updated)
  }

  const removeSubActivity = (ssIdx, actIdx) => {
    const updated = (step.subSteps || []).map((ss, i) =>
      i === ssIdx
        ? { ...ss, activities: ss.activities.filter((_, j) => j !== actIdx) }
        : ss
    )
    upd('subSteps', updated)
  }

  const labelStyle = {
    fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase',
    color: C.textDim, fontWeight: 200, display: 'block', marginBottom: 4,
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: '16px 0' }}>

      {/* Type + Lieu */}
      <div style={{ display: 'flex', gap: 10 }}>
        <div style={{ flex: 1 }}>
          <Select label="Type d'étape" value={step.type} onChange={(v) => upd('type', v)} options={STEP_TYPES} />
        </div>
        <div style={{ flex: 1 }}>
          <Input label="Lieu" value={step.lieu} onChange={(v) => upd('lieu', v)} />
        </div>
      </div>

      {/* Recherche de lieu (géocodage) */}
      <div>
        <label style={labelStyle}>📍 Rechercher un lieu</label>
        <div style={{ display: 'flex', gap: 6 }}>
          <input
            value={geoQuery}
            onChange={(e) => setGeoQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleGeocode()}
            placeholder="Ex : Aix-en-Provence, France"
            style={{
              flex: 1, fontFamily: "'Jost', sans-serif", fontSize: 11,
              background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 3, color: C.text, padding: '5px 10px', outline: 'none',
            }}
          />
          <Btn small onClick={handleGeocode} disabled={geoLoading}>
            {geoLoading ? '…' : '🔍'}
          </Btn>
        </div>
        {geoError && (
          <div style={{ fontSize: 10, color: '#e06060', marginTop: 4 }}>{geoError}</div>
        )}
        {step.lat !== 0 && step.lng !== 0 && (
          <div style={{ fontSize: 10, color: C.textVDim, marginTop: 3 }}>
            {step.lat.toFixed(4)}, {step.lng.toFixed(4)}
          </div>
        )}
      </div>

      <Input label="Pays / Région" value={step.pays} onChange={(v) => upd('pays', v)} />
      <Input label="Date" type="date" value={step.date || ''} onChange={(v) => upd('date', v)} />
      <Input label="Titre" value={step.title} onChange={(v) => upd('title', v)} />
      <Input label="Description" value={step.desc} onChange={(v) => upd('desc', v)} textarea />

      {/* Nuitée : hôtel + prix + durée multi-jours */}
      {step.type === 'nuitee' && (
        <>
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ flex: 2 }}>
              <Input label="🏨 Hôtel" value={step.hotel || ''} onChange={(v) => upd('hotel', v)} placeholder="Nom de l'hôtel" />
            </div>
            <div style={{ flex: 1 }}>
              <Input
                label="💶 Prix/nuit (€)"
                type="number"
                value={step.nightCost > 0 ? String(step.nightCost) : ''}
                onChange={(v) => upd('nightCost', parseFloat(v) || 0)}
                placeholder="95"
                min="0"
              />
            </div>
          </div>

          {/* Durée multi-jours */}
          <div>
            <Input
              label="Nombre de nuits"
              type="number"
              value={String(step.duration || 1)}
              onChange={(v) => {
                const n = Math.max(1, parseInt(v) || 1)
                upd('duration', n)
              }}
              min="1"
              placeholder="1"
            />
          </div>

          {/* Sub-steps par jour */}
          {(step.duration || 1) > 1 && (
            <div>
              <label style={labelStyle}>Activités par jour</label>
              {(step.subSteps || []).map((ss, idx) => (
                <SubStepEditor
                  key={ss.id || idx}
                  ss={ss}
                  idx={idx}
                  onDateChange={(v) => updateSubStep(idx, 'date', v)}
                  onAddActivity={(t) => addSubActivity(idx, t)}
                  onRemoveActivity={(aIdx) => removeSubActivity(idx, aIdx)}
                  onRemove={() => removeSubStep(idx)}
                />
              ))}
              <Btn small onClick={addSubStep} style={{ marginTop: 6 }}>
                + Ajouter un jour
              </Btn>
            </div>
          )}
        </>
      )}

      {/* Tags */}
      <Input label="Tags (séparés par virgule)" value={(step.tags || []).join(', ')} onChange={updTags} />

      {/* Image */}
      <div>
        <label style={labelStyle}>Image</label>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {step.img && <img src={step.img} alt="" style={{ width: 60, height: 40, objectFit: 'cover', borderRadius: 4 }} />}
          <Btn small onClick={() => setImgSearch(true)}><IconSearch /> Chercher une image</Btn>
        </div>
        <ImageSearchModal isOpen={imgSearch} onClose={() => setImgSearch(false)} onSelect={(url) => upd('img', url)} />
      </div>

      {/* Activités globales */}
      <div>
        <label style={labelStyle}>Activités recommandées</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
          {(step.activities || []).map((a, i) => (
            <span key={i} style={{
              fontSize: 11, padding: '3px 8px', borderRadius: 3,
              background: C.accentGlow, color: C.accent,
              display: 'flex', alignItems: 'center', gap: 4,
            }}>
              {a}
              <span style={{ cursor: 'pointer', opacity: 0.5 }}
                onClick={() => upd('activities', step.activities.filter((_, j) => j !== i))}>×</span>
            </span>
          ))}
        </div>
        <input
          value={actText}
          onChange={(e) => setActText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && actText.trim()) {
              upd('activities', [...(step.activities || []), actText.trim()])
              setActText('')
            }
          }}
          placeholder="Ajouter une activité (Entrée pour valider)..."
          style={{
            width: '100%', fontFamily: "'Jost', sans-serif", fontSize: 11,
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 3, color: C.text, padding: '5px 10px', outline: 'none',
          }}
        />
      </div>

      {/* POIs */}
      <div>
        <label style={labelStyle}>Points d'intérêt (zoom ville)</label>
        {(step.pois || []).map((p, i) => (
          <div key={p.id} style={{
            display: 'flex', gap: 6, alignItems: 'center',
            marginBottom: 4, fontSize: 11, color: C.text,
          }}>
            <span style={{ color: C.accent }}>📌</span> {p.name}
            <span style={{ color: C.textVDim, fontSize: 10 }}>({p.lat.toFixed(3)}, {p.lng.toFixed(3)})</span>
            <span style={{ cursor: 'pointer', color: '#e06060', fontSize: 10, marginLeft: 4 }}
              onClick={() => upd('pois', step.pois.filter((_, j) => j !== i))}>
              suppr.
            </span>
          </div>
        ))}
        <div style={{ fontSize: 10, color: C.textVDim, marginTop: 4 }}>
          💡 Cliquez sur la carte pour ajouter un point d'intérêt
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
        <Btn variant="primary" onClick={onClose}>✓ Enregistrer</Btn>
        <Btn variant="danger" small onClick={onDelete}><IconTrash /> Supprimer</Btn>
      </div>
    </div>
  )
}

// ── Sub-component : one day within a multi-night stay ──
function SubStepEditor({ ss, idx, onDateChange, onAddActivity, onRemoveActivity, onRemove }) {
  const [text, setText] = useState('')

  return (
    <div style={{
      marginBottom: 10, padding: '8px 10px',
      background: 'rgba(91,155,213,0.06)',
      border: '1px solid rgba(91,155,213,0.12)',
      borderRadius: 4,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <div style={{ fontSize: 10, color: C.textDim, fontWeight: 200 }}>Jour {idx + 1}</div>
        <input
          type="date"
          value={ss.date || ''}
          onChange={(e) => onDateChange(e.target.value)}
          style={{
            flex: 1, fontFamily: "'Jost', sans-serif", fontSize: 11,
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 3, color: C.text, padding: '3px 8px', outline: 'none',
          }}
        />
        <span style={{ cursor: 'pointer', color: '#e06060', fontSize: 10 }} onClick={onRemove}>×</span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 4 }}>
        {(ss.activities || []).map((a, i) => (
          <span key={i} style={{
            fontSize: 10, padding: '2px 6px', borderRadius: 3,
            background: 'rgba(91,155,213,0.1)', color: C.accent,
            display: 'flex', alignItems: 'center', gap: 3,
          }}>
            {a}
            <span style={{ cursor: 'pointer', opacity: 0.5 }} onClick={() => onRemoveActivity(i)}>×</span>
          </span>
        ))}
      </div>

      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && text.trim()) {
            onAddActivity(text.trim())
            setText('')
          }
        }}
        placeholder="Activité du jour (Entrée)..."
        style={{
          width: '100%', fontFamily: "'Jost', sans-serif", fontSize: 10,
          background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: 3, color: C.text, padding: '4px 8px', outline: 'none',
        }}
      />
    </div>
  )
}
