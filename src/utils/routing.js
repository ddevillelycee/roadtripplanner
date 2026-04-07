/**
 * Fetch a driving route via OSRM public server.
 * Falls back to MapTiler Directions API if OSRM fails.
 *
 * @param {Array<[number, number]>} coords - Array of [lat, lng] pairs
 * @param {string} [mapTilerKey] - MapTiler API key for fallback
 * @returns {Promise<{geometry: object, distance: number, duration: number} | null>}
 */
export async function fetchRoute(coords, mapTilerKey) {
  // OSRM expects lng,lat
  const coordStr = coords.map((c) => `${c[1]},${c[0]}`).join(';')

  // ── Try OSRM first ──
  try {
    const r = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${coordStr}?overview=full&geometries=geojson`
    )
    const d = await r.json()
    if (d.routes?.[0]) {
      return {
        geometry: d.routes[0].geometry,
        distance: d.routes[0].distance,
        duration: d.routes[0].duration,
      }
    }
  } catch (e) {
    console.warn('OSRM failed:', e.message)
  }

  // ── Fallback: MapTiler Directions ──
  if (mapTilerKey) {
    try {
      const r = await fetch(
        `https://api.maptiler.com/directions/driving/${coordStr}?key=${mapTilerKey}&geometries=geojson&overview=full`
      )
      const d = await r.json()
      if (d.routes?.[0]) {
        return {
          geometry: d.routes[0].geometry,
          distance: d.routes[0].distance,
          duration: d.routes[0].duration,
        }
      }
    } catch (e) {
      console.warn('MapTiler Directions also failed:', e.message)
    }
  }

  return null
}

/**
 * Format a duration in seconds to a human-readable string.
 * @param {number} seconds
 * @returns {string} e.g. "7h25"
 */
export function formatDuration(seconds) {
  const h = Math.floor(seconds / 3600)
  const m = Math.round((seconds % 3600) / 60)
  if (h === 0) return `${m} min`
  return `${h}h${String(m).padStart(2, '0')}`
}
