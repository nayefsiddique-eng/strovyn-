export interface ServiceDetail {
  slug: string;
  number: string;
  title: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  heroImage: string;
  tolerances: string;
  chemistry: string;
  features: string[];
  processSteps: { step: string; title: string; desc: string }[];
  substrateSuitability: string[];
}

export const SERVICES_DATA: ServiceDetail[] = [
  {
    slug: 'interior-architectural-painting',
    number: '01',
    title: 'Interior Residential & Commercial Painting',
    category: 'Residential & Commercial Painting',
    shortDescription: 'Clean interior walls, ceilings, doors, and trim finished with thorough preparation and durable low-VOC coatings.',
    fullDescription: 'Full-scale interior residential and commercial painting delivered with patient preparation, dust-controlled sanding, and consistent low-sheen or matte finishes suited to everyday living and working spaces.',
    heroImage: '/images/projects/adelaide-luxury-residence/living-dining-2.jpg',
    tolerances: 'Uniform sheen consistency and clean cut-in lines across walls, ceilings, and trim.',
    chemistry: 'Ultra-low VOC interior acrylics and durable washable matte formulations.',
    features: [
      'Thorough Surface Preparation & HEPA Sanding',
      'Washable Low-Sheen & Matte Wall Coatings',
      'Crisp Cut-In Lines Across Ceilings & Trim',
      'Dust-Controlled Extraction & Clean Job Sites',
      'Colour & Daylight Sample Verification',
    ],
    processSteps: [
      { step: '01', title: 'Site Protection & Prep', desc: 'Masking floors, cabinetry, and fixtures prior to preparation.' },
      { step: '02', title: 'Patching & Priming', desc: 'Filling minor surface blemishes and spot-priming repaired areas.' },
      { step: '03', title: 'HEPA Orbital Sanding', desc: 'Controlled sanding between coats for an even surface profile.' },
      { step: '04', title: 'Topcoat Application', desc: 'Even multi-coat roll and brush finish for lasting durability.' },
    ],
    substrateSuitability: ['Interior Walls', 'Ceilings', 'Timber Trim & Doors', 'Commercial Drywall'],
  },
  {
    slug: 'exterior-facade-restoration',
    number: '02',
    title: 'Exterior House & Building Painting',
    category: 'Residential & Commercial Exteriors',
    shortDescription: 'Weather-resistant exterior painting for Adelaide homes, render, weatherboard, and commercial buildings.',
    fullDescription: 'Comprehensive exterior painting and weatherproofing systems designed for Adelaide and coastal South Australian homes and commercial buildings. Built to resist UV exposure, salt air, and seasonal movement.',
    heroImage: '/images/painting/exterior-adelaide-painting.jpg',
    tolerances: 'Vapor permeability Class 1; dynamic crack bridging up to 1.8mm at -10°C to +50°C.',
    chemistry: 'Potassium mineral silicates, siloxane-modified acrylics, and elastomeric polymer barriers.',
    features: [
      'Elastomeric Waterproof & Crack-Bridging Membranes',
      'Pure Potassium Silicate Mineral Petrification',
      'Salt-Mist & Marine Coastal Resilience',
      'High-Pressure Controlled Substrate Cleaning',
      'Weather-Resistant Exterior Wall Coatings',
    ],
    processSteps: [
      { step: '01', title: 'Bio & Efflorescence Removal', desc: 'High-temperature low-pressure biocidal washing.' },
      { step: '02', title: 'Structural Crack Remediation', desc: 'Polyurethane stitching and flexible joint sealant replacement.' },
      { step: '03', title: 'Stabilizing Mineral Primer', desc: 'Deep penetration primer to consolidate friable render.' },
      { step: '04', title: 'Dual Topcoat Matrix', desc: 'Spray or masonry-roller application of UV-reflective coatings.' },
    ],
    substrateSuitability: ['Cement Render', 'Off-Form Concrete', 'Hebel Panels', 'Clay Masonry & Brickwork'],
  },
  {
    slug: 'historic-heritage-conservation',
    number: '03',
    title: 'Historic & Heritage Painting',
    category: 'Heritage Restoration & Archival Craft',
    shortDescription: 'Period woodwork preparation, archival colour matching, and breathable heritage coatings.',
    fullDescription: 'Careful painting and restoration for Victorian, Edwardian, and character Adelaide homes. We combine gentle paint removal, thorough timber preparation, and breathable traditional coatings.',
    heroImage: '/images/painting/heritage-plaster-prep.jpg',
    tolerances: 'Strict adherence to Australia ICOMOS Burra Charter guidelines.',
    chemistry: 'Archival distempers, pure linseed oil paints, and breathable mineral formulations.',
    features: [
      'Non-Destructive Paint Stratigraphy Analysis',
      'Lead Remediation & HEPA Negative-Pressure Containment',
      'Period Cornice, Rose & Woodwork Preparation',
      'Archival Tint & Period Sheen Replication',
      'Substrate Consolidation for Aged Timbers',
    ],
    processSteps: [
      { step: '01', title: 'Microscopic Paint Audit', desc: 'Core sampling to determine historical layer chronology.' },
      { step: '02', title: 'Safe Stripping & Containment', desc: 'Infrared gentle thermal paint softening and scrapers.' },
      { step: '03', title: 'Substrate Consolidation', desc: 'Stabilising aged timber and masonry prior to priming.' },
      { step: '04', title: 'Archival Re-Coating', desc: 'Period-correct brush application of breathable coatings.' },
    ],
    substrateSuitability: ['Period Ceilings & Cornices', 'Carved Timber Trims', 'Wrought Iron', 'Sandstone Elements'],
  },
  {
    slug: 'commercial-hospitality-finishes',
    number: '04',
    title: 'Commercial & Hospitality Painting',
    category: 'High-Traffic Luxury Spaces',
    shortDescription: 'High-impact durability for boutique retail, luxury hotels, and flagship galleries.',
    fullDescription: 'High-throughput surface finishing designed for luxury commercial environments requiring relentless durability, acoustic damping, and swift, after-hours or phased delivery with zero commercial disruption.',
    heroImage: '/images/architectural-pavilion.jpg',
    tolerances: 'High scuff resistance rating ASTM D2486; washable up to 5,000 scrub cycles.',
    chemistry: 'Epoxy floor coatings, scuff-resistant cross-linked acrylics, and antimicrobial hygiene coatings.',
    features: [
      'Accelerated After-Hours & Phased Night Shift Handover',
      'Extreme Scuff-Resistant Acrylic Technology',
      'Anti-Microbial & Food-Safe Surface Specifications',
      'Acoustic Ceiling & High-Volume Spray Solutions',
      'SWMS & Commercial EHS Compliance',
    ],
    processSteps: [
      { step: '01', title: 'Logistics & Trade Coordination', desc: 'After-hours site access and zone containment planning.' },
      { step: '02', title: 'Rapid Surface Abrasion', desc: 'Dustless planetary sanding of heavy-traffic substrates.' },
      { step: '03', title: 'Fast-Cure Primers', desc: 'Epoxy and adhesion-promoter rapid drying primers.' },
      { step: '04', title: 'High-Output Spray Finish', desc: 'High-volume low-overspray commercial painting delivery.' },
    ],
    substrateSuitability: ['Steel & Metal Framework', 'Commercial Drywall', 'Polished Concrete Floors', 'Exposed Structural Ceilings'],
  },
];
