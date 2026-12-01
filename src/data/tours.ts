import type { TourSlug } from '../config';
import { photoSrc } from './photos';
import { BASE } from '../routes';

/** Issam's own photos from his tours (public/media/issam), 640 and 1280 wide. */
const own = (name: string) => `${BASE}media/issam/${name}-1280.webp`;

/* Language-neutral tour data: route geometry for the map and JSON-LD.
   Names and descriptions live in the locale JSON under tours.items.<slug>.
   Coordinates are real (WGS84). Stop order matches the "stops" array in the JSON. */

export type LngLat = [lng: number, lat: number];

export type TourGeo = {
  slug: TourSlug;
  index: string;
  /** Stops in visiting order, same order as the JSON "stops". */
  stops: LngLat[];
  /** Muscat start point the route is drawn from. */
  start: LngLat;
  /** Color role for this route on the map. */
  hue: 'accent' | 'amber' | 'ink' | 'deep';
  /** Which satellite map the tour is drawn on (default: the north). */
  region?: MapRegion;
};

const MUSCAT: LngLat = [58.4059, 23.588];
const SALALAH: LngLat = [54.0923, 17.0151];

export const tourGeo: Record<TourSlug, TourGeo> = {
  'muscat-city': {
    slug: 'muscat-city',
    index: '01',
    start: MUSCAT,
    stops: [
      [58.3878, 23.5838], // Sultan Qaboos Grand Mosque
      [58.4689, 23.6144], // Royal Opera House
      [58.565, 23.6153], // Mutrah Souq
      [58.5937, 23.6145], // Al Alam Palace
    ],
    hue: 'accent',
  },
  'nizwa-mountains': {
    slug: 'nizwa-mountains',
    index: '02',
    start: MUSCAT,
    stops: [
      [57.5297, 22.9333], // Nizwa Fort
      [57.6731, 22.9244], // Birkat Al Mouz
      [57.6597, 23.0725], // Jebel Akhdar, Saiq plateau
      [57.2975, 22.9644], // Bahla Fort
    ],
    hue: 'deep',
  },
  'wahiba-desert': {
    slug: 'wahiba-desert',
    index: '03',
    start: MUSCAT,
    stops: [
      [59.0889, 22.6136], // Wadi Bani Khalid
      [58.8833, 22.4667], // Al Wasil
      [58.75, 22.2], // Sunset dune, inside the sands
      [58.8, 22.3], // Desert camp
    ],
    hue: 'amber',
  },
  'wadi-shab-coast': {
    slug: 'wadi-shab-coast',
    index: '04',
    start: MUSCAT,
    stops: [
      [59.0698, 23.0363], // Bimmah Sinkhole
      [59.2194, 22.9006], // Fins beach
      [59.2436, 22.8386], // Wadi Shab
      [59.5289, 22.5667], // Sur
    ],
    hue: 'ink',
  },
  'muscat-night': {
    slug: 'muscat-night',
    index: '05',
    start: MUSCAT,
    stops: [
      [58.4689, 23.6144], // Royal Opera House
      [58.565, 23.617], // Mutrah Corniche
      [58.565, 23.6153], // Mutrah Souq
      [58.5937, 23.6145], // Al Alam Palace
    ],
    hue: 'accent',
  },
  'nizwa-night': {
    slug: 'nizwa-night',
    index: '06',
    start: MUSCAT,
    stops: [
      [57.5297, 22.9333], // Nizwa Fort
      [57.531, 22.9318], // Nizwa Souq
      [57.5283, 22.9322], // Harat Al Aqr
    ],
    hue: 'deep',
  },
  'al-hamra': {
    slug: 'al-hamra',
    index: '07',
    start: MUSCAT,
    stops: [
      [57.2836, 23.1214], // Al Hamra old village
      [57.2828, 23.119], // Bait Al Safah
      [57.2925, 23.1386], // Misfat Al Abriyeen
    ],
    hue: 'amber',
  },
  'multi-day': {
    slug: 'multi-day',
    index: '08',
    start: MUSCAT,
    stops: [
      [57.5297, 22.9333], // Nizwa
      [57.2836, 23.1214], // Al Hamra
      [58.8833, 22.4667], // Wahiba Sands, Al Wasil
      [59.2436, 22.8386], // Wadi Shab
      [59.5289, 22.5667], // Sur
    ],
    hue: 'ink',
  },
  salalah: {
    slug: 'salalah',
    index: '09',
    start: SALALAH,
    stops: [
      [54.4527, 17.1048], // Wadi Darbat
      [53.7783, 16.8815], // Mughsail Beach
      [54.1082, 17.0036], // Al Haffa
    ],
    hue: 'accent',
    region: 'dhofar',
  },
};

/** Per tour: a real photo now. Add webm and mp4 from Issam's footage and the video takes over. */
export const tourMedia: Record<TourSlug, { webm?: string; mp4?: string; poster?: string }> = {
  'muscat-city': { poster: photoSrc('muscat-grand-mosque') },
  'nizwa-mountains': { poster: photoSrc('nizwa-fort') },
  'wahiba-desert': { poster: own('desert-camp') },
  'wadi-shab-coast': { poster: photoSrc('wadi-shab') },
  'muscat-night': { poster: photoSrc('muscat-corniche-night') },
  'nizwa-night': { poster: own('nizwa-al-aqr') },
  'al-hamra': { poster: photoSrc('al-hamra') },
  'multi-day': { poster: own('desert-landcruiser') },
  salalah: { poster: photoSrc('salalah-darbat') },
};

/** Map extent (northern Oman) used by both the SVG fallback and the 3D terrain. */
export const mapBounds = { west: 56.6, east: 59.9, south: 21.9, north: 24.2 };

/** The satellite maps. Each image was exported for exactly its bounds, at the
   same pixel aspect, so one projection and one frame size fit both. Dhofar
   (Salalah) is about 1,000 km south of the north map, so it has its own. */
export type MapRegion = 'north' | 'dhofar';
export const mapRegions: Record<MapRegion, { bounds: typeof mapBounds; image: string; city: { name: string; at: LngLat }; homeMinZoom: number }> = {
  north: { bounds: mapBounds, image: 'oman-satellite', city: { name: 'Muscat', at: MUSCAT }, homeMinZoom: 1.5 },
  // Framed so the Salalah stops sit in the open area above the home cards at 1x;
  // the open sea far from the coast is evened out (the 2016 mosaic has a hard edge there).
  dhofar: { bounds: { west: 53.23, east: 54.57, south: 16.3111, north: 17.245 }, image: 'dhofar-satellite', city: { name: 'Salalah', at: SALALAH }, homeMinZoom: 1 },
};
export const regionOf = (slug: TourSlug): MapRegion => tourGeo[slug].region ?? 'north';
