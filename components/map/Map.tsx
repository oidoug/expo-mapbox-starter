import Mapbox from "@rnmapbox/maps";
import debounce from "lodash.debounce";
import React, { useMemo, useState } from "react";
import { View } from "react-native";

import { MapBox } from "@/@types/global";
import { boundsToMapbox, mapBoxChangedEnough } from "@/helpers/map";
import { storage } from "@/helpers/storage";
import usePois from "@/hooks/usePois";

import FilterModal from "./FilterModal";
import Footer from "./Footer";
import { poiCircleLayer, poiSymbolLayer } from "./layers";

Mapbox.setAccessToken(process.env.EXPO_PUBLIC_MAPBOX_KEY || "");

const Map = () => {
  const lastBboxRef = React.useRef<MapBox | null>(null);

  const [mapBox, setMapBox] = useState<MapBox | null>(null);
  const [modalFilterVisible, setModalFilterVisible] = useState(false);

  const { fc, loading, offline, clear } = usePois(mapBox);

  const featureCount = useMemo(() => fc.features?.length ?? 0, [fc]);

  const mapRef = React.useRef<Mapbox.MapView>(null);

  // para evitar multiplas requests enquanto o usuario move o mapa, da zoom e etc
  const debouncedUpdateMapBox = React.useMemo(
    () =>
      debounce(async () => {
        const bounds = await mapRef.current?.getVisibleBounds?.();

        const next = boundsToMapbox(bounds);

        // valida se mudou o suficiente pra justificar nova request, evitando flood de requests enquanto o usuario move o mapa
        if (next && mapBoxChangedEnough(lastBboxRef.current, next)) {
          lastBboxRef.current = next;
          setMapBox(next);
        }
      }, 500), // 500ms depois que parar interação
    [],
  );

  // TODO: usar local do usuario
  const CENTER_MAP = [-73.5775844958496, 40.78942458057269];

  const toggleModal = (status: boolean) => {
    setModalFilterVisible(status);
  };

  const handleResetCacheAndReload = async () => {
    storage.clearAll();

    clear();

    // força atualização do mapbox resetando o antigo valor
    const bounds = await mapRef.current?.getVisibleBounds?.();
    const next = boundsToMapbox(bounds);
    lastBboxRef.current = next;
    setMapBox(next);

    toggleModal(false);
  };

  React.useEffect(() => {
    return () => {
      debouncedUpdateMapBox.cancel();
    };
  }, [debouncedUpdateMapBox]);

  return (
    <View style={{ flex: 1 }}>
      <Mapbox.MapView
        ref={mapRef}
        styleURL={Mapbox.StyleURL.Light}
        style={{ flex: 1 }}
        onMapIdle={debouncedUpdateMapBox}
        onDidFinishLoadingMap={debouncedUpdateMapBox}
      >
        <Mapbox.Camera zoomLevel={9} centerCoordinate={CENTER_MAP} />

        <Mapbox.ShapeSource
          id="pois"
          shape={fc as any}
          hitbox={{ width: 20, height: 20 }}
        >
          <Mapbox.CircleLayer
            id={poiCircleLayer.id}
            style={poiCircleLayer.paint}
          />
          <Mapbox.SymbolLayer
            id={poiSymbolLayer.id}
            minZoomLevel={1}
            style={{
              ...poiSymbolLayer.layout,
              ...poiSymbolLayer.paint,
            }}
          />
        </Mapbox.ShapeSource>
      </Mapbox.MapView>

      <Footer
        featureCount={featureCount}
        loading={loading}
        offline={offline}
        mapBox={mapBox}
        handleOpenFilter={() => toggleModal(true)}
      />

      <FilterModal
        visible={modalFilterVisible}
        handleResetCacheAndReload={handleResetCacheAndReload}
        closeModal={() => toggleModal(false)}
      />
    </View>
  );
};

export default Map;
