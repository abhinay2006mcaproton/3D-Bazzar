import type { Product } from '../types/store';

// Generates crisp, photorealistic, authentic Indian supermarket packaging SVG artwork
// Self-contained data URI: Zero network latency, zero CORS issues, 100% offline support.

interface VisualDetails {
  brandBg: string;
  brandText: string;
  accentColor: string;
  bannerGradient: [string, string];
  illustrationSvg: string;
  badgeText?: string;
  vegType: 'veg' | 'non-veg';
}

function getProductVisualDetails(product: Product): VisualDetails {
  const pId = product.id;
  const name = product.name.toLowerCase();
  const brand = product.brand.toLowerCase();

  // 1. AASHIRVAAD ATTA
  if (pId === 'prod_1' || name.includes('atta')) {
    return {
      brandBg: '#991b1b',
      brandText: '#fef08a',
      accentColor: '#d97706',
      bannerGradient: ['#b91c1c', '#7f1d1d'],
      badgeText: '100% MP SHUDH',
      vegType: 'veg',
      illustrationSvg: `
        <defs>
          <linearGradient id="wheatGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#fef08a" />
            <stop offset="100%" stop-color="#b45309" />
          </linearGradient>
        </defs>
        <!-- Golden Wheat Sheaf -->
        <g transform="translate(150, 185)">
          <path d="M-15,35 Q0,-35 15,35 Z" fill="url(#wheatGrad)" stroke="#78350f" stroke-width="2"/>
          <path d="M-35,25 Q-15,-20 -5,30 Z" fill="url(#wheatGrad)" stroke="#78350f" stroke-width="2"/>
          <path d="M5,30 Q15,-20 35,25 Z" fill="url(#wheatGrad)" stroke="#78350f" stroke-width="2"/>
          <circle cx="0" cy="5" r="14" fill="#fbbf24" stroke="#78350f" stroke-width="2" />
          <path d="M-2, -5 L2, 15 M-10, 5 L10, 5" stroke="#78350f" stroke-width="2" />
        </g>
        <!-- Warm Soft Puffed Roti in Basket -->
        <ellipse cx="150" cy="235" rx="58" ry="18" fill="#d97706" opacity="0.4" />
        <ellipse cx="150" cy="225" rx="55" ry="16" fill="#fde68a" stroke="#d97706" stroke-width="3" />
        <ellipse cx="135" cy="222" rx="12" ry="5" fill="#f59e0b" opacity="0.6" />
        <ellipse cx="165" cy="226" rx="8" ry="4" fill="#d97706" opacity="0.7" />
        <text x="150" y="255" text-anchor="middle" font-size="12" font-weight="900" fill="#78350f" letter-spacing="1">CHAKKI FRESH TASTE</text>
      `
    };
  }

  // 2. FORTUNE SUNFLOWER OIL / COOKING OIL
  if (pId === 'prod_2' || pId === 'prod_36' || name.includes('oil')) {
    const isMustard = name.includes('mustard') || pId === 'prod_13';
    return {
      brandBg: isMustard ? '#854d0e' : '#eab308',
      brandText: '#ffffff',
      accentColor: isMustard ? '#ca8a04' : '#15803d',
      bannerGradient: isMustard ? ['#713f12', '#a16207'] : ['#ca8a04', '#eab308'],
      badgeText: isMustard ? 'KACHI GHANI' : 'LIGHT & HEALTHY',
      vegType: 'veg',
      illustrationSvg: `
        <!-- Sunflower Bloom with Golden Oil Drop -->
        <g transform="translate(150, 195)">
          <circle cx="0" cy="0" r="42" fill="#facc15" stroke="#ca8a04" stroke-width="3"/>
          ${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(
            (deg) => `<ellipse cx="${Math.cos((deg * Math.PI) / 180) * 44}" cy="${Math.sin((deg * Math.PI) / 180) * 44}" rx="14" ry="7" transform="rotate(${deg} ${Math.cos((deg * Math.PI) / 180) * 44} ${Math.sin((deg * Math.PI) / 180) * 44})" fill="#f59e0b"/>`
          ).join('')}
          <circle cx="0" cy="0" r="24" fill="#78350f" />
          <!-- Sparkling Pure Oil Drop -->
          <path d="M0,-16 C10,-2 14,8 14,14 C14,22 8,28 0,28 C-8,28 -14,22 -14,14 C-14,8 -10,-2 0,-16 Z" fill="#fef08a" opacity="0.9" stroke="#ffffff" stroke-width="2"/>
          <circle cx="-4" cy="10" r="3" fill="#ffffff" />
        </g>
        <text x="150" y="260" text-anchor="middle" font-size="12" font-weight="900" fill="#713f12">TRIPLE REFINED PURITY</text>
      `
    };
  }

  // 3. TATA SAMPANN DAL & PULSES
  if (pId === 'prod_3' || pId === 'prod_34' || name.includes('dal')) {
    return {
      brandBg: '#b45309',
      brandText: '#ffffff',
      accentColor: '#16a34a',
      bannerGradient: ['#b45309', '#78350f'],
      badgeText: 'UNPOLISHED DAL',
      vegType: 'veg',
      illustrationSvg: `
        <!-- Overflowing Bowl of Rich Golden Lentils -->
        <g transform="translate(150, 205)">
          <!-- Wooden/Clay Handi -->
          <ellipse cx="0" cy="30" rx="55" ry="12" fill="#451a03" />
          <path d="M-52,5 Q0,45 52,5 Q55,-15 48,-20 Q0,-15 -48,-20 Q-55,-15 -52,5 Z" fill="#9a3412" stroke="#451a03" stroke-width="3" />
          <!-- Golden Dal Grains -->
          <ellipse cx="0" cy="-14" rx="46" ry="16" fill="#facc15" stroke="#ca8a04" stroke-width="2" />
          ${Array.from({ length: 24 }).map((_, i) => {
            const rx = (i % 8 - 3.5) * 11;
            const ry = -14 + (Math.floor(i / 8) - 1) * 7;
            return `<circle cx="${rx}" cy="${ry}" r="4" fill="#f59e0b" stroke="#b45309" stroke-width="1"/>`;
          }).join('')}
          <!-- Sanjeev Kapoor Signature Quality Seal -->
          <circle cx="42" cy="-28" r="15" fill="#15803d" stroke="#ffffff" stroke-width="2" />
          <text x="42" y="-24" text-anchor="middle" font-size="9" font-weight="900" fill="#ffffff">CHEF</text>
        </g>
        <text x="150" y="260" text-anchor="middle" font-size="11" font-weight="900" fill="#451a03">RICH NATURAL PROTEIN</text>
      `
    };
  }

  // 4. INDIA GATE BASMATI RICE
  if (pId === 'prod_4' || name.includes('rice') || name.includes('basmati')) {
    return {
      brandBg: '#064e3b',
      brandText: '#fef08a',
      accentColor: '#d97706',
      bannerGradient: ['#065f46', '#022c22'],
      badgeText: 'AGED 2 YEARS',
      vegType: 'veg',
      illustrationSvg: `
        <!-- India Gate Arch Silhouette with Extra Long Slender Grains -->
        <g transform="translate(150, 185)">
          <!-- Monument Arch -->
          <rect x="-30" y="-35" width="60" height="45" fill="#fef08a" opacity="0.3" rx="4" />
          <path d="M-22,10 L-22,-30 L22,-30 L22,10 L14,10 L14,-15 C14,-22 -14,-22 -14,-15 L-14,10 Z" fill="#fef08a" />
          <!-- Slender Pristine Basmati Grains -->
          ${[-30, -18, -6, 6, 18, 30].map(
            (gx, i) => `<ellipse cx="${gx}" cy="${25 + (i % 2) * 5}" rx="14" ry="4" transform="rotate(${i * 15 - 35} ${gx} ${25 + (i % 2) * 5})" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>`
          ).join('')}
        </g>
        <!-- Golden Aroma Swirls -->
        <path d="M115,140 Q130,125 125,115" stroke="#fef08a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <path d="M150,135 Q165,120 160,110" stroke="#fef08a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <path d="M185,140 Q170,125 175,115" stroke="#fef08a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <text x="150" y="255" text-anchor="middle" font-size="12" font-weight="900" fill="#fef08a" letter-spacing="1">FEAST ROZZANA AROMA</text>
      `
    };
  }

  // 5. TATA TEA GOLD / CHAI
  if (pId === 'prod_5' || name.includes('tea') || name.includes('chai')) {
    return {
      brandBg: '#1c1917',
      brandText: '#facc15',
      accentColor: '#ca8a04',
      bannerGradient: ['#292524', '#0c0a09'],
      badgeText: 'GOLDEN LEAF BLEND',
      vegType: 'veg',
      illustrationSvg: `
        <!-- Steaming Glass of Kadak Desi Chai with Green Tea Leaves -->
        <g transform="translate(150, 195)">
          <!-- Glass Cutting Chai -->
          <ellipse cx="0" cy="35" rx="28" ry="8" fill="#44403c" />
          <path d="M-25,-15 L-18,32 Q0,38 18,32 L25,-15 Z" fill="#92400e" stroke="#facc15" stroke-width="2" />
          <ellipse cx="0" cy="-15" rx="25" ry="8" fill="#b45309" stroke="#facc15" stroke-width="2" />
          <!-- Foam/Cream Layer -->
          <ellipse cx="0" cy="-15" rx="21" ry="5" fill="#d97706" />
          <!-- Rising Steam Waves -->
          <path d="M-8,-25 Q-14,-40 -6,-52" stroke="#facc15" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.8"/>
          <path d="M8,-25 Q2,-40 10,-52" stroke="#facc15" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.8"/>
          <!-- Tea Leaf Twig -->
          <path d="M26,10 Q45,-5 42,-22 Q28,-14 26,10 Z" fill="#15803d" stroke="#14532d" stroke-width="1.5" />
          <path d="M30,12 Q45,28 50,14 Q38,10 30,12 Z" fill="#22c55e" stroke="#15803d" stroke-width="1.5" />
        </g>
        <text x="150" y="258" text-anchor="middle" font-size="12" font-weight="900" fill="#facc15" letter-spacing="1">15% LONG LEAVES</text>
      `
    };
  }

  // 6. BRU INSTANT COFFEE
  if (pId === 'prod_6' || name.includes('coffee') || brand.includes('bru')) {
    return {
      brandBg: '#3b1706',
      brandText: '#ffffff',
      accentColor: '#f59e0b',
      bannerGradient: ['#451a03', '#1c0a00'],
      badgeText: 'AROMA LOCKED',
      vegType: 'veg',
      illustrationSvg: `
        <!-- Glass Jar of Coffee with Roasted Beans -->
        <g transform="translate(150, 195)">
          <!-- Ceramic Mug with Frothy Coffee -->
          <path d="M-28,-10 L-20,30 Q0,38 20,30 L28,-10 Z" fill="#78350f" stroke="#ffffff" stroke-width="3" />
          <path d="M26,0 C38,0 38,20 22,22" fill="none" stroke="#ffffff" stroke-width="3" />
          <ellipse cx="0" cy="-10" rx="28" ry="10" fill="#451a03" />
          <ellipse cx="0" cy="-10" rx="22" ry="7" fill="#b45309" />
          <!-- Roasted Coffee Beans -->
          <g transform="translate(-25, 34) rotate(-20)">
            <ellipse cx="0" cy="0" rx="10" ry="7" fill="#291206" />
            <path d="M-7,-1 Q0,4 7,1" stroke="#ca8a04" stroke-width="1.5" fill="none"/>
          </g>
          <g transform="translate(26, 36) rotate(25)">
            <ellipse cx="0" cy="0" rx="10" ry="7" fill="#291206" />
            <path d="M-7,-1 Q0,4 7,1" stroke="#ca8a04" stroke-width="1.5" fill="none"/>
          </g>
        </g>
        <text x="150" y="258" text-anchor="middle" font-size="12" font-weight="900" fill="#fef08a">PLANTATION ROAST</text>
      `
    };
  }

  // 7. PARLE-G BISCUITS
  if (pId === 'prod_7' || brand.includes('parle')) {
    return {
      brandBg: '#f59e0b',
      brandText: '#b91c1c',
      accentColor: '#b91c1c',
      bannerGradient: ['#fbbf24', '#f59e0b'],
      badgeText: 'THE ORIGINAL GLUCOSE',
      vegType: 'veg',
      illustrationSvg: `
        <!-- Nostalgic Parle-G Biscuit with Embossed G -->
        <g transform="translate(150, 195)">
          <!-- Biscuit Stack -->
          <rect x="-48" y="-20" width="96" height="58" rx="6" fill="#fcd34d" stroke="#b45309" stroke-width="3" />
          <!-- Edge Perforations -->
          ${[-38, -20, 0, 20, 38].map(
            (bx) => `<circle cx="${bx}" cy="-13" r="2.5" fill="#b45309"/> <circle cx="${bx}" cy="31" r="2.5" fill="#b45309"/>`
          ).join('')}
          <!-- Embossed 'G' Center -->
          <rect x="-24" y="-7" width="48" height="32" rx="4" fill="#fef08a" stroke="#b45309" stroke-width="2" />
          <text x="0" y="16" text-anchor="middle" font-size="24" font-weight="900" fill="#b91c1c" font-family="serif">G</text>
          <text x="0" y="36" text-anchor="middle" font-size="8" font-weight="900" fill="#78350f">FOR GENIUS</text>
        </g>
        <text x="150" y="260" text-anchor="middle" font-size="11" font-weight="900" fill="#78350f">INDIA'S FAVORITE CHAI SNACK</text>
      `
    };
  }

  // 8. BRITANNIA GOOD DAY
  if (pId === 'prod_8' || brand.includes('britannia') || name.includes('good day')) {
    return {
      brandBg: '#0284c7',
      brandText: '#fef08a',
      accentColor: '#f59e0b',
      bannerGradient: ['#0369a1', '#075985'],
      badgeText: 'CASHEW & BUTTER',
      vegType: 'veg',
      illustrationSvg: `
        <!-- Smiling Cookie with Cashew Nuts -->
        <g transform="translate(150, 195)">
          <circle cx="0" cy="0" r="42" fill="#fbbf24" stroke="#d97706" stroke-width="3" />
          <!-- Cookie Smiling Curve -->
          <path d="M-22,12 Q0,32 22,12" stroke="#b45309" stroke-width="4" stroke-linecap="round" fill="none" />
          <!-- Crisp Cashew Nut Slices -->
          <path d="M-18,-15 C-26,-22 -10,-32 0,-20 C2,-12 -12,-8 -18,-15 Z" fill="#fef08a" stroke="#b45309" stroke-width="1.5" />
          <path d="M12,-8 C18,-18 32,-10 26,0 C20,6 8,0 12,-8 Z" fill="#fef08a" stroke="#b45309" stroke-width="1.5" />
        </g>
        <text x="150" y="258" text-anchor="middle" font-size="12" font-weight="900" fill="#0369a1">HAR COOKIE MEIN SMILE</text>
      `
    };
  }

  // 9. HALDIRAM'S BHUJIA & NAMKEEN
  if (pId === 'prod_9' || pId === 'prod_47' || brand.includes('haldiram')) {
    return {
      brandBg: '#991b1b',
      brandText: '#fef08a',
      accentColor: '#facc15',
      bannerGradient: ['#b91c1c', '#7f1d1d'],
      badgeText: 'ROYAL TASTE',
      vegType: 'veg',
      illustrationSvg: `
        <!-- Crispy Golden Sev Strands on Silver Platter -->
        <g transform="translate(150, 200)">
          <!-- Royal Oval Dish -->
          <ellipse cx="0" cy="20" rx="54" ry="14" fill="#cbd5e1" stroke="#94a3b8" stroke-width="2" />
          <!-- Tangled Golden Sev Strands -->
          <ellipse cx="0" cy="5" rx="46" ry="18" fill="#f59e0b" />
          ${[-30, -18, -6, 6, 18, 30].map(
            (sx) => `<path d="M${sx},${10 + (sx % 7)} Q${sx + 8},-10 ${sx - 4},-20" stroke="#fef08a" stroke-width="2.5" fill="none"/>`
          ).join('')}
          <circle cx="0" cy="-6" r="6" fill="#15803d" />
          <text x="0" y="-3" text-anchor="middle" font-size="8" fill="#ffffff" font-weight="900">MINT</text>
        </g>
        <text x="150" y="258" text-anchor="middle" font-size="11" font-weight="900" fill="#7f1d1d">CRUNCHY BIKANERI SPICE</text>
      `
    };
  }

  // 10. MAGGI 2-MINUTE NOODLES
  if (pId === 'prod_10' || name.includes('maggi') || name.includes('noodles')) {
    return {
      brandBg: '#eab308',
      brandText: '#dc2626',
      accentColor: '#dc2626',
      bannerGradient: ['#facc15', '#eab308'],
      badgeText: '2-MINUTE TASTEMAKER',
      vegType: 'veg',
      illustrationSvg: `
        <!-- Red Bowl of Steaming Noodles with Fork -->
        <g transform="translate(150, 200)">
          <!-- Red Bowl -->
          <path d="M-45,-5 L-32,32 Q0,42 32,32 L45,-5 Z" fill="#dc2626" stroke="#991b1b" stroke-width="3"/>
          <ellipse cx="0" cy="-5" rx="45" ry="14" fill="#fef08a" stroke="#ca8a04" stroke-width="2"/>
          <!-- Yellow Curly Noodles -->
          <path d="M-30,-5 Q-20,-18 -10,-6 Q0,-18 10,-6 Q20,-18 30,-5" stroke="#f59e0b" stroke-width="3.5" fill="none"/>
          <path d="M-22,0 Q-12,-10 0,0 Q12,-10 22,0" stroke="#d97706" stroke-width="3" fill="none"/>
          <!-- Green Peas & Carrots -->
          <circle cx="-16" cy="-4" r="4" fill="#16a34a"/>
          <circle cx="14" cy="-3" r="4" fill="#16a34a"/>
          <rect x="0" y="-6" width="6" height="6" fill="#ea580c" rx="1"/>
          <!-- Fork with lifted noodles -->
          <path d="M8,-5 L15,-40" stroke="#cbd5e1" stroke-width="3"/>
          <path d="M10,-40 L20,-40 L18,-25 L12,-25 Z" fill="#cbd5e1"/>
        </g>
        <text x="150" y="258" text-anchor="middle" font-size="12" font-weight="900" fill="#991b1b">KUCH ACHHA PAK RAHA HAI</text>
      `
    };
  }

  // 16 & 17: AMUL MILK & BUTTER & DAIRY
  if (pId === 'prod_16' || pId === 'prod_17' || pId === 'prod_18' || brand.includes('amul') || name.includes('butter') || name.includes('milk') || name.includes('paneer')) {
    const isButter = name.includes('butter') || pId === 'prod_17';
    return {
      brandBg: isButter ? '#fef08a' : '#0284c7',
      brandText: isButter ? '#b91c1c' : '#ffffff',
      accentColor: isButter ? '#b91c1c' : '#38bdf8',
      bannerGradient: isButter ? ['#facc15', '#fef08a'] : ['#0284c7', '#0369a1'],
      badgeText: isButter ? 'UTTERLY BUTTERLY' : 'TASTE OF INDIA',
      vegType: 'veg',
      illustrationSvg: isButter ? `
        <!-- Pure Golden Butter Slab with Knife Swirl -->
        <g transform="translate(150, 195)">
          <!-- Toast Base -->
          <rect x="-44" y="10" width="88" height="28" rx="5" fill="#d97706" stroke="#92400e" stroke-width="2" />
          <rect x="-40" y="8" width="80" height="24" rx="4" fill="#fde68a" />
          <!-- Golden Melting Butter Slab -->
          <polygon points="-24,-10 24,-10 32,8 -16,8" fill="#fde047" stroke="#ca8a04" stroke-width="2" />
          <polygon points="-24,-10 -16,8 -16,14 -24,-4" fill="#eab308" />
          <!-- Melting Butter Drips -->
          <circle cx="2" cy="18" r="4" fill="#facc15" />
          <circle cx="20" cy="16" r="3" fill="#facc15" />
        </g>
        <text x="150" y="258" text-anchor="middle" font-size="12" font-weight="900" fill="#991b1b">AMUL BUTTER DELICIOUS</text>
      ` : `
        <!-- Fresh Pure Milk Splash & Bottle -->
        <g transform="translate(150, 195)">
          <!-- Splash Silhouette -->
          <path d="M-35,30 Q-40,10 -25,-10 Q-15,-25 0,-15 Q15,-30 25,-10 Q40,10 35,30 Z" fill="#ffffff" stroke="#93c5fd" stroke-width="2" />
          <circle cx="-15" cy="-35" r="5" fill="#ffffff" />
          <circle cx="18" cy="-38" r="4" fill="#ffffff" />
          <!-- Dairy Pure Drop -->
          <circle cx="0" cy="10" r="14" fill="#60a5fa" />
          <text x="0" y="15" text-anchor="middle" font-size="14" font-weight="900" fill="#ffffff">100%</text>
        </g>
        <text x="150" y="258" text-anchor="middle" font-size="12" font-weight="900" fill="#ffffff">PASTEURISED FRESHNESS</text>
      `
    };
  }

  // 20 & 52: SURF EXCEL / ARIEL / DETERGENT
  if (pId === 'prod_20' || pId === 'prod_52' || name.includes('detergent') || brand.includes('surf')) {
    return {
      brandBg: '#0284c7',
      brandText: '#ffffff',
      accentColor: '#e11d48',
      bannerGradient: ['#e11d48', '#0284c7'],
      badgeText: 'MATIC STAIN REMOVAL',
      vegType: 'veg',
      illustrationSvg: `
        <!-- High-Speed Washing Splash & Clean Bubbles -->
        <g transform="translate(150, 195)">
          <circle cx="0" cy="5" r="44" fill="#38bdf8" opacity="0.3" />
          <!-- Dynamic Wash Swirl -->
          <path d="M-30,-20 C0,-45 40,-10 25,20 C10,40 -35,30 -25,-5" stroke="#ffffff" stroke-width="5" fill="none" stroke-linecap="round"/>
          <!-- Effervescent Soap Bubbles -->
          <circle cx="-18" cy="-12" r="8" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.5" />
          <circle cx="16" cy="-16" r="11" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.5" />
          <circle cx="6" cy="18" r="7" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1.5" />
          <!-- Clean Sparkle Star -->
          <path d="M0,-8 L2,-2 L8,0 L2,2 L0,8 L-2,2 L-8,0 L-2,-2 Z" fill="#ffffff" transform="scale(2)"/>
        </g>
        <text x="150" y="258" text-anchor="middle" font-size="12" font-weight="900" fill="#ffffff">1 STROKE TOUGH STAIN</text>
      `
    };
  }

  // 21, 22, 23: VIM GEL / HARPIC / LIZOL
  if (pId === 'prod_21' || pId === 'prod_22' || pId === 'prod_23' || pId === 'prod_60' || name.includes('cleaner') || name.includes('vim')) {
    const isVim = name.includes('vim') || pId === 'prod_21';
    return {
      brandBg: isVim ? '#15803d' : '#1e3a8a',
      brandText: '#fef08a',
      accentColor: isVim ? '#facc15' : '#ef4444',
      bannerGradient: isVim ? ['#16a34a', '#15803d'] : ['#1d4ed8', '#1e3a8a'],
      badgeText: isVim ? '100 LEMONS POWER' : 'KILLS 99.9% GERMS',
      vegType: 'veg',
      illustrationSvg: `
        <!-- Sliced Juicy Lemon & Sparkling Clean Plate -->
        <g transform="translate(150, 195)">
          <!-- Sparkling White Plate -->
          <circle cx="0" cy="0" r="42" fill="#ffffff" stroke="#93c5fd" stroke-width="3" />
          <!-- Cut Fresh Citrus Slice -->
          <circle cx="-5" cy="5" r="26" fill="#facc15" stroke="#ca8a04" stroke-width="2" />
          ${[0, 60, 120, 180, 240, 300].map(
            (deg) => `<polygon points="-5,5 ${-5 + Math.cos((deg * Math.PI)/180) * 20},${5 + Math.sin((deg * Math.PI)/180) * 20} ${-5 + Math.cos(((deg + 45) * Math.PI)/180) * 20},${5 + Math.sin(((deg + 45) * Math.PI)/180) * 20}" fill="#fef08a" stroke="#ca8a04" stroke-width="1"/>`
          ).join('')}
          <!-- Bright Sparkle Star -->
          <polygon points="24,-15 28,-7 36,-5 28,-3 24,5 20,-3 12,-5 20,-7" fill="#38bdf8"/>
        </g>
        <text x="150" y="258" text-anchor="middle" font-size="12" font-weight="900" fill="#fef08a">MAX DEGREASING SHINE</text>
      `
    };
  }

  // 24, 25, 26: DETTOL / COLGATE / HEAD & SHOULDERS
  if (pId === 'prod_24' || pId === 'prod_25' || pId === 'prod_26' || brand.includes('dettol') || brand.includes('colgate') || name.includes('shampoo') || name.includes('soap')) {
    const isDettol = name.includes('dettol') || pId === 'prod_24';
    return {
      brandBg: isDettol ? '#15803d' : '#0369a1',
      brandText: '#ffffff',
      accentColor: isDettol ? '#22c55e' : '#38bdf8',
      bannerGradient: isDettol ? ['#16a34a', '#14532d'] : ['#0284c7', '#075985'],
      badgeText: isDettol ? '100% GERM PROTECTION' : 'CLINICALLY PROVEN',
      vegType: 'veg',
      illustrationSvg: `
        <!-- Medical Cross Shield of Protection -->
        <g transform="translate(150, 195)">
          <!-- Heraldic Protective Shield -->
          <path d="M0,-35 L32,-15 C32,20 18,35 0,44 C-18,35 -32,20 -32,-15 Z" fill="#ffffff" stroke="#16a34a" stroke-width="3"/>
          <path d="M0,-30 L28,-12 C28,18 16,30 0,38 C-16,30 -28,18 -28,-12 Z" fill="#15803d" />
          <!-- Clean Medical White Cross / Sword -->
          <rect x="-6" y="-18" width="12" height="36" fill="#ffffff" rx="2" />
          <rect x="-18" y="-6" width="36" height="12" fill="#ffffff" rx="2" />
        </g>
        <text x="150" y="258" text-anchor="middle" font-size="12" font-weight="900" fill="#ffffff">BE 100% SURE</text>
      `
    };
  }

  // 28, 29, 30, 31, 32, 53, 54: FRESH FARM PRODUCE (FRUITS & VEGETABLES)
  if (product.category.includes('Fruit') || pId === 'prod_28' || pId === 'prod_29' || pId === 'prod_30' || pId === 'prod_31' || pId === 'prod_32' || pId === 'prod_53' || pId === 'prod_54') {
    const isApple = name.includes('apple') || pId === 'prod_28';
    const isMango = name.includes('mango') || pId === 'prod_53';
    const isTomato = name.includes('tomato') || pId === 'prod_32';
    const isBanana = name.includes('banana') || pId === 'prod_29';
    return {
      brandBg: isApple || isTomato ? '#991b1b' : isMango || isBanana ? '#ca8a04' : '#15803d',
      brandText: '#ffffff',
      accentColor: '#84cc16',
      bannerGradient: ['#16a34a', '#14532d'],
      badgeText: 'FARM FRESH TODAY',
      vegType: 'veg',
      illustrationSvg: `
        <!-- Hand-Picked Farm Fresh Fruit with Dew Drop & Leaf -->
        <g transform="translate(150, 195)">
          <!-- Wood Texture Basket Tray -->
          <ellipse cx="0" cy="30" rx="52" ry="12" fill="#78350f" opacity="0.4" />
          ${isApple ? `
            <!-- Glossy Red Apple -->
            <path d="M0,-15 C-25,-32 -42,-5 -35,20 C-28,40 0,38 0,38 C0,38 28,40 35,20 C42,-5 25,-32 0,-15 Z" fill="#dc2626" stroke="#991b1b" stroke-width="2"/>
            <path d="M-8,-16 Q-2,-30 4,-38" stroke="#78350f" stroke-width="3" fill="none"/>
            <ellipse cx="12" cy="-32" rx="10" ry="5" transform="rotate(-30 12 -32)" fill="#22c55e" stroke="#15803d"/>
            <!-- Dew Highlight -->
            <ellipse cx="-16" cy="5" rx="5" ry="10" transform="rotate(-20 -16 5)" fill="#fca5a5" opacity="0.8"/>
          ` : isMango ? `
            <!-- Royal Golden Alphonso Mango -->
            <path d="M-15,-28 C-35,-10 -35,20 -10,35 C15,45 35,30 35,10 C35,-15 5,-35 -15,-28 Z" fill="#facc15" stroke="#d97706" stroke-width="2"/>
            <path d="M-15,-28 Q-10,-40 -5,-45" stroke="#78350f" stroke-width="3" fill="none"/>
            <ellipse cx="8" cy="-38" rx="12" ry="6" transform="rotate(-25 8 -38)" fill="#16a34a"/>
            <ellipse cx="-10" cy="5" rx="8" ry="14" fill="#fde047" opacity="0.7"/>
          ` : `
            <!-- Fresh Harvest Veggie Globe -->
            <circle cx="0" cy="5" r="34" fill="${product.imageColor}" stroke="#ffffff" stroke-width="2"/>
            <path d="M0,-28 L0,-40" stroke="#14532d" stroke-width="4"/>
            <ellipse cx="10" cy="-34" rx="8" ry="4" fill="#22c55e"/>
            <ellipse cx="-10" cy="-5" rx="6" ry="10" fill="#ffffff" opacity="0.4"/>
          `}
        </g>
        <text x="150" y="258" text-anchor="middle" font-size="12" font-weight="900" fill="#ffffff">NATURALLY RIPENED</text>
      `
    };
  }

  // 42 & 43: LAY'S & KURKURE POTATO CHIPS / SNACKS
  if (pId === 'prod_42' || pId === 'prod_43' || name.includes('chips') || name.includes('kurkure')) {
    const isKurkure = name.includes('kurkure') || pId === 'prod_43';
    return {
      brandBg: isKurkure ? '#ea580c' : '#0284c7',
      brandText: '#fef08a',
      accentColor: '#facc15',
      bannerGradient: isKurkure ? ['#ea580c', '#c2410c'] : ['#0284c7', '#0369a1'],
      badgeText: isKurkure ? 'MASALA MUNCH' : 'MAGIC MASALA',
      vegType: 'veg',
      illustrationSvg: `
        <!-- Crispy Wavy Potato Chips / Twisted Curled Kurkure -->
        <g transform="translate(150, 195)">
          <ellipse cx="0" cy="25" rx="48" ry="12" fill="#000000" opacity="0.3" />
          <!-- Wavy Crispy Golden Chip -->
          <path d="M-36,-10 Q-15,-32 15,-18 Q40,-5 32,15 Q10,32 -20,20 Q-42,10 -36,-10 Z" fill="#fbbf24" stroke="#d97706" stroke-width="2.5" />
          <!-- Masala Sprinkle Flecks -->
          <circle cx="-12" cy="0" r="2" fill="#dc2626" />
          <circle cx="8" cy="-5" r="2.5" fill="#dc2626" />
          <circle cx="15" cy="10" r="2" fill="#dc2626" />
          <circle cx="-5" cy="12" r="1.5" fill="#15803d" />
        </g>
        <text x="150" y="258" text-anchor="middle" font-size="12" font-weight="900" fill="#fef08a">IRRESISTIBLE SPICE CRUNCH</text>
      `
    };
  }

  // DEFAULT / OTHER PACKAGES
  return {
    brandBg: product.imageColor || '#1e293b',
    brandText: '#ffffff',
    accentColor: '#facc15',
    bannerGradient: [product.imageColor, '#0f172a'],
    badgeText: product.badge || 'PREMIUM QUALITY',
    vegType: 'veg',
    illustrationSvg: `
      <!-- Emblem Seal & Ribbon -->
      <g transform="translate(150, 195)">
        <circle cx="0" cy="0" r="38" fill="${product.imageColor}" stroke="#facc15" stroke-width="3" />
        <circle cx="0" cy="0" r="30" fill="#0f172a" />
        <text x="0" y="8" text-anchor="middle" font-size="28" font-weight="900" fill="#facc15">✓</text>
      </g>
      <text x="150" y="258" text-anchor="middle" font-size="12" font-weight="900" fill="#facc15">GUARANTEED FRESHNESS</text>
    `
  };
}

// Generates an ultra-crisp SVG string for any product
export function generateProductSvg(product: Product): string {
  const vis = getProductVisualDetails(product);

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 380" width="100%" height="100%">
  <defs>
    <!-- Realistic Outer Packaging Gradient with Foil Lighting -->
    <linearGradient id="bodyGrad_${product.id}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${vis.bannerGradient[0]}" />
      <stop offset="50%" stop-color="${vis.bannerGradient[1]}" />
      <stop offset="100%" stop-color="#090d16" />
    </linearGradient>

    <!-- Metallic Shelf Spotlight Sheen -->
    <linearGradient id="sheenGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0" />
      <stop offset="40%" stop-color="#ffffff" stop-opacity="0.25" />
      <stop offset="60%" stop-color="#ffffff" stop-opacity="0.05" />
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
    </linearGradient>

    <!-- Drop Shadow for Embossed Seals -->
    <filter id="pkgShadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#000000" flood-opacity="0.5"/>
    </filter>
  </defs>

  <!-- 1. Packaging Body with Bevelled Edge -->
  <rect x="6" y="6" width="288" height="368" rx="16" fill="url(#bodyGrad_${product.id})" stroke="#334155" stroke-width="2"/>

  <!-- Metallic Gloss Highlight Diagonal Bar -->
  <polygon points="6,6 110,6 22,374 6,374" fill="url(#sheenGrad)" opacity="0.6"/>

  <!-- Top Pouch/Box Heat Seal Crimp Lines -->
  <line x1="16" y1="14" x2="284" y2="14" stroke="#ffffff" stroke-opacity="0.3" stroke-width="2"/>
  <line x1="16" y1="18" x2="284" y2="18" stroke="#ffffff" stroke-opacity="0.15" stroke-width="1.5"/>

  <!-- 2. Header Brand Ribbon -->
  <rect x="12" y="24" width="276" height="58" rx="8" fill="${vis.brandBg}" filter="url(#pkgShadow)"/>
  <text x="150" y="58" text-anchor="middle" font-size="24" font-weight="900" fill="${vis.brandText}" font-family="system-ui, -apple-system, sans-serif" letter-spacing="1.5">
    ${product.brand.toUpperCase()}
  </text>
  <text x="150" y="74" text-anchor="middle" font-size="9" font-weight="800" fill="#ffffff" opacity="0.85" letter-spacing="2">
    ${product.category.toUpperCase()}
  </text>

  <!-- 3. Indian 100% Veg Green Dot Badge (Top Left) -->
  <g transform="translate(24, 88)">
    <rect x="0" y="0" width="22" height="22" fill="#ffffff" stroke="#15803d" stroke-width="2" rx="2"/>
    <circle cx="11" cy="11" r="6" fill="#16a34a"/>
  </g>

  <!-- 4. FSSAI Certification & Quality Seal (Top Right) -->
  <g transform="translate(225, 88)">
    <rect x="0" y="0" width="52" height="22" fill="#ffffff" rx="3" opacity="0.95"/>
    <text x="26" y="15" text-anchor="middle" font-size="10" font-weight="900" fill="#0f172a" letter-spacing="0.5">fssai ✓</text>
  </g>

  <!-- 5. Center Visual Illustration (Authentic product artwork) -->
  <g filter="url(#pkgShadow)">
    ${vis.illustrationSvg}
  </g>

  <!-- 6. Product Name Typography (High legibility) -->
  <g transform="translate(150, 290)">
    <rect x="-136" y="-12" width="272" height="34" rx="6" fill="#0f172a" opacity="0.85"/>
    <text x="0" y="10" text-anchor="middle" font-size="13" font-weight="800" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif">
      ${product.name.length > 32 ? product.name.slice(0, 30) + '...' : product.name}
    </text>
  </g>

  <!-- 7. Bottom Price, Weight & Barcode Footer -->
  <rect x="12" y="322" width="276" height="46" rx="8" fill="#15803d"/>
  
  <!-- Price In Indian Rupees -->
  <text x="26" y="352" font-size="22" font-weight="900" fill="#ffffff" font-family="system-ui, sans-serif">
    ₹${product.price}
  </text>
  ${product.mrp > product.price ? `
    <text x="96" y="350" font-size="12" font-weight="700" fill="#fca5a5" text-decoration="line-through">
      ₹${product.mrp}
    </text>
  ` : ''}

  <!-- Weight -->
  <text x="175" y="350" text-anchor="middle" font-size="11" font-weight="800" fill="#fef08a">
    ${product.weight}
  </text>

  <!-- Mini Real Barcode Strip -->
  <g transform="translate(216, 328)">
    <rect x="0" y="0" width="62" height="34" fill="#ffffff" rx="2"/>
    <rect x="4" y="3" width="2" height="28" fill="#000000"/>
    <rect x="8" y="3" width="3" height="28" fill="#000000"/>
    <rect x="13" y="3" width="1" height="28" fill="#000000"/>
    <rect x="16" y="3" width="4" height="28" fill="#000000"/>
    <rect x="22" y="3" width="2" height="28" fill="#000000"/>
    <rect x="26" y="3" width="1" height="28" fill="#000000"/>
    <rect x="30" y="3" width="3" height="28" fill="#000000"/>
    <rect x="35" y="3" width="2" height="28" fill="#000000"/>
    <rect x="40" y="3" width="4" height="28" fill="#000000"/>
    <rect x="46" y="3" width="1" height="28" fill="#000000"/>
    <rect x="50" y="3" width="3" height="28" fill="#000000"/>
    <rect x="56" y="3" width="2" height="28" fill="#000000"/>
  </g>

  <!-- Special Offer Pill Tag (If exists) -->
  ${product.badge ? `
    <g transform="translate(210, 10)">
      <polygon points="0,0 80,0 72,22 0,22" fill="#ef4444" filter="url(#pkgShadow)"/>
      <text x="36" y="15" text-anchor="middle" font-size="10" font-weight="900" fill="#ffffff">${product.badge}</text>
    </g>
  ` : ''}
</svg>
  `.trim();
}

// Cached Data-URI map for instant performance
const dataUriCache = new Map<string, string>();

export function getProductImageUrl(product: Product): string {
  if (dataUriCache.has(product.id)) {
    return dataUriCache.get(product.id)!;
  }
  const svg = generateProductSvg(product);
  const dataUri = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  dataUriCache.set(product.id, dataUri);
  return dataUri;
}
