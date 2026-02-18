import Mapbox, {
  Camera,
  Images,
  MapView,
  ShapeSource,
  StyleURL,
  SymbolLayer,
} from "@rnmapbox/maps";
import { feature, featureCollection, point } from "@turf/helpers";
import React, { useRef, useState } from "react";

const MarkerIcon = require("../assets/images/marker.png");

Mapbox.setAccessToken(process.env.EXPO_PUBLIC_MAPBOX_KEY || "");

const styles = {
  icon: {
    iconImage: "icon",
    iconAllowOverlap: true,
  },
};

const Map = () => {
  const cameraRef = useRef<Camera>(null);
  const [stateFeatureCollection, setStateFeatureCollection] =
    useState<GeoJSON.FeatureCollection>(
      featureCollection([point([-73.970895, 40.723279])]),
    );

  const onPress = (e: GeoJSON.Feature) => {
    const aFeature = feature(e.geometry);
    aFeature.id = `${Date.now()}`;

    setStateFeatureCollection(
      featureCollection([...stateFeatureCollection.features, aFeature]),
    );
  };

  const onSourceLayerPress = (e: any) => {
    console.log(
      "You pressed a layer here are your features:",
      e.features,
      e.coordinates,
      e.point,
    );
  };

  return (
    <>
      <MapView style={{ flex: 1 }} styleURL={StyleURL.Light} onPress={onPress}>
        <Camera
          ref={cameraRef}
          defaultSettings={{
            zoomLevel: 9,
            centerCoordinate: [-73.970895, 40.723279],
          }}
        />

        <ShapeSource
          id="symbolLocationSource"
          hitbox={{ width: 20, height: 20 }}
          onPress={(e) => onSourceLayerPress(e)}
          shape={stateFeatureCollection}
        >
          <SymbolLayer
            id="symbolLocationSymbols"
            minZoomLevel={1}
            style={styles.icon}
          />

          <Images images={{ icon: MarkerIcon }} />
        </ShapeSource>
      </MapView>
    </>
  );
};

export default Map;
