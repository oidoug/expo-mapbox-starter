import { MapBox } from "@/@types/global";

const normalizeBounds = (bounds: number[][]) => {
  const [a, b] = bounds;

  const sw = [
    Math.min(a[0], b[0]), // menor longitude
    Math.min(a[1], b[1]), // menor latitude
  ];

  const ne = [
    Math.max(a[0], b[0]), // maior longitude
    Math.max(a[1], b[1]), // maior latitude
  ];

  return { sw, ne };
}

const clamp = (n: number, min: number, max: number) => {
  return Math.max(min, Math.min(max, n));
}

// converte bounds do mapbox (lon/lat) para o formato da API
export const boundsToMapbox = (bounds: any): MapBox | null => {
  // bounds geralmente vem como [[swLon, swLat], [neLon, neLat]]
  if (!bounds || !Array.isArray(bounds) || bounds.length < 2) return null;

  const { sw, ne } = normalizeBounds(bounds);

  if (!sw || !ne) return null;

  const sw_longitude = clamp(Number(sw[0]), -180, 180);
  const sw_latitude = clamp(Number(sw[1]), -90, 90);
  const ne_longitude = clamp(Number(ne[0]), -180, 180);
  const ne_latitude = clamp(Number(ne[1]), -90, 90);

  return { sw_latitude, sw_longitude, ne_latitude, ne_longitude };
}

export const mapBoxChangedEnough = (a: MapBox | null, b: MapBox | null) => {
  if (!a || !b) return true;

  const threshold = 0.01; // ~1km aprox

  return (
    Math.abs(a.sw_latitude - b.sw_latitude) > threshold ||
    Math.abs(a.sw_longitude - b.sw_longitude) > threshold ||
    Math.abs(a.ne_latitude - b.ne_latitude) > threshold ||
    Math.abs(a.ne_longitude - b.ne_longitude) > threshold
  );
}
