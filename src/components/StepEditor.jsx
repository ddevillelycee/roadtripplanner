import { useState } from 'react'
import { C, STEP_TYPES } from '../utils/constants'
import { Btn, Input, Select } from './ui'
import { IconSearch, IconTrash } from './Icons'
import ImageSearchModal from './ImageSearchModal'

export default function StepEditor({ step, onChange, onClose, onDelete }) {
  const [imgSearch, setImgSearch] = useState(false)
  const [actText, setActText] = useState('')

  const upd = (k, v) => onChange({ ...step, [k]: v })
  const updTags = (v) => upd('tags', v.split(',').map((t) => t.trim()).filter(Boolean))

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

      {/* Coordinates */}
      <div style={{ display: 'flex', gap: 10 }}>
        <div style={{ flex: 1 }}>
          <Input label="Latitude" value={String(step.lat)} onChange={(v) => upd('lat', parseFloat(v) || 0)} />
        </div>
        <div style={{ flex: 1 }}>
          <Input label="Longitude" value={String(step.lng)} onChange={(v) => upd('lng', parseFloat(v) || 0)} />
        </div>
      </div>

      <Input label="Pays / Région" value={step.pays} onChange={(v) => upd('pays', v)} />
      <Input label="Date" type="date" value={step.date || ''} onChange={(v) => upd('date', v)} />
      <Input label="Titre" value={step.title} onChange={(v) => upd('title', v)} />
      <Input label="Description" value={step.desc} onChange={(v) => upd('desc', v)} textarea />

      {/* Distance */}
      <div style={{ display: 'flex', gap: 10 }}>
        <div style={{ flex: 1 }}>
          <Input label="Distance" value={step.km} onChange={(v) => upd('km', v)} placeholder="~560 km" />
        </div>
        <div style={{ flex: 1 }}>
          <Input label="Sous-titre km" value={step.kmsub} onChange={(v) => upd('kmsub', v)} />
        </div>
      </div>

      {/* Km total + Hotel */}
      <div style={{ display: 'flex', gap: 10 }}>
        <div style={{ flex: 1 }}>
          <Input label="Km cumulés depuis départ" value={String(step.kmTotal)} onChange={(v) => upd('kmTotal', parseInt(v) || 0)} />
        </div>
        {step.type === 'nuitee' && (
          <div style={{ flex: 1 }}>
            <Input label="🏨 Hôtel" value={step.hotel || ''} onChange={(v) => upd('hotel', v)} placeholder="Nom de l'hôtel" />
          </div>
        )}
      </div>

      {/* Night cost */}
      {step.type === 'nuitee' && (
        <Input
          label="💶 Prix de la nuitée (€)"
          type="number"
          value={step.nightCost > 0 ? String(step.nightCost) : ''}
          onChange={(v) => upd('nightCost', parseFloat(v) || 0)}
          placeholder="Ex : 95"
          min="0"
          step="1"
        />
      )}

      {/* Tags */}
      <Input label="Tags (séparés par virgule)" value={(step.tags || []).join(', ')} onChange={updTags} />

      {/* Image */}
      <div>
        <label style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.textDim, fontWeight: 200, display: 'block', marginBottom: 4 }}>
          Image
        </label>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {step.img && <img src={step.img} alt="" style={{ width: 60, height: 40, objectFit: 'cover', borderRadius: 4 }} />}
          <Btn small onClick={() => setImgSearch(true)}><IconSearch /> Chercher une image</Btn>
        </div>
        <ImageSearchModal isOpen={imgSearch} onClose={() => setImgSearch(false)} onSelect={(url) => upd('img', url)} />
      </div>

      {/* Activities */}
      <div>
        <label style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.textDim, fontWeight: 200, display: 'block', marginBottom: 6 }}>
          Activités recommandées
        </label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
          {(step.activities || []).map((a, i) => (
            <span key={i} style={{ fontSize: 11, padding: '3px 8px', borderRadius: 3, background: C.accentGlow, color: C.accent, display: 'flex', alignItems: 'center', gap: 4 }}>
              {a}
              <span style={{ cursor: 'pointer', opacity: 0.5 }} onClick={() => upd('activities', step.activities.filter((_, j) => j !== i))}>×</span>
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
        <label style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.textDim, fontWeight: 200, display: 'block', marginBottom: 6 }}>
          Points d'intérêt (zoom ville)
        </label>
        {(step.pois || []).map((p, i) => (
          <div key={p.id} style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 4, fontSize: 11, color: C.text }}>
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
