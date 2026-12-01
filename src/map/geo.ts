/* Projection for the satellite maps. Each image was exported for exactly its
   region's bounds, so routes and pins land on the right pixels. */
import { mapRegions, type LngLat, type MapRegion } from '../data/tours';

export const W = 1000;
export const H = 739;

export function project([lng, lat]: LngLat, region: MapRegion = 'north'): [number, number] {
  const b = mapRegions[region].bounds;
  const x = ((lng - b.west) / (b.east - b.west)) * W;
  const y = ((b.north - lat) / (b.north - b.south)) * H;
  return [x, y];
}
