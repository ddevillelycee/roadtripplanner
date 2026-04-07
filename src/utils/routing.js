/**
 * Fetch a driving route via OSRM public server.
 * Falls back to MapTiler Directions API if OSRM fails.
 */
export async function fetchRoute(coords, mapTilerKey) {
  const coordStr = coords.map((c) => `${c[1]},${c[0]}`).join(';')

  try {
    const r = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${coordStr}?overview=full&geometries=geojson&steps=false`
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
 * Calculate driving distance (km) between each consecutive pair of routing
 * steps, skipping "visite" steps entirely.
 *
 * Returns an array parallel to allSteps:
 *   null   → first step or a "visite" step
 *   number → km driven to reach this step from the previous routing step
 */
export async function fetchSegmentDistances(allSteps, mapTilerKey) {
  const routingSteps = allSteps
    .map((s, i) => ({ s, i }))
    .filter(({ s }) => s.type !== 'visite' && s.lat && s.lng)

  const result = new Array(allSteps.length).fill(null)
  if (routingSteps.length < 2) return result

  for (let k = 1; k < routingSteps.length; k++) {
    const from = routingSteps[k - 1].s
    const to = routingSteps[k].s
    try {
      const route = await fetchRoute([[from.lat, from.lng], [to.lat, to.lng]], mapTilerKey)
      if (route) {
        result[routingSteps[k].i] = Math.round(route.distance / 1000)
      }
    } catch (e) {
      console.warn('Segment failed:', e.message)
    }
  }

  return result
}

/**
 * Format a duration in seconds to a human-readable string.
 */
export function formatDuration(seconds) {
  const h = Math.floor(seconds / 3600)
  const m = Math.round((seconds % 3600) / 60)
  if (h === 0) return `${m} min`
  return `${h}h${String(m).padStart(2, '0')}`
}

/**
 * Geocode a place name to { lat, lng, label }.
 * Uses Nominatim (free), falls back to MapTiler if key provided.
 */
export async function geocodePlace(query, mapTilerKey) {
  try {
    const r = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`,
      { headers: { 'Accept-Language': 'fr', 'User-Agent': 'RoadTripPlanner/1.0' } }
    )
    const d = await r.json()
    if (d[0]) {
      return {
        lat: parseFloat(d[0].lat),
        lng: parseFloat(d[0].lon),
        label: d[0].display_name,
      }
    }
  } catch (e) {
    console.warn('Nominatim failed:', e.message)
  }

  if (mapTilerKey) {
    try {
      const r = await fetch(
        `https://api.maptiler.com/geocoding/${encodeURIComponent(query)}.json?key=${mapTilerKey}&limit=1&language=fr`
      )
      const d = await r.json()
      if (d.features?.[0]) {
        const [lng, lat] = d.features[0].geometry.coordinates
        return { lat, lng, label: d.features[0].place_name }
      }
    } catch (e) {
      console.warn('MapTiler geocoding failed:', e.message)
    }
  }

  return null
}
