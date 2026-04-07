const UNSPLASH_ACCESS_KEY = import.meta.env.VITE_UNSPLASH_KEY || ''

/**
 * Search images on Unsplash.
 * If no API key or request fails, returns placeholder URLs.
 *
 * @param {string} query
 * @returns {Promise<Array<{id: string, url: string, thumb: string, credit: string}>>}
 */
export async function searchImages(query) {
  if (UNSPLASH_ACCESS_KEY) {
    try {
      const r = await fetch(
        `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=12&client_id=${UNSPLASH_ACCESS_KEY}`
      )
      if (r.ok) {
        const d = await r.json()
        return (
          d.results?.map((p) => ({
            id: p.id,
            url: p.urls.regular,
            thumb: p.urls.thumb,
            credit: p.user.name,
            link: p.links.html,
          })) || []
        )
      }
    } catch (e) {
      console.warn('Unsplash search failed:', e.message)
    }
  }

  // Fallback: use Unsplash source (no API key needed, random images)
  return Array.from({ length: 9 }, (_, i) => ({
    id: `fallback-${i}`,
    url: `https://source.unsplash.com/800x600/?${encodeURIComponent(query)}&sig=${Date.now() + i}`,
    thumb: `https://source.unsplash.com/300x200/?${encodeURIComponent(query)}&sig=${Date.now() + i}`,
    credit: 'Unsplash',
    link: '',
  }))
}
