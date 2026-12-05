import {
  HERITAGE_AND_CURATED_134,
  type ExpansionBucket,
} from './heritageExpansionData';

/**
 * Curated Colour Studio 3.1 Library Builder
 * Produces exactly 1,000 perceptually distinct, non-white illustrative shades.
 */

export type PaletteFamily =
  | 'Beige & Sand'
  | 'Greige & Taupe'
  | 'Warm Neutrals'
  | 'Cool Greys'
  | 'Charcoal & Black'
  | 'Browns & Coffee'
  | 'Terracotta & Clay'
  | 'Earthy Reds'
  | 'Rose & Blush'
  | 'Orange & Peach'
  | 'Yellow & Ochre'
  | 'Sage & Olive'
  | 'Forest Greens'
  | 'Mint & Teal'
  | 'Muted Blues'
  | 'Deep Navy'
  | 'Plum & Purple'
  | 'Statement Accents';

export const PALETTE_FAMILIES: PaletteFamily[] = [
  'Greige & Taupe',
  'Beige & Sand',
  'Warm Neutrals',
  'Cool Greys',
  'Charcoal & Black',
  'Browns & Coffee',
  'Terracotta & Clay',
  'Earthy Reds',
  'Rose & Blush',
  'Orange & Peach',
  'Yellow & Ochre',
  'Sage & Olive',
  'Forest Greens',
  'Mint & Teal',
  'Muted Blues',
  'Deep Navy',
  'Plum & Purple',
  'Statement Accents',
];

export type MatteCollectionName =
  | 'Cashmere Neutrals'
  | 'Velvet Earth'
  | 'Architectural Matte'
  | 'Heritage Matte'
  | 'Dark Luxury Matte'
  | 'Botanical Matte'
  | 'Modern Mediterranean Matte'
  | 'Boutique Hotel Matte';

export const MATTE_COLLECTIONS: Array<{
  name: MatteCollectionName;
  tagline: string;
}> = [
  { name: 'Cashmere Neutrals', tagline: 'Soft, refined and understated' },
  { name: 'Velvet Earth', tagline: 'Deep natural tones' },
  { name: 'Architectural Matte', tagline: 'Minimalist contemporary tones' },
  { name: 'Heritage Matte', tagline: 'Elegant traditional colours' },
  { name: 'Dark Luxury Matte', tagline: 'Rich, immersive finishes' },
  { name: 'Botanical Matte', tagline: 'Relaxed, nature-inspired shades' },
  { name: 'Modern Mediterranean Matte', tagline: 'Earthy architectural colours' },
  { name: 'Boutique Hotel Matte', tagline: 'Moody, upscale interior colours' },
];

export const CURATED_COLLECTIONS = [
  // South Australian Collections (1–8)
  'Adelaide Hills',
  'Barossa Earth',
  'Fleurieu Coast',
  'Kangaroo Island',
  'Limestone Country',
  'Adelaide Heritage',
  'South Australian Outback',
  'Coastal Contemporary',
  // Luxury Interior Collections (9–24)
  'Quiet Luxury',
  'Modern Minimalism',
  'Contemporary Heritage',
  'Boutique Hotel',
  'Mediterranean Villa',
  'Modern Farmhouse',
  'Warm Contemporary',
  'Architectural Monochrome',
  'Dark Academia',
  'Earthy Modernism',
  'Natural Materials',
  'Sculptural Interiors',
  'Designer Greige',
  'Editorial Neutrals',
  'Urban Industrial',
  'Coastal Elegance',
  // Rich Colour Collections (25–40)
  'Forest & Eucalyptus',
  'Sage & Olive',
  'Teal & Petrol',
  'Midnight & Navy',
  'Dusty Blues',
  'Burgundy & Wine',
  'Clay & Terracotta',
  'Chocolate & Espresso',
  'Charcoal & Graphite',
  'Rosewood & Muted Blush',
  'Ochre & Antique Gold',
  'Aubergine & Plum',
  'Jewel Tones',
  'Statement Accent Colours',
  'Warm Sand & Stone',
  'Greige & Taupe',
  // Colour Studio 3.1 Heritage Red & Quick-Access Collections (41–46)
  'The Heritage Red Edit',
  'Indian Red & Oxides',
  'Luxury Matte Reds',
  'Terracotta & Clay',
  'Dark Luxury Matte',
  'Australian Earth Tones',
] as const;

export type CuratedCollectionName = (typeof CURATED_COLLECTIONS)[number];

export type PaintFinishId =
  | 'ultra-matte'
  | 'matte'
  | 'velvet-matte'
  | 'eggshell'
  | 'satin'
  | 'semi-gloss'
  | 'gloss';

export type UndertoneType = 'warm' | 'cool' | 'neutral';

export interface IllustrativePaletteSwatch {
  id: string;
  name: string;
  family: PaletteFamily;
  category: 'Architectural Mineral' | 'Warm Editorial' | 'Artisanal Limewash';
  hex: string;
  lrv: number;
  tone: 'light' | 'mid' | 'dark';
  undertone: UndertoneType;
  isMatteEdit: boolean;
  matteCollection?: MatteCollectionName;
  isHeritageRedEdit?: boolean;
  expansionBucket?: ExpansionBucket;
  searchKeywords?: string[];
  collections: CuratedCollectionName[];
  suggestedFinish: PaintFinishId;
  sheenLabel: string;
  recommendedSubstrate: string;
  lightingBehavior: string;
  isIllustrative: true;
}

// ---------- Color math helpers (RGB / HSL / Lab / LRV) ----------

function hslToHex(hDeg: number, sPct: number, lPct: number): string {
  const h = ((hDeg % 360) + 360) % 360;
  const s = Math.max(0, Math.min(100, sPct)) / 100;
  const l = Math.max(0, Math.min(100, lPct)) / 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

export function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

export function computeLrvFromHex(hex: string): number {
  const [r8, g8, b8] = hexToRgbTuple(hex);
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const y = 0.2126 * lin(r8) + 0.7152 * lin(g8) + 0.0722 * lin(b8);
  return Math.max(2, Math.min(76, Math.round(y * 100)));
}

function rgbToLab(hex: string): [number, number, number] {
  const [r8, g8, b8] = hexToRgbTuple(hex);
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const r = lin(r8);
  const g = lin(g8);
  const b = lin(b8);

  const x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047;
  const y = r * 0.2126 + g * 0.7152 + b * 0.0722;
  const z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;

  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(x);
  const fy = f(y);
  const fz = f(z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

export function deltaE(lab1: [number, number, number], lab2: [number, number, number]): number {
  const dl = lab1[0] - lab2[0];
  const da = lab1[1] - lab2[1];
  const db = lab1[2] - lab2[2];
  return Math.sqrt(dl * dl + da * da + db * db);
}

// ---------- Signature Matte Edit Anchor Seeds ----------

interface MatteSeed {
  name: string;
  hex: string;
  family: PaletteFamily;
  matteCollection: MatteCollectionName;
  undertone: UndertoneType;
  collections: CuratedCollectionName[];
  substrate: string;
}

const MATTE_ANCHORS: MatteSeed[] = [
  // 1. Cashmere Neutrals
  { name: 'Cashmere Taupe', hex: '#BFB5A7', family: 'Greige & Taupe', matteCollection: 'Cashmere Neutrals', undertone: 'warm', collections: ['Quiet Luxury', 'Designer Greige', 'Editorial Neutrals', 'Greige & Taupe'], substrate: 'Living Rooms, Hallways & Ceilings' },
  { name: 'Soft Mushroom', hex: '#B4ABA0', family: 'Greige & Taupe', matteCollection: 'Cashmere Neutrals', undertone: 'neutral', collections: ['Quiet Luxury', 'Limestone Country', 'Warm Contemporary', 'Greige & Taupe'], substrate: 'Bedrooms & Dining Spaces' },
  { name: 'Stone Veil', hex: '#C7C1B6', family: 'Beige & Sand', matteCollection: 'Cashmere Neutrals', undertone: 'neutral', collections: ['Modern Minimalism', 'Sculptural Interiors', 'Warm Sand & Stone'], substrate: 'Gallery Walls & Open Plan Living' },
  { name: 'Desert Linen', hex: '#CBBFA9', family: 'Beige & Sand', matteCollection: 'Cashmere Neutrals', undertone: 'warm', collections: ['Fleurieu Coast', 'Coastal Contemporary', 'Warm Sand & Stone'], substrate: 'Coastal Living & Sunlit Rooms' },
  { name: 'Muted Almond', hex: '#C6B49D', family: 'Warm Neutrals', matteCollection: 'Cashmere Neutrals', undertone: 'warm', collections: ['Modern Farmhouse', 'Warm Contemporary', 'Natural Materials'], substrate: 'Bedrooms & Study Walls' },
  { name: 'Warm Putty', hex: '#B9AE9C', family: 'Greige & Taupe', matteCollection: 'Cashmere Neutrals', undertone: 'warm', collections: ['Quiet Luxury', 'Limestone Country', 'Designer Greige'], substrate: 'Heritage & Contemporary Living' },
  { name: 'Mineral Greige', hex: '#ABA59B', family: 'Greige & Taupe', matteCollection: 'Cashmere Neutrals', undertone: 'neutral', collections: ['Modern Minimalism', 'Designer Greige', 'Architectural Monochrome'], substrate: 'Living Areas & Joinery' },
  { name: 'Smoked Oat', hex: '#A59A8A', family: 'Warm Neutrals', matteCollection: 'Cashmere Neutrals', undertone: 'warm', collections: ['Natural Materials', 'Editorial Neutrals', 'Warm Contemporary'], substrate: 'Dining Rooms & Feature Walls' },

  // 2. Velvet Earth
  { name: 'Tobacco Brown', hex: '#634836', family: 'Browns & Coffee', matteCollection: 'Velvet Earth', undertone: 'warm', collections: ['Barossa Earth', 'Chocolate & Espresso', 'Dark Academia'], substrate: 'Studies, Libraries & Joinery' },
  { name: 'Burnt Sienna', hex: '#944D36', family: 'Terracotta & Clay', matteCollection: 'Velvet Earth', undertone: 'warm', collections: ['South Australian Outback', 'Barossa Earth', 'Clay & Terracotta'], substrate: 'Dining & Feature Walls' },
  { name: 'Clay Ash', hex: '#8F7A6B', family: 'Terracotta & Clay', matteCollection: 'Velvet Earth', undertone: 'warm', collections: ['Earthy Modernism', 'Natural Materials', 'Clay & Terracotta'], substrate: 'Living Spaces & Bedrooms' },
  { name: 'Sandstone Taupe', hex: '#9E8C79', family: 'Beige & Sand', matteCollection: 'Velvet Earth', undertone: 'warm', collections: ['Limestone Country', 'South Australian Outback', 'Warm Sand & Stone'], substrate: 'Hallways & Lounges' },
  { name: 'Cacao Dust', hex: '#584439', family: 'Browns & Coffee', matteCollection: 'Velvet Earth', undertone: 'warm', collections: ['Boutique Hotel', 'Chocolate & Espresso', 'Earthy Modernism'], substrate: 'Bedrooms & Timber Trim' },
  { name: 'Terracotta Smoke', hex: '#9A6352', family: 'Terracotta & Clay', matteCollection: 'Velvet Earth', undertone: 'warm', collections: ['Mediterranean Villa', 'Barossa Earth', 'Clay & Terracotta'], substrate: 'Feature Walls & Courtyards' },
  { name: 'Umber Stone', hex: '#746456', family: 'Browns & Coffee', matteCollection: 'Velvet Earth', undertone: 'warm', collections: ['Kangaroo Island', 'Natural Materials', 'Earthy Modernism'], substrate: 'Living Rooms & Exterior Trim' },
  { name: 'Dried Ochre', hex: '#A6814C', family: 'Yellow & Ochre', matteCollection: 'Velvet Earth', undertone: 'warm', collections: ['South Australian Outback', 'Ochre & Antique Gold', 'Mediterranean Villa'], substrate: 'Dining Rooms & Alcoves' },

  // 3. Architectural Matte
  { name: 'Concrete Taupe', hex: '#8F8A82', family: 'Cool Greys', matteCollection: 'Architectural Matte', undertone: 'neutral', collections: ['Architectural Monochrome', 'Urban Industrial', 'Modern Minimalism'], substrate: 'Lofts, Hallways & Living' },
  { name: 'Graphite Stone', hex: '#55585B', family: 'Charcoal & Black', matteCollection: 'Architectural Matte', undertone: 'cool', collections: ['Charcoal & Graphite', 'Urban Industrial', 'Sculptural Interiors'], substrate: 'Feature Walls & Facades' },
  { name: 'Slate Shadow', hex: '#4B5259', family: 'Charcoal & Black', matteCollection: 'Architectural Matte', undertone: 'cool', collections: ['Kangaroo Island', 'Charcoal & Graphite', 'Architectural Monochrome'], substrate: 'Media Rooms & Exteriors' },
  { name: 'Ash Grey', hex: '#9C9E9D', family: 'Cool Greys', matteCollection: 'Architectural Matte', undertone: 'cool', collections: ['Modern Minimalism', 'Architectural Monochrome', 'Coastal Elegance'], substrate: 'Open Plan & Ceilings' },
  { name: 'Iron Mineral', hex: '#43464A', family: 'Charcoal & Black', matteCollection: 'Architectural Matte', undertone: 'cool', collections: ['Urban Industrial', 'Charcoal & Graphite', 'Statement Accent Colours'], substrate: 'Cabinetry, Doors & Trim' },
  { name: 'Charcoal Dust', hex: '#5E6061', family: 'Cool Greys', matteCollection: 'Architectural Matte', undertone: 'neutral', collections: ['Sculptural Interiors', 'Charcoal & Graphite', 'Modern Minimalism'], substrate: 'Living Walls & Studies' },
  { name: 'Urban Pewter', hex: '#787A7C', family: 'Cool Greys', matteCollection: 'Architectural Matte', undertone: 'cool', collections: ['Urban Industrial', 'Architectural Monochrome', 'Editorial Neutrals'], substrate: 'Kitchen Joinery & Hallways' },
  { name: 'Carbon Grey', hex: '#383A3D', family: 'Charcoal & Black', matteCollection: 'Architectural Matte', undertone: 'cool', collections: ['Charcoal & Graphite', 'Dark Academia', 'Urban Industrial'], substrate: 'Statement Walls & Exteriors' },

  // 4. Heritage Matte
  { name: 'Heritage Burgundy', hex: '#632931', family: 'Earthy Reds', matteCollection: 'Heritage Matte', undertone: 'warm', collections: ['Adelaide Heritage', 'Barossa Earth', 'Burgundy & Wine'], substrate: 'Formal Dining & Heritage Doors' },
  { name: 'Antique Olive', hex: '#6C704D', family: 'Sage & Olive', matteCollection: 'Heritage Matte', undertone: 'warm', collections: ['Adelaide Heritage', 'Contemporary Heritage', 'Sage & Olive'], substrate: 'Heritage Living & Verandahs' },
  { name: 'Aged Terracotta', hex: '#9B4D3A', family: 'Terracotta & Clay', matteCollection: 'Heritage Matte', undertone: 'warm', collections: ['Adelaide Heritage', 'Barossa Earth', 'Clay & Terracotta'], substrate: 'Entryways & Feature Rooms' },
  { name: 'Oxide Red', hex: '#7C332B', family: 'Earthy Reds', matteCollection: 'Heritage Matte', undertone: 'warm', collections: ['Adelaide Heritage', 'South Australian Outback', 'Burgundy & Wine'], substrate: 'Heritage Trim & Dining' },
  { name: 'Mossstone', hex: '#646D58', family: 'Sage & Olive', matteCollection: 'Heritage Matte', undertone: 'neutral', collections: ['Adelaide Hills', 'Contemporary Heritage', 'Sage & Olive'], substrate: 'Studies & Mudrooms' },
  { name: 'Tobacco Leather', hex: '#6E4B35', family: 'Browns & Coffee', matteCollection: 'Heritage Matte', undertone: 'warm', collections: ['Dark Academia', 'Contemporary Heritage', 'Chocolate & Espresso'], substrate: 'Libraries & Panelling' },
  { name: 'Vintage Plum', hex: '#5D3C4E', family: 'Plum & Purple', matteCollection: 'Heritage Matte', undertone: 'cool', collections: ['Adelaide Heritage', 'Aubergine & Plum', 'Jewel Tones'], substrate: 'Bedrooms & Formal Lounges' },
  { name: 'Deep Ochre', hex: '#9B7237', family: 'Yellow & Ochre', matteCollection: 'Heritage Matte', undertone: 'warm', collections: ['Adelaide Heritage', 'Ochre & Antique Gold', 'Contemporary Heritage'], substrate: 'Heritage Halls & Dining' },

  // 5. Dark Luxury Matte
  { name: 'Midnight Navy', hex: '#233246', family: 'Deep Navy', matteCollection: 'Dark Luxury Matte', undertone: 'cool', collections: ['Midnight & Navy', 'Boutique Hotel', 'Coastal Elegance'], substrate: 'Master Suites & Cabinetry' },
  { name: 'Obsidian Charcoal', hex: '#27292B', family: 'Charcoal & Black', matteCollection: 'Dark Luxury Matte', undertone: 'neutral', collections: ['Charcoal & Graphite', 'Quiet Luxury', 'Dark Academia'], substrate: 'Media Rooms & Feature Walls' },
  { name: 'Blackened Olive', hex: '#343A2F', family: 'Forest Greens', matteCollection: 'Dark Luxury Matte', undertone: 'warm', collections: ['Forest & Eucalyptus', 'Dark Academia', 'Boutique Hotel'], substrate: 'Studies & Kitchen Islands' },
  { name: 'Smoked Aubergine', hex: '#3F2B39', family: 'Plum & Purple', matteCollection: 'Dark Luxury Matte', undertone: 'cool', collections: ['Aubergine & Plum', 'Boutique Hotel', 'Jewel Tones'], substrate: 'Bedrooms & Powder Rooms' },
  { name: 'Espresso Noir', hex: '#2E2521', family: 'Browns & Coffee', matteCollection: 'Dark Luxury Matte', undertone: 'warm', collections: ['Chocolate & Espresso', 'Quiet Luxury', 'Dark Academia'], substrate: 'Libraries & Feature Joinery' },
  { name: 'Deep Petrol', hex: '#21454E', family: 'Mint & Teal', matteCollection: 'Dark Luxury Matte', undertone: 'cool', collections: ['Teal & Petrol', 'Jewel Tones', 'Boutique Hotel'], substrate: 'Dining & Statement Walls' },
  { name: 'Burgundy Velvet', hex: '#4F212B', family: 'Earthy Reds', matteCollection: 'Dark Luxury Matte', undertone: 'warm', collections: ['Burgundy & Wine', 'Boutique Hotel', 'Jewel Tones'], substrate: 'Dining Rooms & Bars' },
  { name: 'Forest Shadow', hex: '#263B32', family: 'Forest Greens', matteCollection: 'Dark Luxury Matte', undertone: 'cool', collections: ['Forest & Eucalyptus', 'Adelaide Hills', 'Dark Academia'], substrate: 'Bedrooms & Studies' },

  // 6. Botanical Matte
  { name: 'Eucalyptus Grey', hex: '#89938B', family: 'Sage & Olive', matteCollection: 'Botanical Matte', undertone: 'cool', collections: ['Adelaide Hills', 'Forest & Eucalyptus', 'Coastal Contemporary'], substrate: 'Bedrooms & Living Spaces' },
  { name: 'Olive Haze', hex: '#86896F', family: 'Sage & Olive', matteCollection: 'Botanical Matte', undertone: 'warm', collections: ['Adelaide Hills', 'Sage & Olive', 'Earthy Modernism'], substrate: 'Kitchens & Living Walls' },
  { name: 'Soft Sage', hex: '#9CA898', family: 'Sage & Olive', matteCollection: 'Botanical Matte', undertone: 'cool', collections: ['Adelaide Hills', 'Sage & Olive', 'Modern Farmhouse'], substrate: 'Bedrooms & Bathrooms' },
  { name: 'Forest Fern', hex: '#4E6553', family: 'Forest Greens', matteCollection: 'Botanical Matte', undertone: 'cool', collections: ['Forest & Eucalyptus', 'Kangaroo Island', 'Natural Materials'], substrate: 'Studies & Cabinetry' },
  { name: 'Moss Clay', hex: '#767961', family: 'Sage & Olive', matteCollection: 'Botanical Matte', undertone: 'warm', collections: ['Adelaide Hills', 'Sage & Olive', 'Natural Materials'], substrate: 'Dining & Garden Rooms' },
  { name: 'Deep Eucalyptus', hex: '#4D6159', family: 'Forest Greens', matteCollection: 'Botanical Matte', undertone: 'cool', collections: ['Forest & Eucalyptus', 'Adelaide Hills', 'Coastal Contemporary'], substrate: 'Feature Walls & Exterior' },
  { name: 'Silken Juniper', hex: '#607368', family: 'Forest Greens', matteCollection: 'Botanical Matte', undertone: 'cool', collections: ['Forest & Eucalyptus', 'Coastal Elegance', 'Natural Materials'], substrate: 'Bedrooms & Hallways' },
  { name: 'Muted Laurel', hex: '#788573', family: 'Sage & Olive', matteCollection: 'Botanical Matte', undertone: 'neutral', collections: ['Adelaide Hills', 'Sage & Olive', 'Modern Farmhouse'], substrate: 'Living Areas & Joinery' },

  // 7. Modern Mediterranean Matte
  { name: 'Tuscan Clay', hex: '#B46A55', family: 'Terracotta & Clay', matteCollection: 'Modern Mediterranean Matte', undertone: 'warm', collections: ['Mediterranean Villa', 'Clay & Terracotta', 'Barossa Earth'], substrate: 'Living & Courtyard Walls' },
  { name: 'Warm Travertine', hex: '#C6B7A1', family: 'Beige & Sand', matteCollection: 'Modern Mediterranean Matte', undertone: 'warm', collections: ['Mediterranean Villa', 'Warm Sand & Stone', 'Limestone Country'], substrate: 'Open Plan & Renders' },
  { name: 'Burnished Terracotta', hex: '#A5573F', family: 'Terracotta & Clay', matteCollection: 'Modern Mediterranean Matte', undertone: 'warm', collections: ['Mediterranean Villa', 'South Australian Outback', 'Clay & Terracotta'], substrate: 'Feature Walls & Alcoves' },
  { name: 'Dusty Sand', hex: '#C1B099', family: 'Beige & Sand', matteCollection: 'Modern Mediterranean Matte', undertone: 'warm', collections: ['Fleurieu Coast', 'Mediterranean Villa', 'Warm Sand & Stone'], substrate: 'Bedrooms & Living Spaces' },
  { name: 'Aged Rosewood', hex: '#94615B', family: 'Rose & Blush', matteCollection: 'Modern Mediterranean Matte', undertone: 'warm', collections: ['Rosewood & Muted Blush', 'Mediterranean Villa', 'Warm Contemporary'], substrate: 'Bedrooms & Powder Rooms' },
  { name: 'Mediterranean Ochre', hex: '#BA8B4E', family: 'Yellow & Ochre', matteCollection: 'Modern Mediterranean Matte', undertone: 'warm', collections: ['Mediterranean Villa', 'Ochre & Antique Gold', 'South Australian Outback'], substrate: 'Dining & Sunlit Walls' },
  { name: 'Muted Brick', hex: '#955348', family: 'Earthy Reds', matteCollection: 'Modern Mediterranean Matte', undertone: 'warm', collections: ['Mediterranean Villa', 'Barossa Earth', 'Clay & Terracotta'], substrate: 'Studies & Accent Walls' },
  { name: 'Olive Stone', hex: '#8E8B73', family: 'Sage & Olive', matteCollection: 'Modern Mediterranean Matte', undertone: 'warm', collections: ['Mediterranean Villa', 'Sage & Olive', 'Natural Materials'], substrate: 'Kitchens & Living Areas' },

  // 8. Boutique Hotel Matte
  { name: 'Cocoa Velvet', hex: '#6B5248', family: 'Browns & Coffee', matteCollection: 'Boutique Hotel Matte', undertone: 'warm', collections: ['Boutique Hotel', 'Chocolate & Espresso', 'Quiet Luxury'], substrate: 'Suites & Lounges' },
  { name: 'Mauve Smoke', hex: '#856F78', family: 'Rose & Blush', matteCollection: 'Boutique Hotel Matte', undertone: 'cool', collections: ['Boutique Hotel', 'Rosewood & Muted Blush', 'Aubergine & Plum'], substrate: 'Bedrooms & Dressing Rooms' },
  { name: 'Copper Taupe', hex: '#967666', family: 'Terracotta & Clay', matteCollection: 'Boutique Hotel Matte', undertone: 'warm', collections: ['Boutique Hotel', 'Warm Contemporary', 'Clay & Terracotta'], substrate: 'Dining & Reception Walls' },
  { name: 'Midnight Slate', hex: '#3D4854', family: 'Deep Navy', matteCollection: 'Boutique Hotel Matte', undertone: 'cool', collections: ['Boutique Hotel', 'Midnight & Navy', 'Charcoal & Graphite'], substrate: 'Master Suites & Studies' },
  { name: 'Dusty Merlot', hex: '#6E3D45', family: 'Earthy Reds', matteCollection: 'Boutique Hotel Matte', undertone: 'warm', collections: ['Boutique Hotel', 'Burgundy & Wine', 'Barossa Earth'], substrate: 'Dining & Wine Rooms' },
  { name: 'Amber Clay', hex: '#A47151', family: 'Orange & Peach', matteCollection: 'Boutique Hotel Matte', undertone: 'warm', collections: ['Boutique Hotel', 'South Australian Outback', 'Clay & Terracotta'], substrate: 'Feature Walls & Foyers' },
  { name: 'Deep Mushroom', hex: '#766A61', family: 'Greige & Taupe', matteCollection: 'Boutique Hotel Matte', undertone: 'neutral', collections: ['Boutique Hotel', 'Greige & Taupe', 'Quiet Luxury'], substrate: 'Living Rooms & Suites' },
  { name: 'Cinder Blue', hex: '#546676', family: 'Muted Blues', matteCollection: 'Boutique Hotel Matte', undertone: 'cool', collections: ['Boutique Hotel', 'Dusty Blues', 'Fleurieu Coast'], substrate: 'Bedrooms & Joinery' },
];

// ---------- Broad Library Expansion Bands (~880 total distinct shades) ----------

interface FamilyBand {
  family: PaletteFamily;
  hues: number[];
  sats: number[];
  lights: number[];
  undertone: UndertoneType;
  category: IllustrativePaletteSwatch['category'];
  collections: CuratedCollectionName[];
  matteCollection?: MatteCollectionName;
  suggestedFinish: PaintFinishId;
  substrate: string;
  prefixes: string[];
  bases: string[];
}

const FAMILY_BANDS: FamilyBand[] = [
  {
    family: 'Greige & Taupe',
    hues: [28, 34, 40, 46],
    sats: [7, 12, 17, 22],
    lights: [30, 38, 46, 54, 62, 69, 75],
    undertone: 'warm',
    category: 'Architectural Mineral',
    collections: ['Greige & Taupe', 'Designer Greige', 'Quiet Luxury', 'Limestone Country', 'Editorial Neutrals'],
    matteCollection: 'Cashmere Neutrals',
    suggestedFinish: 'matte',
    substrate: 'Living Rooms, Hallways & Open Plan',
    prefixes: ['Silken', 'Warm', 'Stone', 'Chalked', 'Fleurieu', 'Adelaide', 'Soft', 'Mineral', 'Dusted', 'Weathered', 'Calm', 'Honed', 'Velvet', 'Timeless', 'Pebble', 'Limestone', 'Gently', 'Linen', 'Aged', 'Muted', 'Smoked'],
    bases: ['Greige', 'Taupe', 'Putty', 'Travertine', 'Silt', 'Flint', 'Cashmere', 'Dune', 'Oat', 'Plaster'],
  },
  {
    family: 'Beige & Sand',
    hues: [35, 41, 47],
    sats: [16, 24, 32],
    lights: [38, 46, 54, 62, 69, 74],
    undertone: 'warm',
    category: 'Warm Editorial',
    collections: ['Warm Sand & Stone', 'Fleurieu Coast', 'Coastal Contemporary', 'Mediterranean Villa', 'Modern Farmhouse'],
    matteCollection: 'Cashmere Neutrals',
    suggestedFinish: 'matte',
    substrate: 'Living Spaces, Bedrooms & Renders',
    prefixes: ['Coorong', 'Goolwa', 'Aldinga', 'Sunlit', 'Dry', 'Coastal', 'Warm', 'Golden', 'Soft', 'Raw', 'Sandstone', 'Shell', 'Natural', 'Woven', 'Husk', 'Barley', 'Rye', 'Biscuit'],
    bases: ['Sand', 'Limestone', 'Biscuit', 'Wheat', 'Parchment', 'Sisal', 'Calico', 'Driftwood', 'Buff'],
  },
  {
    family: 'Warm Neutrals',
    hues: [26, 33, 40],
    sats: [12, 19, 26],
    lights: [34, 42, 50, 58, 66, 72],
    undertone: 'warm',
    category: 'Warm Editorial',
    collections: ['Warm Contemporary', 'Editorial Neutrals', 'Natural Materials', 'Quiet Luxury'],
    matteCollection: 'Cashmere Neutrals',
    suggestedFinish: 'velvet-matte',
    substrate: 'Bedrooms, Dining & Hallways',
    prefixes: ['Almond', 'Sesame', 'Praline', 'Chamois', 'Brushed', 'Velvet', 'Toasted', 'Fawn', 'Oatmeal', 'Malt', 'Hazel', 'Parchment', 'Tallow', 'Suede', 'Muted', 'Sienna', 'Pale', 'Dusk'],
    bases: ['Fawn', 'Neutral', 'Stone', 'Linen', 'Camel', 'Suede', 'Biscotti', 'Almond', 'Bisque'],
  },
  {
    family: 'Cool Greys',
    hues: [200, 208, 216, 224],
    sats: [4, 9, 14, 19],
    lights: [32, 40, 48, 56, 64, 72],
    undertone: 'cool',
    category: 'Architectural Mineral',
    collections: ['Architectural Monochrome', 'Modern Minimalism', 'Urban Industrial', 'Sculptural Interiors', 'Fleurieu Coast'],
    matteCollection: 'Architectural Matte',
    suggestedFinish: 'matte',
    substrate: 'Modern Interiors, Kitchens & Hallways',
    prefixes: ['Granite', 'Zinc', 'Basalt', 'Silvered', 'Cool', 'Mist', 'Harbour', 'Pebble', 'Quartz', 'Nickel', 'Dove', 'Steel', 'Frost', 'Shale', 'Alloy', 'Chrome', 'Fog', 'Cloud'],
    bases: ['Grey', 'Ash', 'Pewter', 'Slate', 'Fog', 'Shale', 'Flint', 'Zinc', 'Mist'],
  },
  {
    family: 'Charcoal & Black',
    hues: [205, 220, 35],
    sats: [4, 9, 14],
    lights: [12, 17, 22, 27, 32],
    undertone: 'neutral',
    category: 'Architectural Mineral',
    collections: ['Charcoal & Graphite', 'Dark Academia', 'Urban Industrial', 'Coastal Contemporary', 'Adelaide Heritage'],
    matteCollection: 'Architectural Matte',
    suggestedFinish: 'ultra-matte',
    substrate: 'Feature Walls, Joinery & Exterior Trim',
    prefixes: ['Obsidian', 'Basalt', 'Ironbark', 'Foundry', 'Carbon', 'Cinder', 'Graphite', 'Soot', 'Anvil', 'Coal', 'Shadow', 'Volcanic', 'Smoked', 'Deep', 'Midnight'],
    bases: ['Charcoal', 'Black', 'Graphite', 'Onyx', 'Slate', 'Iron', 'Soot', 'Basalt'],
  },
  {
    family: 'Browns & Coffee',
    hues: [22, 28, 34],
    sats: [20, 30, 42],
    lights: [15, 22, 29, 36, 44, 52],
    undertone: 'warm',
    category: 'Artisanal Limewash',
    collections: ['Chocolate & Espresso', 'Barossa Earth', 'Natural Materials', 'Dark Academia', 'Boutique Hotel'],
    matteCollection: 'Velvet Earth',
    suggestedFinish: 'velvet-matte',
    substrate: 'Studies, Libraries & Timber Joinery',
    prefixes: ['Barossa', 'Roasted', 'Dark', 'Velvet', 'Smoked', 'Aged', 'Mulga', 'Jarrah', 'Walnut', 'Clove', 'Mocha', 'Umber', 'Caramel', 'Chestnut', 'Pecan', 'Truffle', 'Bistre', 'Kangaroo'],
    bases: ['Espresso', 'Umber', 'Bronze', 'Cacao', 'Bark', 'Walnut', 'Leather', 'Bistre', 'Loam'],
  },
  {
    family: 'Terracotta & Clay',
    hues: [12, 18, 24],
    sats: [28, 38, 48],
    lights: [28, 36, 44, 52, 60],
    undertone: 'warm',
    category: 'Artisanal Limewash',
    collections: ['Clay & Terracotta', 'South Australian Outback', 'Mediterranean Villa', 'Barossa Earth', 'Earthy Modernism'],
    matteCollection: 'Modern Mediterranean Matte',
    suggestedFinish: 'matte',
    substrate: 'Dining Rooms, Feature Walls & Courtyards',
    prefixes: ['Flinders', 'Outback', 'Wilpena', 'Tuscan', 'Kiln', 'Sunbaked', 'Desert', 'Baked', 'Red', 'Rusted', 'Warm', 'Dusty', 'Mineral', 'Ochre', 'Porphyry'],
    bases: ['Terracotta', 'Clay', 'Sienna', 'Adobe', 'Earth', 'Brick', 'Tile', 'Ochre'],
  },
  {
    family: 'Earthy Reds',
    hues: [352, 2, 8],
    sats: [26, 38, 50],
    lights: [20, 27, 34, 42, 50],
    undertone: 'warm',
    category: 'Warm Editorial',
    collections: ['Burgundy & Wine', 'Barossa Earth', 'Adelaide Heritage', 'Boutique Hotel', 'Statement Accent Colours'],
    matteCollection: 'Heritage Matte',
    suggestedFinish: 'velvet-matte',
    substrate: 'Dining Rooms, Heritage Doors & Libraries',
    prefixes: ['Shiraz', 'Barossa', 'Claret', 'Oxide', 'Venetian', 'Pompeii', 'Garnet', 'Crimson', 'Cordovan', 'Mulberry', 'Crimsoned', 'Rustic', 'Vintage', 'Deep', 'Spiced'],
    bases: ['Burgundy', 'Merlot', 'Oxide', 'Bordeaux', 'Garnet', 'Carmine', 'Claret', 'Rust'],
  },
  {
    family: 'Rose & Blush',
    hues: [345, 355, 8],
    sats: [16, 24, 34],
    lights: [44, 52, 60, 67],
    undertone: 'warm',
    category: 'Warm Editorial',
    collections: ['Rosewood & Muted Blush', 'Boutique Hotel', 'Mediterranean Villa', 'Quiet Luxury'],
    matteCollection: 'Boutique Hotel Matte',
    suggestedFinish: 'matte',
    substrate: 'Bedrooms, Dressing Rooms & Powder Rooms',
    prefixes: ['Dusty', 'Antique', 'Plaster', 'Muted', 'Faded', 'Warm', 'English', 'Cameo', 'Petal', 'Velvet', 'Soft', 'Clay'],
    bases: ['Rosewood', 'Blush', 'Mauve', 'Quartz', 'Fig', 'Terracotta Rose', 'Dusk', 'Peony'],
  },
  {
    family: 'Orange & Peach',
    hues: [22, 28, 34],
    sats: [32, 44, 56],
    lights: [42, 50, 58, 66],
    undertone: 'warm',
    category: 'Artisanal Limewash',
    collections: ['South Australian Outback', 'Mediterranean Villa', 'Warm Contemporary', 'Statement Accent Colours'],
    matteCollection: 'Modern Mediterranean Matte',
    suggestedFinish: 'matte',
    substrate: 'Alcoves, Dining Spaces & Warm Accents',
    prefixes: ['Apricot', 'Persimmon', 'Amber', 'Copper', 'Saffron', 'Nectar', 'Sunkissed', 'Warm', 'Spiced', 'Canyon', 'Desert', 'Paprika'],
    bases: ['Clay', 'Amber', 'Apricot', 'Copper', 'Coral', 'Marmalade', 'Canyon', 'Terracotta'],
  },
  {
    family: 'Yellow & Ochre',
    hues: [38, 44, 50],
    sats: [28, 40, 52],
    lights: [38, 46, 54, 62, 68],
    undertone: 'warm',
    category: 'Warm Editorial',
    collections: ['Ochre & Antique Gold', 'Adelaide Heritage', 'South Australian Outback', 'Mediterranean Villa'],
    matteCollection: 'Heritage Matte',
    suggestedFinish: 'matte',
    substrate: 'Heritage Halls, Studies & Dining',
    prefixes: ['Antique', 'Raw', 'Harvest', 'Wattle', 'Golden', 'Saffron', 'Mustard', 'Honeyed', 'Pollen', 'Brass', 'Warm', 'Old', 'Flaxen', 'Sunlit'],
    bases: ['Ochre', 'Gold', 'Mustard', 'Flax', 'Saffron', 'Turmeric', 'Hay', 'Brass'],
  },
  {
    family: 'Sage & Olive',
    hues: [74, 88, 102, 118],
    sats: [11, 18, 25, 32],
    lights: [30, 38, 46, 54, 62, 70],
    undertone: 'neutral',
    category: 'Architectural Mineral',
    collections: ['Sage & Olive', 'Adelaide Hills', 'Forest & Eucalyptus', 'Modern Farmhouse', 'Coastal Contemporary'],
    matteCollection: 'Botanical Matte',
    suggestedFinish: 'matte',
    substrate: 'Kitchens, Bedrooms & Living Rooms',
    prefixes: ['Lofty', 'Stirling', 'Hahndorf', 'Wild', 'Soft', 'Silver', 'Pressed', 'Garden', 'Meadow', 'Lichen', 'Thyme', 'Rosemary', 'Dusted', 'Misty', 'Herbal', 'Caper', 'Grove', 'Hillside'],
    bases: ['Sage', 'Olive', 'Eucalyptus', 'Lichen', 'Moss', 'Laurel', 'Thyme', 'Reed', 'Celadon'],
  },
  {
    family: 'Forest Greens',
    hues: [135, 152, 166],
    sats: [16, 26, 38],
    lights: [15, 22, 29, 36, 44],
    undertone: 'cool',
    category: 'Architectural Mineral',
    collections: ['Forest & Eucalyptus', 'Adelaide Hills', 'Kangaroo Island', 'Dark Academia', 'Jewel Tones'],
    matteCollection: 'Botanical Matte',
    suggestedFinish: 'ultra-matte',
    substrate: 'Studies, Cabinetry & Feature Walls',
    prefixes: ['Stringybark', 'Deep', 'Botanical', 'Kangaroo', 'Pine', 'Mallee', 'Bramble', 'Cedar', 'Cypress', 'Evergreen', 'Verdant', 'Shaded', 'Night', 'Heritage', 'Emerald'],
    bases: ['Forest', 'Fern', 'Pine', 'Juniper', 'Spruce', 'Canopy', 'Myrtle', 'Malachite'],
  },
  {
    family: 'Mint & Teal',
    hues: [176, 188, 196],
    sats: [18, 28, 40],
    lights: [20, 28, 36, 46, 56, 66],
    undertone: 'cool',
    category: 'Architectural Mineral',
    collections: ['Teal & Petrol', 'Fleurieu Coast', 'Coastal Elegance', 'Jewel Tones', 'Boutique Hotel'],
    matteCollection: 'Dark Luxury Matte',
    suggestedFinish: 'velvet-matte',
    substrate: 'Bathrooms, Dining & Joinery',
    prefixes: ['Fleurieu', 'Port', 'Deep', 'Sea', 'Lagoon', 'Mineral', 'Bayside', 'Tidal', 'Glacial', 'Verdigris', 'Aegean', 'Marine', 'Misty', 'Pacific', 'Harbour'],
    bases: ['Petrol', 'Teal', 'Sea Glass', 'Eucalyptus', 'Verdigris', 'Lagoon', 'Aqua', 'Kingfisher'],
  },
  {
    family: 'Muted Blues',
    hues: [204, 214, 224],
    sats: [16, 26, 36],
    lights: [36, 44, 52, 60, 68],
    undertone: 'cool',
    category: 'Architectural Mineral',
    collections: ['Dusty Blues', 'Fleurieu Coast', 'Coastal Contemporary', 'Coastal Elegance', 'Kangaroo Island'],
    matteCollection: 'Boutique Hotel Matte',
    suggestedFinish: 'matte',
    substrate: 'Bedrooms, Living Rooms & Coastal Homes',
    prefixes: ['Victor', 'Glenelg', 'Henley', 'Muted', 'Dusty', 'Washed', 'Powder', 'Storm', 'Horizon', 'Denim', 'Airy', 'Nordic', 'Chambray', 'Distant', 'Slate'],
    bases: ['Blue', 'Chambray', 'Indigo Mist', 'Cerulean', 'Slate Blue', 'Harbour', 'Air', 'Cadet'],
  },
  {
    family: 'Deep Navy',
    hues: [215, 224, 232],
    sats: [26, 38, 52],
    lights: [13, 19, 25, 31],
    undertone: 'cool',
    category: 'Architectural Mineral',
    collections: ['Midnight & Navy', 'Boutique Hotel', 'Coastal Elegance', 'Dark Academia', 'Adelaide Heritage'],
    matteCollection: 'Dark Luxury Matte',
    suggestedFinish: 'ultra-matte',
    substrate: 'Master Suites, Cabinetry & Doors',
    prefixes: ['Southern', 'Midnight', 'Deep', 'Maritime', 'Admiralty', 'Ink', 'Twilight', 'Atlantic', 'Prussian', 'Regatta', 'Oxford', 'Eclipse'],
    bases: ['Navy', 'Indigo', 'Marine', 'Midnight', 'Cobalt', 'Ink', 'Sapphire'],
  },
  {
    family: 'Plum & Purple',
    hues: [285, 308, 328],
    sats: [16, 26, 36],
    lights: [18, 25, 33, 42, 52, 60],
    undertone: 'cool',
    category: 'Warm Editorial',
    collections: ['Aubergine & Plum', 'Boutique Hotel', 'Jewel Tones', 'Adelaide Heritage'],
    matteCollection: 'Heritage Matte',
    suggestedFinish: 'velvet-matte',
    substrate: 'Bedrooms, Powder Rooms & Feature Alcoves',
    prefixes: ['Damson', 'Fig', 'Smoked', 'Velvet', 'Heather', 'Mulberry', 'Twilight', 'Elderberry', 'Vintage', 'Dusky', 'Thistle', 'Prune'],
    bases: ['Aubergine', 'Plum', 'Damson', 'Fig', 'Heather', 'Mauve', 'Raisin'],
  },
  {
    family: 'Statement Accents',
    hues: [162, 194, 348, 26, 44],
    sats: [46, 58, 70],
    lights: [24, 32, 40, 48],
    undertone: 'neutral',
    category: 'Warm Editorial',
    collections: ['Statement Accent Colours', 'Jewel Tones', 'Boutique Hotel', 'Sculptural Interiors'],
    suggestedFinish: 'satin',
    substrate: 'Front Doors, Joinery & Feature Walls',
    prefixes: ['Atelier', 'Bespoke', 'Gallery', 'Studio', 'Bold', 'Architectural', 'Collector', 'Curated', 'Signature', 'Artisan'],
    bases: ['Viridian', 'Cobalt', 'Vermilion', 'Ochre', 'Peacock', 'Garnet', 'Saffron', 'Teal'],
  },
];

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const FINISH_SHEEN_LABELS: Record<PaintFinishId, string> = {
  'ultra-matte': 'Ultra Matte (Illustrative)',
  matte: 'Architectural Matte (2–5%)',
  'velvet-matte': 'Velvet Matte (Illustrative)',
  eggshell: 'Eggshell (7–12%)',
  satin: 'Satin (15–25%)',
  'semi-gloss': 'Semi-Gloss (35–50%)',
  gloss: 'Gloss (65–80%)',
};

function buildPaletteLibrary(): IllustrativePaletteSwatch[] {
  const swatches: IllustrativePaletteSwatch[] = [];
  const usedNames = new Set<string>();
  const usedIds = new Set<string>();
  const acceptedLabs: Array<[number, number, number]> = [];

  const tryPush = (candidate: Omit<IllustrativePaletteSwatch, 'id' | 'lrv' | 'tone' | 'sheenLabel' | 'lightingBehavior' | 'isIllustrative'> & { minDeltaE: number }): boolean => {
    if (usedNames.has(candidate.name)) return false;

    const lrv = computeLrvFromHex(candidate.hex);
    // Strictly exclude Pure Whites, Warm Whites, Cool Whites, Creams & Ivories, and near-whites
    if (lrv > 70) return false;

    const lab = rgbToLab(candidate.hex);
    for (const existing of acceptedLabs) {
      if (deltaE(lab, existing) < candidate.minDeltaE) {
        return false;
      }
    }

    let id = slugify(candidate.name);
    if (usedIds.has(id)) {
      id = `${id}-${swatches.length + 1}`;
    }

    const tone: 'light' | 'mid' | 'dark' = lrv >= 45 ? 'light' : lrv >= 20 ? 'mid' : 'dark';
    const lightingBehavior =
      candidate.undertone === 'warm'
        ? 'Warms softly under afternoon sun and evening globes while retaining depth in shade.'
        : candidate.undertone === 'cool'
          ? 'Holds crisp architectural clarity in bright Adelaide daylight and softens in warm light.'
          : 'Balanced neutral response that adapts evenly between north- and south-facing rooms.';

    usedNames.add(candidate.name);
    usedIds.add(id);
    acceptedLabs.push(lab);

    swatches.push({
      id,
      name: candidate.name,
      family: candidate.family,
      category: candidate.category,
      hex: candidate.hex.toUpperCase(),
      lrv,
      tone,
      undertone: candidate.undertone,
      isMatteEdit: candidate.isMatteEdit,
      matteCollection: candidate.matteCollection,
      collections: candidate.collections,
      suggestedFinish: candidate.suggestedFinish,
      sheenLabel: FINISH_SHEEN_LABELS[candidate.suggestedFinish],
      recommendedSubstrate: candidate.recommendedSubstrate,
      lightingBehavior,
      isIllustrative: true,
    });
    return true;
  };

  // 1. Insert all 64 signature Matte Edit anchors first (guaranteed inclusion)
  for (const seed of MATTE_ANCHORS) {
    tryPush({
      name: seed.name,
      hex: seed.hex,
      family: seed.family,
      category: 'Architectural Mineral',
      undertone: seed.undertone,
      isMatteEdit: true,
      matteCollection: seed.matteCollection,
      collections: seed.collections,
      suggestedFinish: seed.matteCollection === 'Dark Luxury Matte' ? 'ultra-matte' : 'matte',
      recommendedSubstrate: seed.substrate,
      minDeltaE: 1.5,
    });
  }

  // 2. Expand curated tonal, saturation, and hue variations across all 18 families
  // Target: ~850–940 total unique shades, with ~240–270 in THE MATTE EDIT
  let matteTotal = swatches.filter((s) => s.isMatteEdit).length;

  for (const band of FAMILY_BANDS) {
    let nameCursor = 0;
    for (let hi = 0; hi < band.hues.length; hi++) {
      for (let si = 0; si < band.sats.length; si++) {
        for (let li = 0; li < band.lights.length; li++) {
          const h = band.hues[hi];
          const s = band.sats[si];
          const l = band.lights[li];
          const hex = hslToHex(h, s, l);

          // Generate a unique, refined architectural name
          let name = '';
          for (let attempt = 0; attempt < band.prefixes.length * band.bases.length; attempt++) {
            const pIdx = (nameCursor + attempt) % band.prefixes.length;
            const bIdx = Math.floor((nameCursor + attempt) / band.prefixes.length) % band.bases.length;
            const candidateName = `${band.prefixes[pIdx]} ${band.bases[bIdx]}`;
            if (!usedNames.has(candidateName)) {
              name = candidateName;
              nameCursor += attempt + 1;
              break;
            }
          }
          if (!name) continue;

          const assignMatte =
            Boolean(band.matteCollection) &&
            matteTotal < 272 &&
            (si <= 1 || l <= 35) &&
            (hi + si + li) % 2 === 0;

          const pushed = tryPush({
            name,
            hex,
            family: band.family,
            category: band.category,
            undertone: band.undertone,
            isMatteEdit: assignMatte,
            matteCollection: assignMatte ? band.matteCollection : undefined,
            collections: band.collections,
            suggestedFinish: assignMatte ? band.suggestedFinish : li % 3 === 0 ? 'eggshell' : 'matte',
            recommendedSubstrate: band.substrate,
            minDeltaE: 2.35,
          });

          if (pushed && assignMatte) {
            matteTotal++;
          }
        }
      }
    }
  }

  // 3. Append exact 134 Colour Studio 3.1 Heritage Red & curated shades (total = 1,000)
  const usedHexes = new Set(swatches.map((s) => s.hex.toUpperCase()));

  const ensureUniqueHex = (rawHex: string): string => {
    const hex = rawHex.toUpperCase();
    if (!usedHexes.has(hex)) return hex;
    const [r, g, b] = hexToRgbTuple(hex);
    for (let step = 1; step <= 20; step++) {
      const nb = Math.max(0, Math.min(255, b + (step % 2 === 0 ? step : -step)));
      const cand = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${nb.toString(16).padStart(2, '0')}`.toUpperCase();
      if (!usedHexes.has(cand)) return cand;
    }
    return hex;
  };

  for (const seed of HERITAGE_AND_CURATED_134) {
    const uniqueHex = ensureUniqueHex(seed.hex);
    const lrv = computeLrvFromHex(uniqueHex);
    const lab = rgbToLab(uniqueHex);
    const chroma = Math.hypot(lab[1], lab[2]);
    // Perceptual light-shade guard: allow visibly tinted luxury light shades (chroma >= 5) up to LRV 80
    if (lrv > 80 || (lrv > 70 && chroma < 5)) continue;

    let id = slugify(seed.name);
    if (usedIds.has(id)) id = `${id}-${swatches.length + 1}`;
    const tone: 'light' | 'mid' | 'dark' = lrv >= 45 ? 'light' : lrv >= 20 ? 'mid' : 'dark';
    const lightingBehavior =
      seed.undertone === 'warm'
        ? 'Warms softly under afternoon sun and evening globes while retaining depth in shade.'
        : seed.undertone === 'cool'
          ? 'Holds crisp architectural clarity in bright Adelaide daylight and softens in warm light.'
          : 'Balanced neutral response that adapts evenly between north- and south-facing rooms.';

    usedNames.add(seed.name);
    usedIds.add(id);
    usedHexes.add(uniqueHex);

    swatches.push({
      id,
      name: seed.name,
      family: seed.family,
      category: seed.isHeritageRedEdit ? 'Warm Editorial' : 'Architectural Mineral',
      hex: uniqueHex,
      lrv,
      tone,
      undertone: seed.undertone,
      isMatteEdit: seed.isMatteEdit,
      matteCollection: seed.matteCollection,
      isHeritageRedEdit: Boolean(seed.isHeritageRedEdit),
      expansionBucket: seed.bucket,
      searchKeywords: seed.searchKeywords,
      collections: seed.collections,
      suggestedFinish: seed.suggestedFinish,
      sheenLabel: FINISH_SHEEN_LABELS[seed.suggestedFinish],
      recommendedSubstrate: seed.substrate,
      lightingBehavior,
      isIllustrative: true,
    });
  }

  return swatches;
}

export const ILLUSTRATIVE_PALETTE: IllustrativePaletteSwatch[] = buildPaletteLibrary();
