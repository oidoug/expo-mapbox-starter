import * as Network from "expo-network";
import { useEffect, useMemo, useRef, useState } from "react";

import { fetchPois } from "@/api/argo";
import { bboxKey, cacheGet, cacheGetAll, cachePut, mergeCollections } from "@/cache/poiCache";

type BBox = {
  sw_latitude: number;
  sw_longitude: number;
  ne_latitude: number;
  ne_longitude: number;
};

function toFeatureCollection(items: any[]) {
  return {
    type: "FeatureCollection",
    features: items
      .filter(p => typeof p.latitude === "number" && typeof p.longitude === "number")
      .map(p => ({
        type: "Feature",
        geometry: { type: "Point", coordinates: [p.longitude, p.latitude] },
        properties: {
          id: p.id,
          type: p.type ?? "unknown",
          name: p.name ?? "",
          updated_at: p.updated_at ?? "",
        },
      })),
  } as GeoJSON.FeatureCollection<GeoJSON.Point, any>;
}

export function usePois(bbox: BBox | null) {
  const [fc, setFc] = useState<GeoJSON.FeatureCollection<GeoJSON.Point, any>>({
    type: "FeatureCollection",
    features: [],
  });
  const [loading, setLoading] = useState(false);
  const [offline, setOffline] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const key = useMemo(() => (bbox ? bboxKey(bbox) : null), [bbox]);

  useEffect(() => {
    let mounted = true;

    (async () => {
      // sempre tenta carregar algo do cache pra “parecer nativo”
      const cachedAll = cacheGetAll();

      if (!mounted) return;

      if (cachedAll.length) setFc(mergeCollections(cachedAll));
    })();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!bbox || !key) return;

    let mounted = true;

    (async () => {
      // 1) Mostra cache do bbox imediatamente, se tiver
      const cached = cacheGet(key);
      if (mounted && cached) {
        setFc(prev => mergeCollections([prev as any, cached as any]));
      }

      // 2) Detecta rede
      const net = await Network.getNetworkStateAsync();
      const isOffline = !net.isConnected;
      
			if (!mounted) return;

      setOffline(isOffline);

      // 3) Se offline, para aqui (já tem cache)
      if (isOffline) return;

      // 4) Busca rede e atualiza cache
      abortRef.current?.abort();
      abortRef.current = new AbortController();

      setLoading(true);

      try {
        const { items } = await fetchPois(bbox, abortRef.current.signal);
        const newFc = toFeatureCollection(items);

        cachePut(key, newFc);

        if (!mounted) return;

        // junta com o que já tinha (dedup)
        setFc(prev => mergeCollections([prev as any, newFc as any]));
      } catch (e) {
        // se der erro, mantém cache
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
      abortRef.current?.abort();
    };
  }, [bbox?.sw_latitude, bbox?.sw_longitude, bbox?.ne_latitude, bbox?.ne_longitude, key, bbox]);

  return { fc, loading, offline };
}
