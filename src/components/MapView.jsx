import { useEffect, useRef, useCallback } from 'react'
import maplibregl from 'maplibre-gl'
import { C, typeColor } from '../utils/constants'

export default function MapView({ trip, mode, activeStepId, onStepClick, onMapClick, routeGeoJSON }) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const markersRef = useRef([])

  // ── Initialize map ──
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: `https://api.maptiler.com/maps/dataviz-dark/style.json?key=${trip.mapTilerKey}`,
      center: [3.8, 44.2],
      zoom: 5.5,
      attributionControl: false,
    })

    map.addControl(new maplibregl.NavigationControl(), 'top-right')

    map.on('click', (e) => {
      onMapClick?.({ lat: e.lngLat.lat, lng: e.lngLat.lng })
    })

    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [trip.mapTilerKey])

  // ── Update markers ──
  const updateMarkers = useCallback(() => {
    if (!mapRef.current) return

    // Remove old markers
    markersRef.current.forEach((m) => m.remove())
    markersRef.current = []

    trip.steps.forEach((s) => {
      const color = typeColor(s.type)
      const isActive = s.id === activeStepId
      const size = s.type === 'nuitee' ? 16 : s.type === 'visite' ? 12 : 9

      // Main marker element
      const el = document.createElement('div')
el.style.cssText = `
        width: ${size}px; height: ${size}px; border-radius: 50%;
        background: ${C.bg}; border: 2px solid ${color};
        cursor: pointer;
        box-shadow: 0 0 ${isActive ? 16 : 8}px ${color}66;
        transition: box-shadow 0.3s;
      `
      if (isActive) el.classList.add('marker-pulse')

      // Inner dot for nuitée
      if (s.type === 'nuitee') {
        const inner = document.createElement('div')
        inner.style.cssText = `
          position: absolute; top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          width: ${size * 0.4}px; height: ${size * 0.4}px;
          border-radius: 50%; background: ${color};
        `
        el.appendChild(inner)
      }

      el.addEventListener('click', (e) => {
        e.stopPropagation()
        onStepClick(s.id)
      })

      // Hover effect
      el.addEventListener('mouseenter', () => {
         el.style.boxShadow = `0 0 20px ${color}88`
      })
      el.addEventListener('mouseleave', () => {
         el.style.boxShadow = `0 0 ${isActive ? 16 : 8}px ${color}66`
      })

      const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat([s.lng, s.lat])
        .addTo(mapRef.current)
      markersRef.current.push(marker)

      // POI sub-markers
      if (s.pois) {
        s.pois.forEach((p) => {
          const pel = document.createElement('div')
          pel.style.cssText = `
            width: 7px; height: 7px; border-radius: 50%;
            background: ${color}; opacity: 0.6;
            cursor: pointer; box-shadow: 0 0 6px ${color}44;
          `
          pel.title = p.name

          // Tooltip on hover
          pel.addEventListener('mouseenter', () => {
            pel.style.opacity = '1'
          })
          pel.addEventListener('mouseleave', () => {
            pel.style.opacity = '0.6'
          })

          const pm = new maplibregl.Marker({ element: pel, anchor: 'center' })
            .setLngLat([p.lng, p.lat])
            .addTo(mapRef.current)
          markersRef.current.push(pm)
        })
      }
    })
  }, [trip.steps, activeStepId, onStepClick])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    if (map.isStyleLoaded()) {
      updateMarkers()
    } else {
      map.on('load', updateMarkers)
    }
  }, [updateMarkers])

  // ── Route line ──
  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    const addRoute = () => {
      // Remove existing route
      if (map.getLayer('route-line')) map.removeLayer('route-line')
      if (map.getSource('route')) map.removeSource('route')

      if (routeGeoJSON) {
        map.addSource('route', {
          type: 'geojson',
          data: { type: 'Feature', geometry: routeGeoJSON },
        })
        map.addLayer({
          id: 'route-line',
          type: 'line',
          source: 'route',
          paint: {
            'line-color': C.accent,
            'line-width': 2.5,
            'line-opacity': 0.8,
          },
          layout: {
            'line-cap': 'round',
            'line-join': 'round',
          },
        })
      }
    }

    if (map.isStyleLoaded()) {
      addRoute()
    } else {
      map.on('load', addRoute)
    }
  }, [routeGeoJSON])

  // ── Fly to active step ──
  useEffect(() => {
    if (!mapRef.current || !activeStepId) return
    const s = trip.steps.find((s) => s.id === activeStepId)
    if (s) {
      const hasPois = s.pois?.length > 0
      mapRef.current.flyTo({
        center: [s.lng, s.lat],
        zoom: hasPois ? 13 : 8,
        duration: 1200,
      })
    }
  }, [activeStepId, trip.steps])

  return (
    <div
      ref={containerRef}
      style={{ width: '100%', height: '100%' }}
    />
  )
}
