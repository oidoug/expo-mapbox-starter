import * as Network from "expo-network";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { ArgoPoi } from "@/@types/api";
import { MapBox } from "@/@types/global";
import { fetchPois } from "@/api/argo";
import { cacheGet, cacheGetAll, cachePut, mapBoxKey, mergeCollections } from "@/cache/poiCache";

function toFeatureCollection(items: ArgoPoi[]) {
  return {
    type: "FeatureCollection",
    features: items
      .filter(p => typeof p.latitude === "number" && typeof p.longitude === "number")
      .map(p => ({
        type: "Feature",
        geometry: { type: "Point", coordinates: [p.longitude, p.latitude] },
        properties: {
          type: p.kind ?? "unknown",
          updated_at: p.updated_at ?? "",
          ...p,
        },
      })),
  } as GeoJSON.FeatureCollection<GeoJSON.Point, any>;
}

const usePois = (mapBox: MapBox | null) => {
  const [fc, setFc] = useState<GeoJSON.FeatureCollection<GeoJSON.Point, any>>({
    type: "FeatureCollection",
    features: [],
  });
  const [loading, setLoading] = useState(false);
  const [offline, setOffline] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

   // Guarda sempre o mapbox atual para o listener
  const mapBoxRef = useRef<MapBox | null>(null);

  useEffect(() => {
    mapBoxRef.current = mapBox;
  }, [mapBox]);

  const cacheKey = useMemo(() => (mapBox ? mapBoxKey(mapBox) : null), [mapBox]);

   // Evita refetch duplicado do mesmo mapbox (principalmente ao voltar online)
  const lastFetchedKeyRef = useRef<string | null>(null);


  const fetchAndCache = useCallback(
    async (bbox: MapBox, key: string) => {
      // dedupe: se já buscou esse mesmo key recentemente, não refaz
      if (lastFetchedKeyRef.current === key) return;

      abortRef.current?.abort();
      abortRef.current = new AbortController();

      setLoading(true);

      try {
        const { items } = await fetchPois(bbox, abortRef.current.signal);
        const newFc = toFeatureCollection(items);

        cachePut(key, newFc);
        lastFetchedKeyRef.current = key;

        setFc((prev) => mergeCollections([prev as any, newFc as any]));
      } catch (e: any) {
        // Se foi abort, ignora silenciosamente
        if (e?.name === "AbortError") return;
        // Se der erro de rede/servidor, mantém cache atual
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const refetchCurrent = useCallback(async () => {
    const bbox = mapBoxRef.current;

    if (!bbox) return;

    const key = mapBoxKey(bbox);

    // Se estiver offline, não tenta
    const net = await Network.getNetworkStateAsync();
    
    if (!net.isConnected) {
      setOffline(true);
      return;
    }

    setOffline(false);
    await fetchAndCache(bbox, key);
  }, [fetchAndCache]);

  useEffect(() => {
    // Carrega tudo do cache no boot (offline-first)
    const cachedAll = cacheGetAll();

    if (cachedAll.length) setFc(mergeCollections(cachedAll));
  }, []);

  useEffect(() => {
    if (!mapBox || !cacheKey) return;

    // 1) Mostra cache do bbox imediatamente
    const cached = cacheGet(cacheKey);
    if (cached) {
      setFc((prev) => mergeCollections([prev as any, cached as any]));
    }

    // 2) Detecta rede (snapshot)
    (async () => {
      const net = await Network.getNetworkStateAsync();
      const isOffline = !net.isConnected;
      setOffline(isOffline);

      if (isOffline) return;

      // 3) Online: busca e atualiza
      await fetchAndCache(mapBox, cacheKey);
    })();

    return () => {
      abortRef.current?.abort();
    };
  }, [
    mapBox?.sw_latitude,
    mapBox?.sw_longitude,
    mapBox?.ne_latitude,
    mapBox?.ne_longitude,
    cacheKey,
    fetchAndCache,
    mapBox
  ]);

   // Listener: quando voltar a ficar online, refaz request do mapbox atual
  useEffect(() => {
    let wasConnected: boolean | null = null;

    const sub = Network.addNetworkStateListener((state) => {
      const isConnected = !!state.isConnected;

      setOffline(!isConnected);

      // transição OFFLINE -> ONLINE
      if (wasConnected === false && isConnected === true) {
        refetchCurrent();
      }

      wasConnected = isConnected;
    });

    return () => {
      sub?.remove?.();
    };
  }, [refetchCurrent]);
  
  const clear = () => {
    setFc(prev => ({ ...prev, features: [] }));
  }

  return { fc, loading, offline, clear };
}

export default usePois;
