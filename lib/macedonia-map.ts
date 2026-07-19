// AUTO-GENERATED from Natural Earth 50m data. Do not edit by hand.
// Equirectangular projection (cos-latitude corrected) shared by the outline
// path and city-pin placement so pins align with the border.

export const MAP_WIDTH = 1000;
export const MAP_HEIGHT = 799;

// Projection constants
const MIN_LON = 20.448633;
const MAX_LAT = 42.358154;
const K = 0.7477514134014701;
const SCALE = 497.901818629526;
const PAD = 24;

/** Project WGS84 lon/lat to SVG coordinates within the MAP_WIDTH x MAP_HEIGHT viewBox. */
export const projectPoint = (
  longitude: number,
  latitude: number,
): { x: number; y: number } => ({
  x: PAD + (longitude - MIN_LON) * K * SCALE,
  y: PAD + (MAX_LAT - latitude) * SCALE,
});

export const MACEDONIA_OUTLINE_PATH = // outline of Macedonia
  "M438.7 79.1 L459.5 81.8 L504.5 69 L532.6 51.4 L546.9 48.8 L565.9 42 L593.2 43 L621 50.6 L656.2 40.5 L690.8 24 L704.7 28.1 L719.7 42.1 L729.7 46 L787.1 120.1 L818.5 150.1 L855.6 172.9 L898 189.5 L913.1 205.5 L940.1 284.4 L953 314.3 L970.9 323.2 L975.2 331.9 L976 343.3 L955.8 398.7 L947.7 522.9 L942.6 532.8 L921.5 532.3 L893.4 534.9 L882.7 544.5 L871.4 611.3 L826.3 630.4 L785.3 641.2 L750.8 638.8 L690.1 623 L670.3 621.2 L653.3 630.3 L599.1 635 L575.3 646.7 L519.5 724.9 L462.9 751.8 L443.6 765.5 L400.4 748.2 L379.7 746.4 L349.8 766.4 L284.2 768.4 L266.5 771.8 L216 775 L213.9 764.2 L204.5 748.5 L181 741.1 L132.8 747.4 L121 735.9 L101.2 669.5 L85.7 658.9 L68.4 636.6 L39 564.5 L38.3 532.9 L40.3 505.3 L24 440.7 L34 424.3 L49.2 414.1 L49.3 388 L45.1 348.5 L62.9 270.9 L67.8 265.2 L72.4 268.9 L115.7 275.1 L126.9 265.3 L134 250 L136.3 193.2 L146.7 167 L251.5 117 L282.3 115.2 L306 138.1 L324.7 152.8 L336 152.3 L340.1 137.6 L352.8 109.1 L374.3 92.9 L438.1 79 L438.7 79.1 Z";
