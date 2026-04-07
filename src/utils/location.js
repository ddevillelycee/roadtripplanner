// src/utils/location.js
const MAPTILER_KEY = import.meta.env.VITE_MAPTILER_KEY;

export async function searchLocation(query) {
  if (!query) return null;
  try {
    const response = await fetch(
      `https://api.maptiler.com/geocoding/${encodeURIComponent(query)}.json?key=${MAPTILER_KEY}`
    );
    const data = await response.json();
    if (data.features && data.features.length > 0) {
      const [lng, lat] = data.features[0].center;
      return { lat, lng, place_name: data.features[0].place_name };
    }
    return null;
  } catch (error) {
    console.error("Erreur lors de la recherche de lieu :", error);
    return null;
  }
}