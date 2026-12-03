import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function hashText(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

interface Palette {
  bgTop: string;
  bgBottom: string;
  primary: string;
  secondary: string;
  accent: string;
  highlight: string;
  badgeBg: string;
  badgeText: string;
}

const STUDIO_PALETTES: Palette[] = [
  {
    bgTop: '#F8FAFC',
    bgBottom: '#E2E8F0',
    primary: '#1E293B',
    secondary: '#334155',
    accent: '#2563EB',
    highlight: '#93C5FD',
    badgeBg: '#DBEAFE',
    badgeText: '#1E40AF',
  },
  {
    bgTop: '#F8FAFC',
    bgBottom: '#E0F2FE',
    primary: '#0F172A',
    secondary: '#0369A1',
    accent: '#0284C7',
    highlight: '#7DD3FC',
    badgeBg: '#E0F2FE',
    badgeText: '#075985',
  },
  {
    bgTop: '#FAFAFA',
    bgBottom: '#ECFDF5',
    primary: '#064E3B',
    secondary: '#047857',
    accent: '#10B981',
    highlight: '#6EE7B7',
    badgeBg: '#D1FAE5',
    badgeText: '#065F46',
  },
  {
    bgTop: '#FAF5FF',
    bgBottom: '#EDE9FE',
    primary: '#3B0764',
    secondary: '#5B21B6',
    accent: '#7C3AED',
    highlight: '#C4B5FD',
    badgeBg: '#EDE9FE',
    badgeText: '#5B21B6',
  },
  {
    bgTop: '#FFFBEB',
    bgBottom: '#FEF3C7',
    primary: '#78350F',
    secondary: '#B45309',
    accent: '#D97706',
    highlight: '#FCD34D',
    badgeBg: '#FEF3C7',
    badgeText: '#92400E',
  },
  {
    bgTop: '#FFF1F2',
    bgBottom: '#FFE4E6',
    primary: '#4C0519',
    secondary: '#9F1239',
    accent: '#E11D48',
    highlight: '#FDA4AF',
    badgeBg: '#FFE4E6',
    badgeText: '#9F1239',
  },
];

type ProductShape =
  | 'phone'
  | 'laptop'
  | 'earbuds'
  | 'headphones'
  | 'shoes'
  | 'apparel'
  | 'backpack'
  | 'watch'
  | 'speaker'
  | 'appliance'
  | 'skincare'
  | 'trimmer'
  | 'grocery'
  | 'keyboard'
  | 'display'
  | 'generic';

function detectShape(name: string, category: string): ProductShape {
  const s = `${name} ${category}`.toLowerCase();
  if (/(iphone|galaxy s|pixel|oneplus|redmi|poco|smartphone|mobile|phone|vivo|oppo|realme|iqoo|motorola)/.test(s) && !/(case|cover|charger|earphone|headphone)/.test(s)) {
    return 'phone';
  }
  if (/(macbook|laptop|notebook|thinkpad|ideapad|pavilion|vivobook|zenbook|inspiron|ultrabook|chromebook)/.test(s)) {
    return 'laptop';
  }
  if (/(earbud|airdope|airpod|tws|buds|earphone|neckband|enc)/.test(s)) {
    return 'earbuds';
  }
  if (/(headphone|headset|over-ear|studio anc|wh-1000|qc45)/.test(s)) {
    return 'headphones';
  }
  if (/(shoe|sneaker|footwear|running|trainer|loafer|boot|sandal|slipper|crocs|campus|asics|skechers)/.test(s)) {
    return 'shoes';
  }
  if (/(hoodie|jacket|shirt|t-shirt|tee|kurta|dress|jeans|trouser|pant|sweater|sweatshirt|blazer|apparel|fashion)/.test(s)) {
    return 'apparel';
  }
  if (/(backpack|rucksack|bag|luggage|suitcase|duffel|tote|sling)/.test(s)) {
    return 'backpack';
  }
  if (/(smartwatch|watch|fitbit|band|amazfit|garmin|g-shock|casio)/.test(s)) {
    return 'watch';
  }
  if (/(speaker|soundbar|bluetooth speaker|boombox|jbl flip|marshal|bose sound)/.test(s)) {
    return 'speaker';
  }
  if (/(air fryer|fryer|espresso|coffee maker|kettle|mixer|blender|juicer|microwave|oven|toaster|induction|pressure cooker|vacuum)/.test(s)) {
    return 'appliance';
  }
  if (/(sunscreen|serum|moisturizer|face wash|cleanser|toner|lotion|cream|shampoo|conditioner|perfume|skincare|cosmetic|spf)/.test(s)) {
    return 'skincare';
  }
  if (/(trimmer|shaver|grooming|epilator|hair dryer|straightener)/.test(s)) {
    return 'trimmer';
  }
  if (/(butter|milk|noodle|maggi|rice|atta|flour|dal|oil|ghee|cheese|paneer|tea|coffee|biscuit|chocolate|oats|protein|whey|grocery|food)/.test(s)) {
    return 'grocery';
  }
  if (/(keyboard|keycap|mouse|webcam|desk)/.test(s)) {
    return 'keyboard';
  }
  if (/(tablet|ipad|kindle|e-reader|ereader|monitor|tv|television|oled|qled)/.test(s)) {
    return 'display';
  }
  if (category.toLowerCase().includes('grocer')) return 'grocery';
  if (category.toLowerCase().includes('fashion')) return 'apparel';
  if (category.toLowerCase().includes('beauty')) return 'skincare';
  if (category.toLowerCase().includes('kitchen')) return 'appliance';
  return 'generic';
}

function renderArtwork(shape: ProductShape, p: Palette): string {
  switch (shape) {
    case 'phone':
      return `
        <g transform="translate(310, 78)">
          <rect x="0" y="0" width="180" height="334" rx="30" fill="${p.primary}" stroke="#0F172A" stroke-width="4"/>
          <rect x="10" y="10" width="160" height="314" rx="22" fill="url(#screenGrad)"/>
          <rect x="62" y="20" width="56" height="14" rx="7" fill="#0F172A"/>
          <circle cx="48" cy="56" r="14" fill="#0F172A" opacity="0.25"/>
          <circle cx="48" cy="56" r="9" fill="${p.accent}" opacity="0.9"/>
          <rect x="26" y="135" width="128" height="12" rx="6" fill="#FFFFFF" opacity="0.45"/>
          <rect x="26" y="158" width="90" height="8" rx="4" fill="#FFFFFF" opacity="0.3"/>
          <rect x="26" y="274" width="128" height="28" rx="10" fill="#FFFFFF" opacity="0.2"/>
        </g>`;
    case 'laptop':
      return `
        <g transform="translate(175, 115)">
          <rect x="46" y="0" width="358" height="220" rx="16" fill="${p.primary}"/>
          <rect x="58" y="12" width="334" height="196" rx="8" fill="url(#screenGrad)"/>
          <circle cx="225" cy="6" r="2.5" fill="#94A3B8"/>
          <path d="M12 220 L438 220 L454 244 C454 252 446 258 436 258 L14 258 C4 258 -4 252 -4 244 Z" fill="#CBD5E1" stroke="#64748B" stroke-width="2"/>
          <rect x="185" y="226" width="80" height="10" rx="4" fill="#94A3B8"/>
        </g>`;
    case 'earbuds':
      return `
        <g transform="translate(200, 120)">
          <rect x="140" y="34" width="190" height="175" rx="54" fill="${p.primary}"/>
          <path d="M140 94 C140 50 185 30 235 30 C285 30 330 50 330 94 L140 94 Z" fill="${p.secondary}"/>
          <ellipse cx="235" cy="96" rx="74" ry="22" fill="#0F172A"/>
          <circle cx="235" cy="148" r="5" fill="${p.highlight}"/>
          <g transform="translate(24, 130)">
            <ellipse cx="44" cy="36" rx="34" ry="28" fill="${p.primary}"/>
            <rect x="38" y="42" width="16" height="58" rx="8" fill="${p.secondary}"/>
            <circle cx="32" cy="34" r="10" fill="${p.accent}"/>
          </g>
          <g transform="translate(86, 152)">
            <ellipse cx="36" cy="32" rx="30" ry="25" fill="${p.primary}"/>
            <rect x="30" y="38" width="14" height="52" rx="7" fill="${p.secondary}"/>
            <circle cx="26" cy="30" r="8" fill="${p.accent}"/>
          </g>
        </g>`;
    case 'headphones':
      return `
        <g transform="translate(230, 88)">
          <path d="M55 180 C55 60 285 60 285 180" fill="none" stroke="${p.primary}" stroke-width="26" stroke-linecap="round"/>
          <path d="M55 180 C55 60 285 60 285 180" fill="none" stroke="${p.accent}" stroke-width="8" stroke-linecap="round" opacity="0.5"/>
          <rect x="26" y="160" width="54" height="114" rx="26" fill="${p.secondary}"/>
          <rect x="44" y="170" width="44" height="94" rx="22" fill="${p.primary}"/>
          <rect x="260" y="160" width="54" height="114" rx="26" fill="${p.secondary}"/>
          <rect x="252" y="170" width="44" height="94" rx="22" fill="${p.primary}"/>
        </g>`;
    case 'shoes':
      return `
        <g transform="translate(170, 145)">
          <path d="M35 162 C55 120 120 112 166 76 C198 52 220 40 245 58 C275 82 325 110 412 128 C442 135 455 156 446 184 L28 184 C18 184 22 170 35 162 Z" fill="${p.primary}"/>
          <path d="M22 182 L450 182 C454 206 436 218 408 218 L48 218 C20 218 14 202 22 182 Z" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="3"/>
          <path d="M135 128 C195 142 275 152 360 144" fill="none" stroke="${p.highlight}" stroke-width="10" stroke-linecap="round"/>
          <line x1="205" y1="82" x2="232" y2="96" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
          <line x1="230" y1="96" x2="256" y2="110" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
          <line x1="256" y1="108" x2="282" y2="122" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
        </g>`;
    case 'apparel':
      return `
        <g transform="translate(230, 82)">
          <path d="M115 36 L68 54 L14 148 L56 176 L86 128 L86 306 L254 306 L254 128 L284 176 L326 148 L272 54 L225 36 C206 58 134 58 115 36 Z" fill="${p.primary}"/>
          <path d="M115 36 C134 58 206 58 225 36 C215 12 195 4 170 4 C145 4 125 12 115 36 Z" fill="${p.secondary}"/>
          <rect x="116" y="198" width="108" height="68" rx="14" fill="${p.secondary}" opacity="0.85"/>
          <rect x="86" y="290" width="168" height="18" rx="6" fill="${p.accent}" opacity="0.7"/>
        </g>`;
    case 'backpack':
      return `
        <g transform="translate(255, 84)">
          <path d="M105 26 C105 4 185 4 185 26" fill="none" stroke="${p.primary}" stroke-width="14" stroke-linecap="round"/>
          <rect x="44" y="34" width="202" height="278" rx="48" fill="${p.primary}"/>
          <rect x="64" y="162" width="162" height="118" rx="22" fill="${p.secondary}"/>
          <line x1="74" y1="110" x2="216" y2="110" stroke="${p.highlight}" stroke-width="6" stroke-linecap="round"/>
          <rect x="122" y="142" width="46" height="12" rx="6" fill="${p.accent}"/>
        </g>`;
    case 'watch':
      return `
        <g transform="translate(285, 76)">
          <rect x="74" y="0" width="82" height="90" rx="14" fill="${p.secondary}"/>
          <rect x="74" y="242" width="82" height="90" rx="14" fill="${p.secondary}"/>
          <rect x="34" y="74" width="162" height="184" rx="42" fill="#475569"/>
          <rect x="46" y="86" width="138" height="160" rx="34" fill="#0F172A"/>
          <circle cx="115" cy="166" r="46" fill="none" stroke="${p.accent}" stroke-width="10" stroke-dasharray="220 80"/>
          <circle cx="115" cy="166" r="30" fill="none" stroke="${p.highlight}" stroke-width="7" stroke-dasharray="130 60"/>
        </g>`;
    case 'speaker':
      return `
        <g transform="translate(275, 92)">
          <path d="M55 44 C55 8 195 8 195 44" fill="none" stroke="#94A3B8" stroke-width="12"/>
          <rect x="34" y="46" width="182" height="254" rx="36" fill="${p.primary}"/>
          <rect x="44" y="72" width="162" height="202" rx="24" fill="${p.secondary}" opacity="0.75"/>
          <circle cx="125" cy="144" r="38" fill="#0F172A" opacity="0.5"/>
          <circle cx="125" cy="224" r="24" fill="${p.accent}" opacity="0.8"/>
        </g>`;
    case 'appliance':
      return `
        <g transform="translate(245, 92)">
          <rect x="48" y="24" width="214" height="278" rx="36" fill="${p.primary}"/>
          <rect x="66" y="42" width="178" height="84" rx="18" fill="#0F172A"/>
          <circle cx="155" cy="84" r="26" fill="none" stroke="${p.highlight}" stroke-width="4"/>
          <rect x="74" y="150" width="162" height="128" rx="16" fill="${p.secondary}"/>
          <rect x="118" y="182" width="74" height="16" rx="8" fill="#E2E8F0"/>
        </g>`;
    case 'skincare':
      return `
        <g transform="translate(295, 76)">
          <rect x="78" y="14" width="54" height="44" rx="8" fill="#E2E8F0" stroke="#94A3B8" stroke-width="2"/>
          <rect x="66" y="54" width="78" height="28" rx="6" fill="${p.secondary}"/>
          <rect x="40" y="80" width="130" height="242" rx="28" fill="#FFFFFF" stroke="${p.accent}" stroke-width="4"/>
          <rect x="52" y="136" width="106" height="128" rx="14" fill="${p.badgeBg}"/>
          <circle cx="105" cy="186" r="22" fill="${p.accent}" opacity="0.85"/>
        </g>`;
    case 'trimmer':
      return `
        <g transform="translate(310, 76)">
          <rect x="44" y="14" width="92" height="38" rx="6" fill="#94A3B8"/>
          <path d="M52 52 L128 52 L116 320 C115 332 65 332 64 320 Z" fill="${p.primary}"/>
          <rect x="76" y="114" width="28" height="58" rx="14" fill="${p.accent}"/>
          <circle cx="90" cy="242" r="7" fill="${p.highlight}"/>
        </g>`;
    case 'grocery':
      return `
        <g transform="translate(250, 86)">
          <rect x="46" y="34" width="208" height="264" rx="22" fill="#FFFFFF" stroke="${p.accent}" stroke-width="4"/>
          <rect x="46" y="34" width="208" height="72" rx="20" fill="${p.primary}"/>
          <circle cx="150" cy="184" r="48" fill="${p.badgeBg}"/>
          <circle cx="150" cy="184" r="26" fill="${p.accent}"/>
          <rect x="82" y="254" width="136" height="14" rx="7" fill="${p.secondary}" opacity="0.5"/>
        </g>`;
    case 'keyboard':
      return `
        <g transform="translate(155, 148)">
          <rect x="0" y="0" width="490" height="196" rx="20" fill="${p.primary}"/>
          <rect x="18" y="18" width="454" height="160" rx="12" fill="${p.secondary}"/>
          <rect x="32" y="34" width="380" height="24" rx="5" fill="#E2E8F0"/>
          <rect x="32" y="68" width="380" height="24" rx="5" fill="#CBD5E1"/>
          <rect x="32" y="102" width="380" height="24" rx="5" fill="#E2E8F0"/>
          <rect x="92" y="136" width="220" height="24" rx="5" fill="${p.accent}"/>
          <circle cx="442" cy="48" r="16" fill="${p.highlight}"/>
        </g>`;
    case 'display':
      return `
        <g transform="translate(185, 102)">
          <rect x="0" y="0" width="430" height="258" rx="18" fill="${p.primary}"/>
          <rect x="14" y="14" width="402" height="230" rx="10" fill="url(#screenGrad)"/>
          <rect x="185" y="258" width="60" height="24" fill="#94A3B8"/>
          <rect x="135" y="280" width="160" height="12" rx="6" fill="#64748B"/>
        </g>`;
    default:
      return `
        <g transform="translate(260, 100)">
          <rect x="30" y="30" width="220" height="240" rx="34" fill="${p.primary}"/>
          <rect x="52" y="54" width="176" height="192" rx="22" fill="${p.secondary}"/>
          <circle cx="140" cy="150" r="46" fill="${p.accent}" opacity="0.9"/>
          <circle cx="140" cy="150" r="22" fill="${p.highlight}"/>
        </g>`;
  }
}

export function renderProductStudioSvg(
  rawName: string,
  rawBrand: string,
  rawCategory: string
): string {
  const name = (rawName || 'Featured Product').trim();
  const brand = (rawBrand || 'India Store').trim();
  const category = (rawCategory || 'Retail').trim();

  const palette = STUDIO_PALETTES[hashText(`${brand}|${name}`) % STUDIO_PALETTES.length];
  const shape = detectShape(name, category);

  const safeBrand = escapeXml(brand.toUpperCase().slice(0, 26));
  const safeCat = escapeXml(category.toUpperCase().slice(0, 24));
  const safeTitle = escapeXml(name.length > 36 ? `${name.slice(0, 34)}...` : name);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600" role="img" aria-label="${escapeXml(name)}">
  <defs>
    <linearGradient id="studioBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${palette.bgTop}"/>
      <stop offset="100%" stop-color="${palette.bgBottom}"/>
    </linearGradient>
    <linearGradient id="screenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${palette.accent}"/>
      <stop offset="100%" stop-color="${palette.primary}"/>
    </linearGradient>
    <radialGradient id="floorShadow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#0F172A" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#0F172A" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <rect width="800" height="600" fill="url(#studioBg)"/>
  <circle cx="670" cy="110" r="140" fill="${palette.highlight}" opacity="0.16"/>
  <circle cx="130" cy="460" r="120" fill="${palette.accent}" opacity="0.08"/>

  <!-- Softbox ground shadow -->
  <ellipse cx="400" cy="436" rx="190" ry="26" fill="url(#floorShadow)"/>

  <!-- Product Artwork -->
  ${renderArtwork(shape, palette)}

  <!-- Clean Editorial Brand & Model Strip -->
  <g transform="translate(36, 488)">
    <rect x="0" y="0" width="728" height="82" rx="18" fill="#FFFFFF" fill-opacity="0.92" stroke="#E2E8F0" stroke-width="1.5"/>
    <text x="24" y="31" font-family="ui-sans-serif, system-ui, -apple-system, sans-serif" font-size="14" font-weight="700" letter-spacing="1.2" fill="${palette.accent}">
      ${safeBrand} · ${safeCat}
    </text>
    <text x="24" y="61" font-family="ui-sans-serif, system-ui, -apple-system, sans-serif" font-size="22" font-weight="700" fill="#0F172A">
      ${safeTitle}
    </text>
  </g>
</svg>`;
}

const IMAGE_CACHE_DIR = path.resolve(process.cwd(), '.savvycart-image-cache');
const STUDIO_IMAGES_DIR = path.resolve(process.cwd(), 'src/assets/images');

const SHAPE_TO_REAL_JPG: Record<ProductShape, string> = {
  phone: 'product_iphone_15_1796299539347.jpg',
  laptop: 'product_macbook_air_1796299539132.jpg',
  earbuds: 'product_anc_earbuds_1796299541404.jpg',
  headphones: 'product_anc_headphones_1795103133922.jpg',
  shoes: 'product_running_shoes_1796299540412.jpg',
  apparel: 'product_fleece_hoodie_1796300760606.jpg',
  backpack: 'product_laptop_backpack_1796300761426.jpg',
  watch: 'product_smartwatch_pro_1795103136223.jpg',
  speaker: 'product_bluetooth_speaker_1795103134162.jpg',
  appliance: 'product_air_fryer_1796299539950.jpg',
  skincare: 'product_sunscreen_bottle_1796299541769.jpg',
  trimmer: 'product_beard_trimmer_1796300761229.jpg',
  grocery: 'product_dairy_butter_1796300762087.jpg',
  keyboard: 'product_mech_keyboard_1795103134721.jpg',
  display: 'product_ereader_tablet_1795103134827.jpg',
  generic: 'product_smartwatch_pro_1795103136223.jpg',
};

function readFallbackRealPhoto(
  name: string,
  brand: string,
  category: string
): { buffer: Buffer; mimeType: string } {
  const shape = detectShape(name, category);
  const jpgName = SHAPE_TO_REAL_JPG[shape] ?? SHAPE_TO_REAL_JPG.generic;
  const jpgPath = path.join(STUDIO_IMAGES_DIR, jpgName);
  try {
    if (fs.existsSync(jpgPath)) {
      return { buffer: fs.readFileSync(jpgPath), mimeType: 'image/jpeg' };
    }
  } catch {
    // Fall through to SVG if file unavailable
  }
  const svg = renderProductStudioSvg(name, brand, category);
  return { buffer: Buffer.from(svg, 'utf-8'), mimeType: 'image/svg+xml; charset=utf-8' };
}

const inFlightImages = new Map<string, Promise<{ buffer: Buffer; mimeType: string }>>();
let activeImageJobs = 0;
const imageJobWaiters: Array<() => void> = [];

async function withImageConcurrency<T>(fn: () => Promise<T>): Promise<T> {
  if (activeImageJobs >= 6) {
    await new Promise<void>((resolve) => imageJobWaiters.push(resolve));
  }
  activeImageJobs += 1;
  try {
    return await fn();
  } finally {
    activeImageJobs -= 1;
    const next = imageJobWaiters.shift();
    if (next) next();
  }
}

function getCacheKey(name: string, brand: string, category: string): string {
  return crypto
    .createHash('sha1')
    .update(`${brand.trim().toLowerCase()}|${name.trim().toLowerCase()}|${category.trim().toLowerCase()}`)
    .digest('hex')
    .slice(0, 20);
}

function readCachedImage(key: string): { buffer: Buffer; mimeType: string } | null {
  try {
    const candidates: Array<{ ext: string; mime: string }> = [
      { ext: 'jpg', mime: 'image/jpeg' },
      { ext: 'png', mime: 'image/png' },
      { ext: 'webp', mime: 'image/webp' },
      { ext: 'avif', mime: 'image/avif' },
    ];
    for (const c of candidates) {
      const p = path.join(IMAGE_CACHE_DIR, `${key}.${c.ext}`);
      if (fs.existsSync(p)) {
        return { buffer: fs.readFileSync(p), mimeType: c.mime };
      }
    }
  } catch {
    // Ignore cache read error
  }
  return null;
}

function writeCachedImage(key: string, buffer: Buffer, mimeType: string): void {
  try {
    if (!fs.existsSync(IMAGE_CACHE_DIR)) {
      fs.mkdirSync(IMAGE_CACHE_DIR, { recursive: true });
    }
    const ext = mimeType.includes('png')
      ? 'png'
      : mimeType.includes('webp')
        ? 'webp'
        : mimeType.includes('avif')
          ? 'avif'
          : 'jpg';
    fs.writeFileSync(path.join(IMAGE_CACHE_DIR, `${key}.${ext}`), buffer);
  } catch {
    // Non-fatal in read-only environments
  }
}

const BLOCKED_STOCK_HOSTS =
  /(shutterstock|istockphoto|alamy|dreamstime|123rf|gettyimages|depositphotos|vecteezy|freepik|pinterest|ytimg\.com)/i;

const PREFERRED_RETAIL_HOSTS =
  /(amazon\.com|ssl-images-amazon|media-amazon|rukminim|flipkart|boat-lifestyle|static\.nike|images\.puma|zeptonow|blinkit|bigbasket|croma|jiomart|myntra|bbystatic|shopify|cdn\.shop|apple\.com|samsung\.com)/i;

async function fetchBingRealImageCandidates(query: string): Promise<string[]> {
  const searchUrl = `https://www.bing.com/images/search?q=${encodeURIComponent(query)}&form=HDRSC2&first=1`;
  const html = await fetch(searchUrl, {
    signal: AbortSignal.timeout(4500),
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
      'Accept-Language': 'en-IN,en;q=0.9',
    },
  }).then((r) => r.text());

  const urls: string[] = [];
  for (const m of html.matchAll(/&quot;murl&quot;:&quot;(https?:\/\/[^&]+?)&quot;/g)) {
    urls.push(m[1]);
  }
  if (urls.length === 0) {
    for (const m of html.matchAll(/"murl":"(https?:\/\/[^"]+?)"/g)) {
      urls.push(m[1]);
    }
  }

  const clean = Array.from(new Set(urls)).filter(
    (u) => !BLOCKED_STOCK_HOSTS.test(u) && !u.toLowerCase().endsWith('.svg')
  );

  // Put verified retail & official brand CDNs first so cards show clean e-commerce product shots
  clean.sort((a, b) => {
    const aPref = PREFERRED_RETAIL_HOSTS.test(a) ? 0 : 1;
    const bPref = PREFERRED_RETAIL_HOSTS.test(b) ? 0 : 1;
    return aPref - bPref;
  });

  return clean.slice(0, 7);
}

export async function resolveRealProductImage(
  rawName: string,
  rawBrand: string,
  rawCategory: string
): Promise<{ buffer: Buffer; mimeType: string; source: 'cache' | 'web' | 'fallback' }> {
  const name = (rawName || 'Featured Product').trim();
  const brand = (rawBrand || 'India Store').trim();
  const category = (rawCategory || 'Retail').trim();
  const key = getCacheKey(name, brand, category);

  const cached = readCachedImage(key);
  if (cached) return { ...cached, source: 'cache' };

  const existingPromise = inFlightImages.get(key);
  if (existingPromise) {
    const res = await existingPromise;
    return { ...res, source: 'web' };
  }

  const task = withImageConcurrency(async () => {
    const freshCached = readCachedImage(key);
    if (freshCached) return freshCached;

    const searchQuery = name.toLowerCase().includes(brand.toLowerCase())
      ? `${name} product`
      : `${brand} ${name} product`;

    try {
      const candidates = await fetchBingRealImageCandidates(searchQuery);
      for (const candidateUrl of candidates) {
        try {
          const res = await fetch(candidateUrl, {
            signal: AbortSignal.timeout(3800),
            headers: {
              'User-Agent':
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
              Accept: 'image/webp,image/png,image/jpeg,image/*;q=0.8',
            },
          });
          const ct = (res.headers.get('content-type') || '').toLowerCase();
          if (!res.ok || !ct.startsWith('image/') || ct.includes('svg') || ct.includes('gif')) {
            continue;
          }
          const arrayBuf = await res.arrayBuffer();
          if (arrayBuf.byteLength < 5000 || arrayBuf.byteLength > 6_000_000) {
            continue;
          }
          const buffer = Buffer.from(arrayBuf);
          const cleanMime = ct.split(';')[0].trim() || 'image/jpeg';
          writeCachedImage(key, buffer, cleanMime);
          return { buffer, mimeType: cleanMime };
        } catch {
          // Try next candidate URL
        }
      }
    } catch {
      // Fall through to local studio JPG fallback if web lookup unreachable
    }

    return readFallbackRealPhoto(name, brand, category);
  }).finally(() => {
    inFlightImages.delete(key);
  });

  inFlightImages.set(key, task);
  const resolved = await task;
  return { ...resolved, source: readCachedImage(key) ? 'web' : 'fallback' };
}

export function prewarmProductImages(
  items: Array<{ name: string; brand: string; category: string }>
): void {
  if (items.length === 0) return;
  for (const item of items.slice(0, 12)) {
    void resolveRealProductImage(item.name, item.brand, item.category).catch(() => {});
  }
}
