// ── Color palette ──
export const C = {
  bg: '#0a0e1a',
  surface: 'rgba(10,14,26,0.94)',
  surfaceLight: 'rgba(20,28,50,0.9)',
  accent: '#5b9bd5',
  accentDim: 'rgba(91,155,213,0.5)',
  accentGlow: 'rgba(91,155,213,0.15)',
  text: '#deeaff',
  textDim: 'rgba(255,255,255,0.4)',
  textVDim: 'rgba(255,255,255,0.25)',
  nuitee: '#5b9bd5',
  halte: '#e8a838',
  visite: '#7ecfa0',
}

// ── Step type definitions ──
export const STEP_TYPES = [
  { value: 'nuitee', label: 'Nuitée', color: C.nuitee, icon: '🏨' },
  { value: 'halte', label: 'Halte', color: C.halte, icon: '☕' },
  { value: 'visite', label: 'Visite', color: C.visite, icon: '📍' },
]

export const typeColor = (t) => STEP_TYPES.find((s) => s.value === t)?.color || C.accent
export const typeIcon = (t) => STEP_TYPES.find((s) => s.value === t)?.icon || '📍'

// ── Unique ID generator ──
export const uid = () => Math.random().toString(36).slice(2, 10)

// ── Default step shape (centralised) ──
export const makeStep = (overrides = {}) => ({
  id: uid(),
  lat: 44.0,
  lng: 3.0,
  type: 'halte',
  lieu: 'Nouvelle étape',
  pays: '',
  date: '',
  title: '',
  desc: '',
  tags: [],
  img: '',
  hotel: '',
  nightCost: 0,
  duration: 1,        // nuitées multi-jours : nombre de nuits
  subSteps: [],       // [{ date: 'YYYY-MM-DD', activities: ['...'] }]
  activities: [],
  pois: [],
  ...overrides,
})

// ── Empty sub-step (1 jour d'une nuitée multi-jours) ──
export const makeSubStep = (date = '') => ({ id: uid(), date, activities: [] })

// ── Date formatter (ISO YYYY-MM-DD → French display) ──
export function formatDateFR(dateStr) {
  if (!dateStr) return ''
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return new Date(dateStr + 'T12:00:00').toLocaleDateString('fr-FR', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    })
  }
  return dateStr
}
