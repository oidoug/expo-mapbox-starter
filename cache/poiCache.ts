import { createMMKV } from "react-native-mmkv";

const KEY_PREFIX = "argo_pois_bbox_v1:";

const storage = createMMKV({
  id: "argo-cache",
});

// arredonda bbox pra reduzir “chaves infinitas”
export function bboxKey(b: {
  sw_latitude: number; sw_longitude: number;
  ne_latitude: number; ne_longitude: number;
}) {
  const r = (n: number) => Math.round(n * 100) / 100; // 2 casas

  return `${KEY_PREFIX}${r(b.sw_latitude)}:${r(b.sw_longitude)}:${r(b.ne_latitude)}:${r(b.ne_longitude)}`;
}

export type GeoJSONFeatureCollection = GeoJSON.FeatureCollection<GeoJSON.Point, any>;

export function cachePut(key: string, fc: GeoJSONFeatureCollection) {
  const payload = JSON.stringify({
    savedAt: Date.now(),
    fc,
  });

  storage.set(key, payload);
}

export function cacheGet(key: string): GeoJSONFeatureCollection | null {
  const raw = storage.getString(key);
  
	if (!raw) return null;

  try {
    const parsed = JSON.parse(raw);
    
		return parsed?.fc ?? null;
  } catch {
    return null;
  }
}

export function cacheListKeys(): string[] {
  const allKeys = storage.getAllKeys();

  return allKeys.filter((k: string) => k.startsWith(KEY_PREFIX));
}

export function cacheGetAll(): GeoJSONFeatureCollection[] {
  const keys = cacheListKeys();

  if (keys.length === 0) return [];

  // const pairs = storage.multiGet(keys);
  const out: GeoJSONFeatureCollection[] = [];

	for (const k of keys) {
    const raw = storage.getString(k);

    if (!raw) continue;

    try {
      const parsed = JSON.parse(raw);

      if (parsed?.fc) out.push(parsed.fc as GeoJSONFeatureCollection);
    } catch {}
  }

  return out;
}

// une várias FCs e dedup por id
export function mergeCollections(fcs: GeoJSONFeatureCollection[]) {
  const seen = new Set<string>();
  const features: any[] = [];

  for (const fc of fcs) {
    for (const f of fc.features || []) {
      const id = String((f.properties?.id ?? f.id ?? ""));
      if (!id) continue;
      if (seen.has(id)) continue;
      seen.add(id);
      features.push(f);
    }
  }

  return {
    type: "FeatureCollection",
    features,
  } as GeoJSONFeatureCollection;
}