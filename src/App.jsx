import { useState, useEffect, useCallback } from 'react'
import { C, STEP_TYPES, uid, typeColor } from './utils/constants'
import { fetchRoute, formatDuration } from './utils/routing'
import { generateExportHTML } from './utils/exportHTML'
import { DEFAULT_TRIP } from './data/demoTrip'
import MapView from './components/MapView'
import StepCard from './components/StepCard'
import StepEditor from './components/StepEditor'
import DetailPanel from './components/DetailPanel'
import { Btn, Input } from './components/ui'
import { IconPlus, IconEdit, IconEye, IconExport, IconMap, IconImport } from './components/Icons'

const fontSerif = "'Cormorant Garamond', Georgia, serif"

// ── Trip Settings sub-panel ──
function TripSettings({ trip, onChange }) {
  const upd = (k, v) => onChange({ ...trip, [k]: v })
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '12px 0' }}>
      <Input label="Titre du voyage" value={trip.title} onChange={(v) => upd('title', v)} />
      <Input label="Sous-titre" value={trip.subtitle} onChange={(v) => upd('subtitle', v)} />
      <Input label="Dates (affichage)" value={trip.dates} onChange={(v) => upd('dates', v)} />
      <Input label="Point de départ" value={trip.startPoint || ''} onChange={(v) => upd('startPoint', v)} placeholder="Ex : Saujon" />
      <Input label="Distance totale" value={trip.totalKm} onChange={(v) => upd('totalKm', v)} />
      <Input label="Clé MapTiler" value={trip.mapTilerKey} onChange={(v) => upd('mapTilerKey', v)} placeholder="Votre clé MapTiler" />

      <div style={{ paddingTop: 8, borderTop: '1px solid rgba(255,255,255,0.06)', marginTop: 4 }}>
        <div style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.textDim, fontWeight: 200, marginBottom: 8 }}>
          Carburant
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <div style={{ flex: 1 }}>
            <Input label="Prix (€/L)" type="number" value={trip.fuelPrice > 0 ? String(trip.fuelPrice) : ''} onChange={(v) => upd('fuelPrice', parseFloat(v) || 0)} placeholder="1.85" min="0" step="0.01" />
          </div>
          <div style={{ flex: 1 }}>
            <Input label="Conso. (L/100km)" type="number" value={trip.fuelConsumption > 0 ? String(trip.fuelConsumption) : ''} onChange={(v) => upd('fuelConsumption', parseFloat(v) || 0)} placeholder="7.0" min="0" step="0.1" />
          </div>
        </div>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════
export default function App() {
  // ── State ──
  const [trip, setTrip] = useState(() => {
    try {
      const saved = localStorage.getItem('roadtrip-data')
      return saved ? JSON.parse(saved) : DEFAULT_TRIP
    } catch {
      return DEFAULT_TRIP
    }
  })
  const [mode, setMode] = useState('edit') // 'edit' | 'present'
  const [activeStepId, setActiveStepId] = useState(null)
  const [editingStepId, setEditingStepId] = useState(null)
  const [routeGeoJSON, setRouteGeoJSON] = useState(null)
  const [routeInfo, setRouteInfo] = useState(null)
  const [routeLoading, setRouteLoading] = useState(false)
  const [addingPoi, setAddingPoi] = useState(false)
  const [sidebarTab, setSidebarTab] = useState('steps') // 'steps' | 'settings'

  // ── Persist to localStorage ──
  useEffect(() => {
    try {
      localStorage.setItem('roadtrip-data', JSON.stringify(trip))
    } catch (e) {
      console.warn('Failed to persist trip data:', e)
    }
  }, [trip])

  // ── Route calculation ──
  const calcRoute = useCallback(async () => {
    if (trip.steps.length < 2) return
    setRouteLoading(true)
    try {
      const coords = trip.steps.map((s) => [s.lat, s.lng])
      const result = await fetchRoute(coords, trip.mapTilerKey)
      if (result) {
        setRouteGeoJSON(result.geometry)
        setRouteInfo({
          distance: Math.round(result.distance / 1000),
          duration: result.duration,
        })
      } else {
        alert('Impossible de calculer l\'itinéraire. Vérifiez les coordonnées et réessayez.')
      }
    } catch (e) {
      console.error('Route calculation error:', e)
    }
    setRouteLoading(false)
  }, [trip.steps, trip.mapTilerKey])

  // ── Step CRUD operations ──
  const updateStep = (updatedStep) => {
    setTrip((t) => ({
      ...t,
      steps: t.steps.map((s) => (s.id === updatedStep.id ? updatedStep : s)),
    }))
  }

  const deleteStep = (id) => {
    if (!confirm('Supprimer cette étape ?')) return
    setTrip((t) => ({ ...t, steps: t.steps.filter((s) => s.id !== id) }))
    setEditingStepId(null)
    setActiveStepId(null)
  }

  const addStep = () => {
    const lastStep = trip.steps[trip.steps.length - 1]
    const newStep = {
      id: uid(),
      lat: lastStep ? lastStep.lat + 0.5 : 44.0,
      lng: lastStep ? lastStep.lng + 0.5 : 3.0,
      type: 'halte',
      lieu: 'Nouvelle étape',
      pays: '',
      date: '',
      title: '',
      desc: '',
      km: '',
      kmsub: '',
      tags: [],
      img: '',
      kmTotal: 0,
      hotel: '',
      nightCost: 0,
      activities: [],
      pois: [],
    }
    setTrip((t) => ({ ...t, steps: [...t.steps, newStep] }))
    setEditingStepId(newStep.id)
    setActiveStepId(newStep.id)
    setSidebarTab('steps')
  }

  // ── Move step up/down ──
  const moveStep = (id, direction) => {
    setTrip((t) => {
      const idx = t.steps.findIndex((s) => s.id === id)
      if (idx < 0) return t
      const newIdx = idx + direction
      if (newIdx < 0 || newIdx >= t.steps.length) return t
      const newSteps = [...t.steps]
      ;[newSteps[idx], newSteps[newIdx]] = [newSteps[newIdx], newSteps[idx]]
      return { ...t, steps: newSteps }
    })
  }

  // ── Map click handler (for POI placement) ──
  const handleMapClick = (coords) => {
    if (addingPoi && editingStepId) {
      const name = prompt('Nom du point d\'intérêt :')
      if (name) {
        const step = trip.steps.find((s) => s.id === editingStepId)
        if (step) {
          updateStep({
            ...step,
            pois: [...(step.pois || []), { id: uid(), lat: coords.lat, lng: coords.lng, name }],
          })
        }
      }
      setAddingPoi(false)
    }
  }

  // ── Export HTML ──
  const exportHTML = () => {
    const html = generateExportHTML(trip, routeGeoJSON)
    const blob = new Blob([html], { type: 'text/html' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${trip.title.replace(/\s+/g, '-').toLowerCase()}.html`
    a.click()
    URL.revokeObjectURL(url)
  }

  // ── Export JSON ──
  const exportJSON = () => {
    const data = { ...trip, _exportedAt: new Date().toISOString(), _version: '1.0' }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${trip.title.replace(/\s+/g, '-').toLowerCase()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  // ── Import JSON ──
  const importJSON = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = (e) => {
      const f = e.target.files[0]
      if (!f) return
      const reader = new FileReader()
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target.result)
          if (data.steps && Array.isArray(data.steps)) {
            setTrip(data)
            setActiveStepId(null)
            setEditingStepId(null)
            setRouteGeoJSON(null)
            setRouteInfo(null)
          } else {
            alert('Format de fichier invalide : le JSON doit contenir un tableau "steps".')
          }
        } catch {
          alert('Erreur de lecture du fichier JSON.')
        }
      }
      reader.readAsText(f)
    }
    input.click()
  }

  // ── Derived ──
  const activeStep = trip.steps.find((s) => s.id === activeStepId)
  const editingStep = trip.steps.find((s) => s.id === editingStepId)

  // ── Count by type ──
  const nuitees = trip.steps.filter((s) => s.type === 'nuitee').length
  const haltes = trip.steps.filter((s) => s.type === 'halte').length
  const visites = trip.steps.filter((s) => s.type === 'visite').length

  // ── Cost calculations ──
  const maxKmTotal = Math.max(...trip.steps.map((s) => s.kmTotal || 0), 0)
  const fuelCostTotal = (trip.fuelPrice > 0 && trip.fuelConsumption > 0 && maxKmTotal > 0)
    ? maxKmTotal * (trip.fuelConsumption / 100) * trip.fuelPrice
    : 0
  const accommodationCost = trip.steps
    .filter((s) => s.type === 'nuitee')
    .reduce((sum, s) => sum + (parseFloat(s.nightCost) || 0), 0)

  // ── Sort steps by date ──
  const sortByDate = () => {
    setTrip((t) => ({
      ...t,
      steps: [...t.steps].sort((a, b) => (a.date || '').localeCompare(b.date || '')),
    }))
  }

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', fontFamily: "'Jost', system-ui, sans-serif", background: C.bg, color: C.text, overflow: 'hidden' }}>

      {/* ════════════════════════════════════════
          LEFT SIDEBAR — Edit mode only
          ════════════════════════════════════════ */}
      {mode === 'edit' && (
        <div style={{
          width: 370, minWidth: 370, height: '100%',
          background: C.surface,
          borderRight: '1px solid rgba(255,255,255,0.06)',
          display: 'flex', flexDirection: 'column', zIndex: 20,
        }}>
          {/* Header */}
          <div style={{ padding: '16px 18px 12px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <div style={{ fontFamily: fontSerif, fontStyle: 'italic', fontSize: 22, fontWeight: 300, color: C.text }}>
                {trip.title}
              </div>
              <Btn small variant="primary" onClick={() => { setMode('present'); setEditingStepId(null) }}>
                <IconEye /> Présentation
              </Btn>
            </div>
            <div style={{ fontSize: 10, color: C.textDim, letterSpacing: '0.1em' }}>
              {trip.subtitle} · {trip.dates}
            </div>
            {/* Stats */}
            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
              {[
                { n: nuitees, label: 'nuitées', color: C.nuitee },
                { n: haltes, label: 'haltes', color: C.halte },
                { n: visites, label: 'visites', color: C.visite },
              ].map((s) => (
                <div key={s.label} style={{ fontSize: 10, color: s.color, opacity: 0.8 }}>
                  <span style={{ fontWeight: 500, fontSize: 13 }}>{s.n}</span> {s.label}
                </div>
              ))}
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            {[
              { key: 'steps', label: 'Étapes' },
              { key: 'settings', label: 'Paramètres' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setSidebarTab(tab.key)}
                style={{
                  flex: 1, padding: '10px 0', fontSize: 11,
                  letterSpacing: '0.08em', textTransform: 'uppercase',
                  fontWeight: sidebarTab === tab.key ? 400 : 200,
                  color: sidebarTab === tab.key ? C.accent : C.textDim,
                  background: 'none', border: 'none', cursor: 'pointer',
                  borderBottom: sidebarTab === tab.key ? `2px solid ${C.accent}` : '2px solid transparent',
                  fontFamily: "'Jost', sans-serif",
                  transition: 'all 0.2s',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Sidebar content */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '8px 14px' }}>

            {/* ── Settings tab ── */}
            {sidebarTab === 'settings' && (
              <>
                <TripSettings trip={trip} onChange={setTrip} />

                {/* Cost summary */}
                {(fuelCostTotal > 0 || accommodationCost > 0) && (
                  <div style={{
                    marginTop: 12, padding: '12px 14px',
                    background: C.accentGlow, borderRadius: 6,
                    border: '1px solid rgba(91,155,213,0.2)',
                    display: 'flex', flexDirection: 'column', gap: 6,
                  }}>
                    <div style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.textDim, fontWeight: 200 }}>
                      Estimation des coûts
                    </div>
                    {fuelCostTotal > 0 && (
                      <div style={{ fontSize: 12, color: C.text }}>
                        ⛽ Carburant : <span style={{ color: C.accent, fontWeight: 400 }}>{fuelCostTotal.toFixed(2)} €</span>
                        <span style={{ fontSize: 10, color: C.textDim, marginLeft: 6 }}>
                          ({maxKmTotal} km · {trip.fuelConsumption} L/100 · {trip.fuelPrice} €/L)
                        </span>
                      </div>
                    )}
                    {accommodationCost > 0 && (
                      <div style={{ fontSize: 12, color: C.text }}>
                        🏨 Hébergement : <span style={{ color: C.nuitee, fontWeight: 400 }}>{accommodationCost.toFixed(2)} €</span>
                        <span style={{ fontSize: 10, color: C.textDim, marginLeft: 6 }}>
                          ({nuitees} nuit{nuitees > 1 ? 's' : ''})
                        </span>
                      </div>
                    )}
                    {fuelCostTotal > 0 && accommodationCost > 0 && (
                      <div style={{
                        fontSize: 13, color: C.text, fontWeight: 400,
                        paddingTop: 6, borderTop: '1px solid rgba(91,155,213,0.2)',
                      }}>
                        Total estimé : <span style={{ color: C.accent }}>{(fuelCostTotal + accommodationCost).toFixed(2)} €</span>
                      </div>
                    )}
                  </div>
                )}

                <div style={{
                  display: 'flex', flexDirection: 'column', gap: 8,
                  marginTop: 16, paddingTop: 16,
                  borderTop: '1px solid rgba(255,255,255,0.06)',
                }}>
                  <div style={{ fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.textDim, fontWeight: 200, marginBottom: 4 }}>
                    Itinéraire & Export
                  </div>

                  <Btn onClick={calcRoute} style={{ width: '100%', justifyContent: 'center' }}>
                    <IconMap /> {routeLoading ? 'Calcul en cours...' : 'Calculer l\'itinéraire routier'}
                  </Btn>

                  {routeInfo && (
                    <div style={{
                      fontSize: 12, color: C.accent, textAlign: 'center',
                      padding: '8px 12px', background: C.accentGlow, borderRadius: 4,
                    }}>
                      🛣️ {routeInfo.distance.toLocaleString('fr-FR')} km · ⏱️ {formatDuration(routeInfo.duration)}
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: 8 }}>
                    <Btn onClick={exportHTML} style={{ flex: 1, justifyContent: 'center' }}>
                      <IconExport /> HTML
                    </Btn>
                    <Btn onClick={exportJSON} style={{ flex: 1, justifyContent: 'center' }}>
                      <IconExport /> JSON
                    </Btn>
                  </div>

                  <Btn variant="ghost" onClick={importJSON} style={{ width: '100%', justifyContent: 'center' }}>
                    <IconImport /> Importer un voyage (JSON)
                  </Btn>

                  <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <Btn variant="ghost" small onClick={() => {
                      if (confirm('Réinitialiser avec les données de démonstration San Remo ?')) {
                        setTrip(DEFAULT_TRIP)
                        setActiveStepId(null)
                        setEditingStepId(null)
                        setRouteGeoJSON(null)
                        setRouteInfo(null)
                      }
                    }} style={{ width: '100%', justifyContent: 'center', opacity: 0.6 }}>
                      Réinitialiser (démo San Remo)
                    </Btn>
                  </div>
                </div>
              </>
            )}

            {/* ── Steps tab ── */}
            {sidebarTab === 'steps' && (
              <>
                {editingStepId && editingStep ? (
                  /* Step editor */
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.06)', marginBottom: 4 }}>
                      <button
                        onClick={() => setEditingStepId(null)}
                        style={{ background: 'none', border: 'none', color: C.accent, cursor: 'pointer', fontSize: 12, fontFamily: "'Jost', sans-serif" }}
                      >
                        ← Retour
                      </button>
                      <span style={{ fontSize: 14, fontWeight: 400, flex: 1 }}>{editingStep.lieu}</span>
                      {/* Move buttons */}
                      <Btn small variant="ghost" onClick={() => moveStep(editingStep.id, -1)} style={{ padding: '3px 6px', fontSize: 10 }}>↑</Btn>
                      <Btn small variant="ghost" onClick={() => moveStep(editingStep.id, 1)} style={{ padding: '3px 6px', fontSize: 10 }}>↓</Btn>
                    </div>

                    {/* POI add button */}
                    <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                      <Btn small variant={addingPoi ? 'primary' : 'ghost'} onClick={() => setAddingPoi(!addingPoi)}>
                        📌 {addingPoi ? 'Cliquez sur la carte...' : 'Ajouter un POI sur la carte'}
                      </Btn>
                    </div>

                    <StepEditor
                      step={editingStep}
                      onChange={updateStep}
                      onClose={() => setEditingStepId(null)}
                      onDelete={() => deleteStep(editingStep.id)}
                    />
                  </div>
                ) : (
                  /* Step list */
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '6px 0 2px' }}>
                      <Btn small variant="ghost" onClick={sortByDate} style={{ fontSize: 10 }}>
                        📅 Trier par date
                      </Btn>
                    </div>
                    {trip.steps.map((s, idx) => {
                      const prevKm = idx > 0 ? (trip.steps[idx - 1].kmTotal || 0) : 0
                      const segKm = (s.kmTotal || 0) - prevKm
                      const segFuelCost = (trip.fuelPrice > 0 && trip.fuelConsumption > 0 && segKm > 0)
                        ? (segKm * (trip.fuelConsumption / 100) * trip.fuelPrice).toFixed(2)
                        : null
                      return (
                        <StepCard
                          key={s.id}
                          step={s}
                          isActive={s.id === activeStepId}
                          segmentKm={segKm > 0 ? segKm : null}
                          segmentFuelCost={segFuelCost}
                          onClick={() => setActiveStepId(s.id === activeStepId ? null : s.id)}
                          onEdit={() => {
                            setEditingStepId(s.id)
                            setActiveStepId(s.id)
                          }}
                        />
                      )
                    })}
                    <div style={{ padding: '14px 0' }}>
                      <Btn onClick={addStep} style={{ width: '100%', justifyContent: 'center' }}>
                        <IconPlus /> Ajouter une étape
                      </Btn>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════
          MAP AREA
          ════════════════════════════════════════ */}
      <div style={{ flex: 1, position: 'relative' }}>
        <MapView
          trip={trip}
          mode={mode}
          activeStepId={activeStepId}
          onStepClick={(id) => setActiveStepId(id === activeStepId ? null : id)}
          onMapClick={handleMapClick}
          routeGeoJSON={routeGeoJSON}
        />

        {/* ── Presentation mode overlays ── */}
        {mode === 'present' && (
          <>
            {/* Title block */}
            <div style={{
              position: 'absolute', top: '3%', left: '3%', zIndex: 20,
              pointerEvents: 'none', background: 'rgba(10,14,26,0.85)',
              padding: '10px 16px', borderRadius: 5,
              borderLeft: `3px solid ${C.accent}`,
            }}>
              <div style={{ fontSize: 10, letterSpacing: '0.25em', textTransform: 'uppercase', color: 'rgba(140,180,230,0.6)', fontWeight: 200, marginBottom: 3 }}>
                {trip.subtitle}
              </div>
              <div style={{ fontFamily: fontSerif, fontStyle: 'italic', fontSize: 'clamp(20px, 3vw, 36px)', color: C.text, fontWeight: 300, lineHeight: 1 }}>
                {trip.title}
              </div>
              <div style={{ fontSize: 9, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'rgba(140,180,230,0.4)', fontWeight: 200, marginTop: 4 }}>
                {trip.dates} · {trip.totalKm}
              </div>
            </div>

            {/* Km counter */}
            {activeStep && (
              <div style={{
                position: 'absolute', bottom: '4%', left: '3%', zIndex: 20,
                pointerEvents: 'none', background: 'rgba(10,14,26,0.85)',
                padding: '8px 14px', borderRadius: 5,
              }}>
                <div style={{ fontFamily: fontSerif, fontSize: 'clamp(22px, 3.2vw, 40px)', color: C.accent, fontWeight: 300, lineHeight: 1 }}>
                  {activeStep.kmTotal > 0 ? `${activeStep.kmTotal.toLocaleString('fr-FR')} km` : '—'}
                </div>
                <div style={{ fontSize: 8, letterSpacing: '0.18em', textTransform: 'uppercase', color: C.textVDim, fontWeight: 200 }}>
                  km depuis {trip.startPoint || trip.steps[0]?.lieu || 'le départ'}
                </div>
              </div>
            )}

            {/* Legend */}
            <div style={{
              position: 'absolute', bottom: '4%', right: '3%', zIndex: 20,
              background: 'rgba(10,14,26,0.85)', padding: '8px 14px', borderRadius: 5,
              display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-end',
            }}>
              {STEP_TYPES.map((t) => (
                <div key={t.value} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', border: `1.5px solid ${t.color}`, background: C.bg }} />
                  <div style={{ fontSize: 8, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.textVDim, fontWeight: 200 }}>
                    {t.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Back to edit */}
            <div style={{ position: 'absolute', top: '3%', right: '3%', zIndex: 40 }}>
              <Btn variant="ghost" small onClick={() => setMode('edit')} style={{ background: 'rgba(10,14,26,0.85)' }}>
                <IconEdit /> Éditer
              </Btn>
            </div>

            {/* Detail panel */}
            <DetailPanel step={activeStep} isOpen={!!activeStepId} onClose={() => setActiveStepId(null)} />
          </>
        )}

        {/* ── Edit mode: mini info tooltip ── */}
        {mode === 'edit' && activeStep && !editingStepId && (
          <div style={{
            position: 'absolute', bottom: 20, left: 20, zIndex: 20,
            background: 'rgba(10,14,26,0.92)', padding: '12px 16px', borderRadius: 6,
            border: `1px solid ${typeColor(activeStep.type)}33`,
            maxWidth: 300, backdropFilter: 'blur(4px)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <div style={{
                width: 8, height: 8, borderRadius: '50%',
                background: typeColor(activeStep.type),
              }} />
              <div style={{ fontSize: 15, fontWeight: 400, color: C.text }}>
                {activeStep.lieu}
              </div>
            </div>
            <div style={{ fontSize: 11, color: C.textDim }}>{activeStep.date}</div>
            {activeStep.title && (
              <div style={{ fontSize: 11, color: C.textDim, marginTop: 2, fontStyle: 'italic' }}>
                {activeStep.title}
              </div>
            )}
            {activeStep.hotel && (
              <div style={{ fontSize: 10, color: C.halte, marginTop: 4 }}>🏨 {activeStep.hotel}</div>
            )}
            {activeStep.km && (
              <div style={{ fontSize: 10, color: C.accent, marginTop: 2 }}>🛣️ {activeStep.km}</div>
            )}
          </div>
        )}

        {/* ── POI placement indicator ── */}
        {addingPoi && (
          <div style={{
            position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)',
            zIndex: 40, background: C.accent, color: C.bg,
            padding: '8px 20px', borderRadius: 20, fontSize: 12, fontWeight: 400,
            boxShadow: '0 4px 20px rgba(91,155,213,0.4)',
          }}>
            📌 Cliquez sur la carte pour placer le point d'intérêt
          </div>
        )}
      </div>
    </div>
  )
}
