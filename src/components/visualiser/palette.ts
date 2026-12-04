export type PaletteFamily =
  | 'Warm Whites'
  | 'Cool Whites'
  | 'Creams & Ivories'
  | 'Beige & Sand'
  | 'Greige & Taupe'
  | 'Warm Neutrals'
  | 'Cool Greys'
  | 'Charcoal & Black'
  | 'Browns & Coffee'
  | 'Terracotta & Clay'
  | 'Earthy Reds'
  | 'Rose & Blush'
  | 'Pinks'
  | 'Orange & Peach'
  | 'Yellow & Ochre'
  | 'Sage & Olive'
  | 'Forest Greens'
  | 'Mint & Teal'
  | 'Sky & Pastel Blues'
  | 'Muted Blues'
  | 'Deep Navy'
  | 'Lavender & Lilac'
  | 'Plum & Purple'
  | 'Bold Accent Colours';

export const PALETTE_FAMILIES: PaletteFamily[] = [
  'Warm Whites',
  'Cool Whites',
  'Creams & Ivories',
  'Beige & Sand',
  'Greige & Taupe',
  'Warm Neutrals',
  'Cool Greys',
  'Charcoal & Black',
  'Browns & Coffee',
  'Terracotta & Clay',
  'Earthy Reds',
  'Rose & Blush',
  'Pinks',
  'Orange & Peach',
  'Yellow & Ochre',
  'Sage & Olive',
  'Forest Greens',
  'Mint & Teal',
  'Sky & Pastel Blues',
  'Muted Blues',
  'Deep Navy',
  'Lavender & Lilac',
  'Plum & Purple',
  'Bold Accent Colours',
];

export type PaintFinishId = 'matte' | 'eggshell' | 'satin' | 'semi-gloss' | 'gloss';

export interface PaintFinishSpec {
  id: PaintFinishId;
  label: string;
  sheenRange: string;
  specBoost: number;
  summary: string;
}

export const PAINT_FINISHES: PaintFinishSpec[] = [
  {
    id: 'matte',
    label: 'Matte',
    sheenRange: '2–5% sheen',
    specBoost: 0.0,
    summary:
      'Non-reflective architectural finish that conceals minor plaster imperfections under raking light.',
  },
  {
    id: 'eggshell',
    label: 'Eggshell',
    sheenRange: '7–12% sheen',
    specBoost: 0.035,
    summary:
      'Soft velvet lustre balancing cleanability with understated depth in living areas.',
  },
  {
    id: 'satin',
    label: 'Satin',
    sheenRange: '15–25% sheen',
    specBoost: 0.075,
    summary:
      'Gentle pearl sheen suited to high-traffic hallways, kitchens, and family rooms.',
  },
  {
    id: 'semi-gloss',
    label: 'Semi-Gloss',
    sheenRange: '35–50% sheen',
    specBoost: 0.125,
    summary:
      'Crisp, wipeable enamel finish ideal for doors, architraves, skirtings, and wet zones.',
  },
  {
    id: 'gloss',
    label: 'Gloss',
    sheenRange: '65–80% sheen',
    specBoost: 0.18,
    summary:
      'High-clarity reflective lacquer for bespoke joinery, feature doors, and heritage trim.',
  },
];

export interface IllustrativePaletteSwatch {
  id: string;
  name: string;
  family: PaletteFamily;
  category: 'Architectural Mineral' | 'Warm Editorial' | 'Artisanal Limewash';
  hex: string;
  lrv: number;
  tone: 'light' | 'mid' | 'dark';
  sheenLabel: string;
  recommendedSubstrate: string;
  lightingBehavior: string;
  isIllustrative: true;
}

export function computeLrvFromHex(hex: string): number {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const linearize = (c: number) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  const luminance =
    0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
  return Math.max(0, Math.min(100, Math.round(luminance * 100)));
}

type SwatchSeed = [
  id: string,
  name: string,
  family: PaletteFamily,
  hex: string,
  category?: IllustrativePaletteSwatch['category'],
];

const FAMILY_GUIDANCE: Record<PaletteFamily, { substrate: string; lighting: string }> = {
  'Warm Whites': {
    substrate: 'Level 5 plastered walls, ceilings, and heritage cornices',
    lighting: 'Softens harsh Australian afternoon glare while preserving warm timber undertones.',
  },
  'Cool Whites': {
    substrate: 'Contemporary gallery walls, crisp shadowlines, and north-facing rooms',
    lighting: 'Maintains a clean, gallery-grade architectural edge in bright natural light.',
  },
  'Creams & Ivories': {
    substrate: 'Double-height living pavilions, heritage villas, and plasterwork',
    lighting: 'Diffuses low-angle morning and evening light without yellowing excessively.',
  },
  'Beige & Sand': {
    substrate: 'Bedrooms, limestone-adjoining interiors, and coastal residences',
    lighting: 'Harmonises with natural travertine, oak flooring, and linen drapery.',
  },
  'Greige & Taupe': {
    substrate: 'Open-plan living areas, hallways, and architectural joinery',
    lighting: 'Bridges warm stone and cool steel window frames across changing daylight.',
  },
  'Warm Neutrals': {
    substrate: 'Studies, dining rooms, and textured limewash feature walls',
    lighting: 'Deepens in evening 2700K artificial light without losing surface clarity.',
  },
  'Cool Greys': {
    substrate: 'Modernist interiors, concrete-paired walls, and commercial suites',
    lighting: 'Offers composed tonal restraint in sunlit spaces.',
  },
  'Charcoal & Black': {
    substrate: 'Media rooms, library joinery, and architectural accent facades',
    lighting: 'Anchors bright rooms with dramatic contrast; evaluate with physical sample boards.',
  },
  'Browns & Coffee': {
    substrate: 'Timber-trimmed studies, dining alcoves, and exterior eaves',
    lighting: 'Brings grounded organic warmth under warm incandescent and afternoon sun.',
  },
  'Terracotta & Clay': {
    substrate: 'Dining alcoves, courtyard walls, and masonry feature zones',
    lighting: 'Brings Mediterranean warmth to south-facing and shaded interiors.',
  },
  'Earthy Reds': {
    substrate: 'Period dining rooms, entry foyers, and bespoke cabinetry',
    lighting: 'Produces rich, heritage depth under both natural and warm artificial light.',
  },
  'Rose & Blush': {
    substrate: 'Bedrooms, dressing rooms, and soft plaster feature walls',
    lighting: 'Reads warm and mineral in morning sun without appearing overly pastel.',
  },
  Pinks: {
    substrate: 'Powder rooms, creative studios, and boutique commercial interiors',
    lighting: 'Softens cool daylight and pairs naturally with brushed brass or travertine.',
  },
  'Orange & Peach': {
    substrate: 'Sunlit courtyards, hospitality walls, and Mediterranean plasterwork',
    lighting: 'Glows warmly at golden hour; test on-site in strong west-facing rooms.',
  },
  'Yellow & Ochre': {
    substrate: 'Heritage verandas, sunny kitchens, and limewash feature surfaces',
    lighting: 'Amplifies natural daylight in shaded rooms with earthy mineral warmth.',
  },
  'Sage & Olive': {
    substrate: 'Garden-facing rooms, studies, and timber-framed bedrooms',
    lighting: 'Connects interior plaster planes softly to Adelaide Hills foliage.',
  },
  'Forest Greens': {
    substrate: 'Libraries, bespoke kitchen islands, and formal sitting rooms',
    lighting: 'Reads moody and architectural in low light while revealing green nuance in daylight.',
  },
  'Mint & Teal': {
    substrate: 'Bathrooms, coastal laundries, and tiled wet-area walls',
    lighting: 'Brings crisp botanical freshness under cool daylight and vanity lighting.',
  },
  'Sky & Pastel Blues': {
    substrate: 'Bedrooms, ceilings, and coastal veranda linings',
    lighting: 'Opens compact rooms with airy reflected sky tone.',
  },
  'Muted Blues': {
    substrate: 'Coastal bedrooms, bathrooms, and sunlit sitting rooms',
    lighting: 'Balances bright coastal reflection with calm mineral coolness.',
  },
  'Deep Navy': {
    substrate: 'Bespoke cabinetry, formal studies, and architectural door accents',
    lighting: 'Retains crisp depth in daylight and transitions toward midnight ink at night.',
  },
  'Lavender & Lilac': {
    substrate: 'Quiet bedrooms, heritage plaster alcoves, and powder rooms',
    lighting: 'Shifts subtly between cool grey-violet in shade and soft mauve in daylight.',
  },
  'Plum & Purple': {
    substrate: 'Dining rooms, boutique lounges, and bespoke joinery accents',
    lighting: 'Delivers rich theatrical depth under evening warm lighting.',
  },
  'Bold Accent Colours': {
    substrate: 'Front doors, feature joinery, commercial branding walls, and trim',
    lighting: 'High-chroma accents benefit from tinted undercoats and 2–3 finish coats.',
  },
};

const RAW_SWATCHES: SwatchSeed[] = [
  // Preserved Core Swatches (compatible with existing saved links)
  ['warm-ivory-mineral', 'Warm Ivory Mineral', 'Creams & Ivories', '#F4F1EA', 'Architectural Mineral'],
  ['raw-limestone-chalk', 'Raw Limestone Chalk', 'Creams & Ivories', '#EBE7DF', 'Artisanal Limewash'],
  ['soft-linen-mist', 'Soft Linen Mist', 'Beige & Sand', '#DFD9CE', 'Architectural Mineral'],
  ['warm-travertine', 'Warm Travertine', 'Beige & Sand', '#CFC4B4', 'Warm Editorial'],
  ['muted-bronze-ochre', 'Muted Bronze Ochre', 'Warm Neutrals', '#A78B65', 'Warm Editorial'],
  ['eucalyptus-shadow', 'Eucalyptus Shadow', 'Sage & Olive', '#5D665B', 'Artisanal Limewash'],
  ['adelaide-hills-slate', 'Adelaide Hills Slate', 'Cool Greys', '#7A7D79', 'Warm Editorial'],
  ['deep-architectural-charcoal', 'Deep Architectural Charcoal', 'Charcoal & Black', '#20211F', 'Architectural Mineral'],

  // 1. Warm Whites (10)
  ['alabaster-plaster', 'Alabaster Plaster', 'Warm Whites', '#F8F6F1'],
  ['parchment-white', 'Parchment White', 'Warm Whites', '#F5F2EA'],
  ['cotton-chalk', 'Cotton Chalk', 'Warm Whites', '#F3EFE6'],
  ['saltbush-white', 'Saltbush White', 'Warm Whites', '#EFECE3'],
  ['calcium-wash', 'Calcium Wash', 'Warm Whites', '#F7F4ED'],
  ['silk-gypsum', 'Silk Gypsum', 'Warm Whites', '#FAF8F4'],
  ['adelaide-limestone-white', 'Adelaide Limestone White', 'Warm Whites', '#F6F3EB'],
  ['chalk-linen', 'Chalk Linen', 'Warm Whites', '#F2EEE4'],
  ['soft-shell-white', 'Soft Shell White', 'Warm Whites', '#F9F5EE'],
  ['heritage-whitewash', 'Heritage Whitewash', 'Warm Whites', '#EDE9DF'],

  // 2. Cool Whites (10)
  ['gallery-white', 'Gallery White', 'Cool Whites', '#F4F5F6'],
  ['ice-gypsum', 'Ice Gypsum', 'Cool Whites', '#EFF2F3'],
  ['mineral-snow', 'Mineral Snow', 'Cool Whites', '#E9ECEE'],
  ['architect-white', 'Architect White', 'Cool Whites', '#F1F2F0'],
  ['nordic-lime', 'Nordic Lime', 'Cool Whites', '#E6E9EA'],
  ['arctic-plaster', 'Arctic Plaster', 'Cool Whites', '#F7F9FA'],
  ['crisp-chalk', 'Crisp Chalk', 'Cool Whites', '#F0F3F5'],
  ['quartz-white', 'Quartz White', 'Cool Whites', '#ECEFF1'],
  ['mist-white', 'Mist White', 'Cool Whites', '#E4E8EB'],
  ['pure-atelier-white', 'Pure Atelier White', 'Cool Whites', '#FAFBFC'],

  // 3. Creams & Ivories (10)
  ['antique-putty', 'Antique Putty', 'Creams & Ivories', '#EAE3D5'],
  ['villas-cream', 'Villa Cream', 'Creams & Ivories', '#E8DFCE'],
  ['oatmeal-veil', 'Oatmeal Veil', 'Creams & Ivories', '#E3DAC9'],
  ['clotted-ivory', 'Clotted Ivory', 'Creams & Ivories', '#F3ECDC'],
  ['barossa-cream', 'Barossa Cream', 'Creams & Ivories', '#EFE6D2'],
  ['vellum-ivory', 'Vellum Ivory', 'Creams & Ivories', '#ECE1CA'],
  ['beeswax-cream', 'Beeswax Cream', 'Creams & Ivories', '#E6D9BE'],
  ['flax-ivory', 'Flax Ivory', 'Creams & Ivories', '#EFE9DB'],
  ['manor-parchment', 'Manor Parchment', 'Creams & Ivories', '#E4D8C2'],
  ['butter-plaster', 'Butter Plaster', 'Creams & Ivories', '#F0E4C8'],

  // 4. Beige & Sand (10)
  ['somerton-sand', 'Somerton Sand', 'Beige & Sand', '#D7CCB9'],
  ['glenelg-dune', 'Glenelg Dune', 'Beige & Sand', '#CCC0AC'],
  ['wheat-stucco', 'Wheat Stucco', 'Beige & Sand', '#C5B7A1'],
  ['toasted-calcite', 'Toasted Calcite', 'Beige & Sand', '#BAA991'],
  ['henley-beach-sand', 'Henley Beach Sand', 'Beige & Sand', '#DDD2BF'],
  ['almond-render', 'Almond Render', 'Beige & Sand', '#D2C4AE'],
  ['natural-raffia', 'Natural Raffia', 'Beige & Sand', '#CBBBA2'],
  ['biscuit-limestone', 'Biscuit Limestone', 'Beige & Sand', '#C0B097'],
  ['warm-sesame', 'Warm Sesame', 'Beige & Sand', '#B3A187'],
  ['desert-flax', 'Desert Flax', 'Beige & Sand', '#E2D8C7'],

  // 5. Greige & Taupe (10)
  ['stone-greige', 'Stone Greige', 'Greige & Taupe', '#CCC6BC'],
  ['warm-pewter', 'Warm Pewter', 'Greige & Taupe', '#B8B1A7'],
  ['norwood-taupe', 'Norwood Taupe', 'Greige & Taupe', '#A49B90'],
  ['timber-taupe', 'Timber Taupe', 'Greige & Taupe', '#8F8579'],
  ['umber-greige', 'Umber Greige', 'Greige & Taupe', '#786F65'],
  ['pebble-greige', 'Pebble Greige', 'Greige & Taupe', '#D8D2C9'],
  ['linen-taupe', 'Linen Taupe', 'Greige & Taupe', '#C3BCB1'],
  ['river-stone-taupe', 'River Stone Taupe', 'Greige & Taupe', '#AEA69B'],
  ['ash-taupe', 'Ash Taupe', 'Greige & Taupe', '#999085'],
  ['mushroom-plaster', 'Mushroom Plaster', 'Greige & Taupe', '#847B70'],

  // 6. Warm Neutrals (10)
  ['raw-sienna-wash', 'Raw Sienna Wash', 'Warm Neutrals', '#B99F7D'],
  ['aged-brass', 'Aged Brass', 'Warm Neutrals', '#967C58'],
  ['smoked-walnut', 'Smoked Walnut', 'Warm Neutrals', '#6E5A45'],
  ['earth-mortar', 'Earth Mortar', 'Warm Neutrals', '#867663'],
  ['fawn-plaster', 'Fawn Plaster', 'Warm Neutrals', '#C7B49B'],
  ['camel-suede', 'Camel Suede', 'Warm Neutrals', '#B59D7E'],
  ['khaki-stone', 'Khaki Stone', 'Warm Neutrals', '#A08B70'],
  ['driftwood-neutral', 'Driftwood Neutral', 'Warm Neutrals', '#92816E'],
  ['warm-burlap', 'Warm Burlap', 'Warm Neutrals', '#7A6855'],
  ['toast-cashew', 'Toast Cashew', 'Warm Neutrals', '#CEBEA8'],

  // 7. Cool Greys (10)
  ['silver-quartz', 'Silver Quartz', 'Cool Greys', '#D5D8D9'],
  ['mist-concrete', 'Mist Concrete', 'Cool Greys', '#BEC3C5'],
  ['ash-shale', 'Ash Shale', 'Cool Greys', '#9EA4A7'],
  ['harbour-fog', 'Harbour Fog', 'Cool Greys', '#878E92'],
  ['storm-basalt', 'Storm Basalt', 'Cool Greys', '#62686C'],
  ['pale-zinc', 'Pale Zinc', 'Cool Greys', '#E0E3E5'],
  ['aluminium-frost', 'Aluminium Frost', 'Cool Greys', '#CACFD2'],
  ['slate-smoke', 'Slate Smoke', 'Cool Greys', '#AEB4B8'],
  ['granite-dust', 'Granite Dust', 'Cool Greys', '#92989C'],
  ['steel-cloud', 'Steel Cloud', 'Cool Greys', '#70777C'],

  // 8. Charcoal & Black (10)
  ['graphite-render', 'Graphite Render', 'Charcoal & Black', '#4D504E'],
  ['ironbark-charcoal', 'Ironbark Charcoal', 'Charcoal & Black', '#3B3D3B'],
  ['obsidian-slate', 'Obsidian Slate', 'Charcoal & Black', '#2B2D2C'],
  ['carbon-lacquer', 'Carbon Lacquer', 'Charcoal & Black', '#181918'],
  ['gunmetal-shadow', 'Gunmetal Shadow', 'Charcoal & Black', '#55585A'],
  ['soot-mineral', 'Soot Mineral', 'Charcoal & Black', '#424446'],
  ['cinder-black', 'Cinder Black', 'Charcoal & Black', '#313335'],
  ['foundry-iron', 'Foundry Iron', 'Charcoal & Black', '#252627'],
  ['matte-ebony', 'Matte Ebony', 'Charcoal & Black', '#141414'],
  ['jet-enamel', 'Jet Enamel', 'Charcoal & Black', '#0C0D0D'],

  // 9. Browns & Coffee (10)
  ['latte-foam', 'Latte Foam', 'Browns & Coffee', '#B89B82'],
  ['cinnamon-bark', 'Cinnamon Bark', 'Browns & Coffee', '#9A785C'],
  ['roasted-chestnut', 'Roasted Chestnut', 'Browns & Coffee', '#7D5B42'],
  ['espresso-bean', 'Espresso Bean', 'Browns & Coffee', '#4F3728'],
  ['cocoa-husk', 'Cocoa Husk', 'Browns & Coffee', '#634634'],
  ['mocha-plaster', 'Mocha Plaster', 'Browns & Coffee', '#8A6B54'],
  ['caramel-timber', 'Caramel Timber', 'Browns & Coffee', '#A68162'],
  ['dark-mahogany', 'Dark Mahogany', 'Browns & Coffee', '#422B20'],
  ['burnt-umber-bark', 'Burnt Umber Bark', 'Browns & Coffee', '#583D2D'],
  ['pecan-stain', 'Pecan Stain', 'Browns & Coffee', '#73533B'],

  // 10. Terracotta & Clay (10)
  ['adelaide-clay', 'Adelaide Clay', 'Terracotta & Clay', '#C88D74'],
  ['baked-terracotta', 'Baked Terracotta', 'Terracotta & Clay', '#B46F55'],
  ['kiln-ochre', 'Kiln Ochre', 'Terracotta & Clay', '#C47E5A'],
  ['sunbaked-render', 'Sunbaked Render', 'Terracotta & Clay', '#A85F47'],
  ['desert-earth', 'Desert Earth', 'Terracotta & Clay', '#8F4D39'],
  ['soft-pottery', 'Soft Pottery', 'Terracotta & Clay', '#D6A48D'],
  ['flinders-sandstone', 'Flinders Sandstone', 'Terracotta & Clay', '#CC8364'],
  ['burnt-clay-tile', 'Burnt Clay Tile', 'Terracotta & Clay', '#9E553D'],
  ['canyon-terracotta', 'Canyon Terracotta', 'Terracotta & Clay', '#BC7459'],
  ['tuscan-earth', 'Tuscan Earth', 'Terracotta & Clay', '#844634'],

  // 11. Earthy Reds (10)
  ['heritage-oxide', 'Heritage Oxide', 'Earthy Reds', '#8E3E36'],
  ['venetian-brick', 'Venetian Brick', 'Earthy Reds', '#7C322D'],
  ['claret-plaster', 'Claret Plaster', 'Earthy Reds', '#682A2A'],
  ['rust-umber', 'Rust Umber', 'Earthy Reds', '#9A4B3E'],
  ['rosewood-wash', 'Rosewood Wash', 'Earthy Reds', '#A35C52'],
  ['crimson-oxide', 'Crimson Oxide', 'Earthy Reds', '#852B27'],
  ['garnet-clay', 'Garnet Clay', 'Earthy Reds', '#722626'],
  ['marsala-earth', 'Marsala Earth', 'Earthy Reds', '#602428'],
  ['sienna-red', 'Sienna Red', 'Earthy Reds', '#A5483B'],
  ['iron-red-ochre', 'Iron Red Ochre', 'Earthy Reds', '#8C3830'],

  // 12. Rose & Blush (10)
  ['alabaster-blush', 'Alabaster Blush', 'Rose & Blush', '#EEDCD6'],
  ['plaster-rose', 'Plaster Rose', 'Rose & Blush', '#E2C5BD'],
  ['dusty-petal', 'Dusty Petal', 'Rose & Blush', '#D5B0A8'],
  ['antique-camellia', 'Antique Camellia', 'Rose & Blush', '#C79B94'],
  ['vintage-mauve-rose', 'Vintage Mauve Rose', 'Rose & Blush', '#B88782'],
  ['shell-pink-chalk', 'Shell Pink Chalk', 'Rose & Blush', '#F2E4DF'],
  ['muted-coral-blush', 'Muted Coral Blush', 'Rose & Blush', '#DFBCB2'],
  ['ash-rose', 'Ash Rose', 'Rose & Blush', '#C59FA0'],
  ['tea-rose-mineral', 'Tea Rose Mineral', 'Rose & Blush', '#CCA49B'],
  ['rosewater-linen', 'Rosewater Linen', 'Rose & Blush', '#E8D2CB'],

  // 13. Pinks (10)
  ['ballet-silk', 'Ballet Silk', 'Pinks', '#F1D4DA'],
  ['blossom-tint', 'Blossom Tint', 'Pinks', '#EABEC7'],
  ['flamingo-chalk', 'Flamingo Chalk', 'Pinks', '#E29FAB'],
  ['hibiscus-soft', 'Hibiscus Soft', 'Pinks', '#D67D8E'],
  ['berry-sorbet', 'Berry Sorbet', 'Pinks', '#C25E74'],
  ['peony-pastel', 'Peony Pastel', 'Pinks', '#F5DCE0'],
  ['powder-pink', 'Powder Pink', 'Pinks', '#ECC8CF'],
  ['coral-pink-wash', 'Coral Pink Wash', 'Pinks', '#E7A9B0'],
  ['rose-quartz-matte', 'Rose Quartz Matte', 'Pinks', '#D98E9A'],
  ['raspberry-cream', 'Raspberry Cream', 'Pinks', '#BA687B'],

  // 14. Orange & Peach (10)
  ['apricot-cream', 'Apricot Cream', 'Orange & Peach', '#F2D3BC'],
  ['warm-peach-wash', 'Warm Peach Wash', 'Orange & Peach', '#EABEA0'],
  ['cantaloupe-tint', 'Cantaloupe Tint', 'Orange & Peach', '#E3A47B'],
  ['burnt-apricot', 'Burnt Apricot', 'Orange & Peach', '#D48353'],
  ['marmalade-clay', 'Marmalade Clay', 'Orange & Peach', '#C66B3B'],
  ['nectar-plaster', 'Nectar Plaster', 'Orange & Peach', '#F5DFCD'],
  ['papaya-chalk', 'Papaya Chalk', 'Orange & Peach', '#E7B08A'],
  ['persimmon-earth', 'Persimmon Earth', 'Orange & Peach', '#CE7445'],
  ['ginger-spice', 'Ginger Spice', 'Orange & Peach', '#B55B31'],
  ['amber-coral', 'Amber Coral', 'Orange & Peach', '#DB8E63'],

  // 15. Yellow & Ochre (10)
  ['lemon-chalk', 'Lemon Chalk', 'Yellow & Ochre', '#F2E7BE'],
  ['straw-linen', 'Straw Linen', 'Yellow & Ochre', '#EAD99F'],
  ['honeycomb-plaster', 'Honeycomb Plaster', 'Yellow & Ochre', '#DFC67A'],
  ['golden-ochre', 'Golden Ochre', 'Yellow & Ochre', '#CEA850'],
  ['mustard-seed', 'Mustard Seed', 'Yellow & Ochre', '#B88D36'],
  ['buttercup-cream', 'Buttercup Cream', 'Yellow & Ochre', '#F6EECC'],
  ['chamomile-tint', 'Chamomile Tint', 'Yellow & Ochre', '#E9DAAC'],
  ['saffron-sand', 'Saffron Sand', 'Yellow & Ochre', '#D8B968'],
  ['heritage-yellow-ochre', 'Heritage Yellow Ochre', 'Yellow & Ochre', '#C39642'],
  ['raw-turmeric', 'Raw Turmeric', 'Yellow & Ochre', '#A97B2B'],

  // 16. Sage & Olive (10)
  ['pale-sage', 'Pale Sage', 'Sage & Olive', '#C3CABD'],
  ['salvia-mist', 'Salvia Mist', 'Sage & Olive', '#A6B19E'],
  ['hillside-olive', 'Hillside Olive', 'Sage & Olive', '#87937E'],
  ['lichen-green', 'Lichen Green', 'Sage & Olive', '#75826D'],
  ['moss-stone', 'Moss Stone', 'Sage & Olive', '#66715E'],
  ['celery-chalk', 'Celery Chalk', 'Sage & Olive', '#D6DDD0'],
  ['eucalyptus-leaf', 'Eucalyptus Leaf', 'Sage & Olive', '#94A18B'],
  ['dry-olive', 'Dry Olive', 'Sage & Olive', '#7C8569'],
  ['laurel-sage', 'Laurel Sage', 'Sage & Olive', '#6D7A62'],
  ['thyme-plaster', 'Thyme Plaster', 'Sage & Olive', '#535E4B'],

  // 17. Forest Greens (10)
  ['cypress-bough', 'Cypress Bough', 'Forest Greens', '#485947'],
  ['botanic-pine', 'Botanic Pine', 'Forest Greens', '#364738'],
  ['deep-mallee', 'Deep Mallee', 'Forest Greens', '#29392C'],
  ['verdigris-shade', 'Verdigris Shade', 'Forest Greens', '#3D524A'],
  ['juniper-dark', 'Juniper Dark', 'Forest Greens', '#223027'],
  ['fern-canopy', 'Fern Canopy', 'Forest Greens', '#4F634C'],
  ['english-ivy', 'English Ivy', 'Forest Greens', '#3B4F3E'],
  ['cedar-pine', 'Cedar Pine', 'Forest Greens', '#2D3E32'],
  ['hunter-enamel', 'Hunter Enamel', 'Forest Greens', '#1F3025'],
  ['blackwood-green', 'Blackwood Green', 'Forest Greens', '#17231C'],

  // 18. Mint & Teal (10)
  ['seafoam-chalk', 'Seafoam Chalk', 'Mint & Teal', '#D3E3DF'],
  ['pale-spearmint', 'Pale Spearmint', 'Mint & Teal', '#B6D1CB'],
  ['aqua-mineral', 'Aqua Mineral', 'Mint & Teal', '#8FB8B2'],
  ['eucalyptus-teal', 'Eucalyptus Teal', 'Mint & Teal', '#64948E'],
  ['deep-lagoon', 'Deep Lagoon', 'Mint & Teal', '#3A6B68'],
  ['pistachio-ice', 'Pistachio Ice', 'Mint & Teal', '#CCE0D6'],
  ['celadon-mist', 'Celadon Mist', 'Mint & Teal', '#A5C4BA'],
  ['verdigris-teal', 'Verdigris Teal', 'Mint & Teal', '#517E79'],
  ['petrol-teal', 'Petrol Teal', 'Mint & Teal', '#2B5453'],
  ['abyss-teal', 'Abyss Teal', 'Mint & Teal', '#1E3F40'],

  // 19. Sky & Pastel Blues (10)
  ['morning-sky', 'Morning Sky', 'Sky & Pastel Blues', '#DCE7EE'],
  ['ice-cerulean', 'Ice Cerulean', 'Sky & Pastel Blues', '#C6DAE7'],
  ['powder-blue-chalk', 'Powder Blue Chalk', 'Sky & Pastel Blues', '#AECADF'],
  ['breeze-blue', 'Breeze Blue', 'Sky & Pastel Blues', '#96B9D4'],
  ['cornflower-mist', 'Cornflower Mist', 'Sky & Pastel Blues', '#7EA6C6'],
  ['glacier-tint', 'Glacier Tint', 'Sky & Pastel Blues', '#E4EDF2'],
  ['pale-hydrangea', 'Pale Hydrangea', 'Sky & Pastel Blues', '#CFDCE8'],
  ['summer-air-blue', 'Summer Air Blue', 'Sky & Pastel Blues', '#B7CCE0'],
  ['robin-egg-wash', 'Robin Egg Wash', 'Sky & Pastel Blues', '#A2C2D5'],
  ['horizon-pastel', 'Horizon Pastel', 'Sky & Pastel Blues', '#8DB1CA'],

  // 20. Muted Blues (10)
  ['chalky-sky', 'Chalky Sky', 'Muted Blues', '#C5D0D6'],
  ['coastal-slate-blue', 'Coastal Slate Blue', 'Muted Blues', '#9EB0BA'],
  ['gulf-mist', 'Gulf Mist', 'Muted Blues', '#7E93A0'],
  ['muted-denim', 'Muted Denim', 'Muted Blues', '#5E7484'],
  ['mineral-cobalt', 'Mineral Cobalt', 'Muted Blues', '#4B6172'],
  ['fleurieu-fog', 'Fleurieu Fog', 'Muted Blues', '#B4C2CA'],
  ['storm-chambray', 'Storm Chambray', 'Muted Blues', '#8FA2AE'],
  ['nordic-fjord', 'Nordic Fjord', 'Muted Blues', '#6D8291'],
  ['baltic-blue-grey', 'Baltic Blue Grey', 'Muted Blues', '#526877'],
  ['prussian-mist', 'Prussian Mist', 'Muted Blues', '#405463'],

  // 21. Deep Navy (10)
  ['indigo-plaster', 'Indigo Plaster', 'Deep Navy', '#354656'],
  ['admiralty-navy', 'Admiralty Navy', 'Deep Navy', '#273545'],
  ['midnight-harbour', 'Midnight Harbour', 'Deep Navy', '#1D2836'],
  ['inkwell-blue', 'Inkwell Blue', 'Deep Navy', '#161F2B'],
  ['maritime-navy', 'Maritime Navy', 'Deep Navy', '#2F3F52'],
  ['oxford-ink', 'Oxford Ink', 'Deep Navy', '#223042'],
  ['night-sail', 'Night Sail', 'Deep Navy', '#1A2433'],
  ['deep-slate-navy', 'Deep Slate Navy', 'Deep Navy', '#2B3644'],
  ['abyssal-blue', 'Abyssal Blue', 'Deep Navy', '#121A26'],
  ['midnight-cobalt', 'Midnight Cobalt', 'Deep Navy', '#1F2C40'],

  // 22. Lavender & Lilac (10)
  ['lilac-chalk', 'Lilac Chalk', 'Lavender & Lilac', '#E8E2EC'],
  ['soft-wisteria', 'Soft Wisteria', 'Lavender & Lilac', '#D6CCE0'],
  ['lavender-mist', 'Lavender Mist', 'Lavender & Lilac', '#C3B6D1'],
  ['heather-grey', 'Heather Grey', 'Lavender & Lilac', '#AC9DBD'],
  ['thistle-wash', 'Thistle Wash', 'Lavender & Lilac', '#9584A8'],
  ['violet-whisper', 'Violet Whisper', 'Lavender & Lilac', '#EFEAF2'],
  ['iris-pastel', 'Iris Pastel', 'Lavender & Lilac', '#DDD4E6'],
  ['jacaranda-haze', 'Jacaranda Haze', 'Lavender & Lilac', '#B7A7C9'],
  ['muted-periwinkle', 'Muted Periwinkle', 'Lavender & Lilac', '#9D8FB5'],
  ['dusk-lavender', 'Dusk Lavender', 'Lavender & Lilac', '#837499'],

  // 23. Plum & Purple (10)
  ['mulberry-silk', 'Mulberry Silk', 'Plum & Purple', '#7D5C78'],
  ['damson-plum', 'Damson Plum', 'Plum & Purple', '#674663'],
  ['aubergine-matte', 'Aubergine Matte', 'Plum & Purple', '#4E314B'],
  ['fig-velvet', 'Fig Velvet', 'Plum & Purple', '#5E3D57'],
  ['deep-grape', 'Deep Grape', 'Plum & Purple', '#442A45'],
  ['royal-raisin', 'Royal Raisin', 'Plum & Purple', '#372038'],
  ['blackcurrant-ink', 'Blackcurrant Ink', 'Plum & Purple', '#2B182C'],
  ['vintage-amethyst', 'Vintage Amethyst', 'Plum & Purple', '#755377'],
  ['merlot-plum', 'Merlot Plum', 'Plum & Purple', '#63384C'],
  ['shadow-violet', 'Shadow Violet', 'Plum & Purple', '#52385B'],

  // 24. Bold Accent Colours (10)
  ['strovyn-crimson', 'Strovyn Crimson', 'Bold Accent Colours', '#CC0000'],
  ['signal-scarlet', 'Signal Scarlet', 'Bold Accent Colours', '#B81D24'],
  ['cobalt-accent', 'Cobalt Accent', 'Bold Accent Colours', '#1D4ED8'],
  ['emerald-lacquer', 'Emerald Lacquer', 'Bold Accent Colours', '#0F766E'],
  ['marigold-pop', 'Marigold Pop', 'Bold Accent Colours', '#D97706'],
  ['tangerine-door', 'Tangerine Door', 'Bold Accent Colours', '#EA580C'],
  ['ultramarine-bold', 'Ultramarine Bold', 'Bold Accent Colours', '#1E3A8A'],
  ['magenta-studio', 'Magenta Studio', 'Bold Accent Colours', '#BE185D'],
  ['kelly-accent', 'Kelly Accent', 'Bold Accent Colours', '#15803D'],
  ['saffron-gold', 'Saffron Gold', 'Bold Accent Colours', '#CA8A04'],
];

export const ILLUSTRATIVE_PALETTE: IllustrativePaletteSwatch[] = RAW_SWATCHES.map(
  ([id, name, family, hex, category]) => {
    const guidance = FAMILY_GUIDANCE[family];
    const lrv = computeLrvFromHex(hex);
    const tone: IllustrativePaletteSwatch['tone'] =
      lrv >= 60 ? 'light' : lrv >= 25 ? 'mid' : 'dark';
    return {
      id,
      name,
      family,
      category: category ?? 'Architectural Mineral',
      hex: hex.toUpperCase(),
      lrv,
      tone,
      sheenLabel: tone === 'light' ? 'Velvet Matte (3–5%)' : 'Architectural Low-Sheen (6–8%)',
      recommendedSubstrate: guidance.substrate,
      lightingBehavior: guidance.lighting,
      isIllustrative: true,
    };
  }
);

export function resolvePaletteSwatch(
  colorParam?: string | null,
  finishParam?: string | null
): IllustrativePaletteSwatch {
  const normalizedColor = colorParam?.trim().toLowerCase();
  if (normalizedColor) {
    const byId = ILLUSTRATIVE_PALETTE.find((s) => s.id.toLowerCase() === normalizedColor);
    if (byId) return byId;

    const hexQuery = normalizedColor.startsWith('#') ? normalizedColor : `#${normalizedColor}`;
    const byHex = ILLUSTRATIVE_PALETTE.find((s) => s.hex.toLowerCase() === hexQuery);
    if (byHex) return byHex;

    const byName = ILLUSTRATIVE_PALETTE.find((s) => s.name.toLowerCase() === normalizedColor);
    if (byName) return byName;
  }

  // Legacy FinishExplorer compatibility where `finish` carried swatch name
  const normalizedFinish = finishParam?.trim().toLowerCase();
  if (normalizedFinish) {
    const byLegacyName = ILLUSTRATIVE_PALETTE.find(
      (s) => s.name.toLowerCase() === normalizedFinish || s.id.toLowerCase() === normalizedFinish
    );
    if (byLegacyName) return byLegacyName;
  }

  return ILLUSTRATIVE_PALETTE[4];
}

export function resolvePaintFinish(finishParam?: string | null): PaintFinishSpec {
  const normalized = finishParam?.trim().toLowerCase();
  if (normalized) {
    const direct = PAINT_FINISHES.find(
      (f) => f.id === normalized || f.label.toLowerCase() === normalized
    );
    if (direct) return direct;
    if (normalized === 'smooth-matt' || normalized === 'limewash' || normalized === 'textured-plaster') {
      return PAINT_FINISHES[0];
    }
  }
  return PAINT_FINISHES[1]; // Default Eggshell
}
