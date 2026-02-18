import Mapbox from "@rnmapbox/maps";
import * as Haptics from "expo-haptics";
import debounce from "lodash.debounce";
import React, { useMemo, useState } from "react";
import { View } from "react-native";

import { MapBox, MapBoxOnPressEvent } from "@/@types/global";
import { boundsToMapbox, mapBoxChangedEnough } from "@/helpers/map";
import { storage } from "@/helpers/storage";
import usePois from "@/hooks/usePois";

import DetailModal from "./DetailModal";
import FilterModal from "./FilterModal";
import Footer from "./Footer";
import { poiCircleLayer, poiSymbolLayer } from "./layers";

Mapbox.setAccessToken(process.env.EXPO_PUBLIC_MAPBOX_KEY || "");

// TODO: Da pra usar a Localizacao do usuario pra centralizar o mapa, mas por enquanto deixei fixo em NY pra facilitar os testes
const CENTER_MAP = [-73.5775844958496, 40.78942458057269];

const Map = () => {
  const lastBboxRef = React.useRef<MapBox | null>(null);

  const [mapBox, setMapBox] = useState<MapBox | null>(null);
  const [modalFilterVisible, setModalFilterVisible] = useState(false);
  const [modalDetailVisible, setModalDetailVisible] = useState<{
    status: boolean;
    detail: MapBoxOnPressEvent | null;
  }>({
    status: false,
    detail: null,
  });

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

  const handleItemPress = (e: MapBoxOnPressEvent) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    setModalDetailVisible({ status: true, detail: e });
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
          onPress={handleItemPress}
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

      <DetailModal
        visible={modalDetailVisible.status}
        detail={modalDetailVisible.detail}
        closeModal={() =>
          setModalDetailVisible({ status: false, detail: null })
        }
      />
    </View>
  );
};

export default Map;
