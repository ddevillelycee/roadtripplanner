import { useState } from 'react'
import { C } from '../utils/constants'
import { searchImages } from '../utils/imageSearch'
import { Btn } from './ui'
import { IconSearch, IconX } from './Icons'

export default function ImageSearchModal({ isOpen, onClose, onSelect }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [urlMode, setUrlMode] = useState(false)
  const [customUrl, setCustomUrl] = useState('')

  const doSearch = async () => {
    if (!query.trim()) return
    setLoading(true)
    const imgs = await searchImages(query)
    setResults(imgs)
    setLoading(false)
  }

  if (!isOpen) return null

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 600, maxWidth: '92vw', maxHeight: '80vh',
          background: C.bg, border: '1px solid rgba(91,155,213,0.2)',
          borderRadius: 8, overflow: 'hidden', display: 'flex', flexDirection: 'column',
        }}
      >
        {/* Header */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, color: C.text, fontStyle: 'italic', fontWeight: 300 }}>
            Rechercher une image
          </span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: C.textDim, cursor: 'pointer' }}>
            <IconX />
          </button>
        </div>

        {/* Mode toggle */}
        <div style={{ padding: '12px 20px', display: 'flex', gap: 8 }}>
          <Btn small variant={urlMode ? 'ghost' : 'default'} onClick={() => setUrlMode(false)}>Recherche</Btn>
          <Btn small variant={urlMode ? 'default' : 'ghost'} onClick={() => setUrlMode(true)}>URL directe</Btn>
        </div>

        {urlMode ? (
          <div style={{ padding: '0 20px 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <input
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder="https://..."
              style={{
                fontFamily: "'Jost', sans-serif", fontSize: 13,
                background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 4, color: C.text, padding: '8px 14px', outline: 'none', width: '100%',
              }}
            />
            {customUrl && (
              <img src={customUrl} alt="preview" style={{ maxHeight: 200, objectFit: 'contain', borderRadius: 4 }}
                onError={(e) => { e.target.style.display = 'none' }} />
            )}
            <Btn variant="primary" onClick={() => { if (customUrl) { onSelect(customUrl); onClose() } }}>
              Utiliser cette image
            </Btn>
          </div>
        ) : (
          <>
            {/* Search bar */}
            <div style={{ padding: '0 20px 12px', display: 'flex', gap: 8 }}>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && doSearch()}
                placeholder="Ex: Rocamadour, Provence lavande..."
                style={{
                  flex: 1, fontFamily: "'Jost', sans-serif", fontSize: 13,
                  background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 4, color: C.text, padding: '8px 14px', outline: 'none',
                }}
              />
              <Btn variant="primary" onClick={doSearch}><IconSearch /> Chercher</Btn>
            </div>

            {/* Results grid */}
            <div style={{ flex: 1, overflow: 'auto', padding: '0 20px 20px' }}>
              {loading && (
                <div style={{ color: C.textDim, fontSize: 12, textAlign: 'center', padding: 30 }}>
                  Recherche en cours...
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                {results.map((img) => (
                  <div
                    key={img.id}
                    onClick={() => { onSelect(img.url); onClose() }}
                    style={{
                      cursor: 'pointer', borderRadius: 4, overflow: 'hidden',
                      aspectRatio: '4/3', position: 'relative',
                      border: '1px solid rgba(255,255,255,0.06)',
                      transition: 'border-color 0.2s',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = C.accent }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)' }}
                  >
                    <img src={img.thumb || img.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '4px 6px', background: 'rgba(0,0,0,0.7)', fontSize: 9, color: C.textDim }}>
                      © {img.credit}
                    </div>
                  </div>
                ))}
              </div>
              {!loading && results.length === 0 && (
                <div style={{ color: C.textVDim, fontSize: 12, textAlign: 'center', padding: 30 }}>
                  Tapez un mot-clé et lancez la recherche
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
