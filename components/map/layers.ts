export const poiCircleLayer: any = {
  id: "poi-circles",
  type: "circle",
  paint: {
    "circleRadius": [
      "interpolate", ["linear"], ["zoom"],
      4, 2,
      10, 5,
      14, 8
    ],
    "circleOpacity": 0.9,
    // cor por tipo (exemplo)
    "circleColor": [
      "match",
      ["get", "type"],
      "buoy", "#2E86AB",
      "beacon", "#F6AE2D",
      "light", "#F26419",
      "dangerous_wreck", "#F26419",
      "unknown", "#f00",
      /* default */ "#7D7C84"
    ],
    "circleStrokeWidth": 1,
    "circleStrokeColor": "#ffffff",
  },
};

export const poiSymbolLayer: any = {
  id: "symbolLocationSymbols",
  type: "symbol",
  icon: {
    iconImage: "icon",
    iconAllowOverlap: true,
  },
  layout: {
    "textField": ["coalesce", ["get", "name"], ""],
    "textSize": 11,
    "textOffset": [0, 1.2],
    "textAnchor": "top",
  },
  paint: {
    "textHaloWidth": 1,
    "textHaloColor": "#ffffff",
  },
};