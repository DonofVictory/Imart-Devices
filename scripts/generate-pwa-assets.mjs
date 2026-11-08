import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

async function generate() {
  const publicDir = path.resolve('public');

  // Read SVG buffer
  const svgBuffer = fs.readFileSync(path.join(publicDir, 'favicon.svg'));

  // 1. Generate 192x192 icon
  await sharp(svgBuffer)
    .resize(192, 192)
    .png()
    .toFile(path.join(publicDir, 'icon-192x192.png'));
  console.log('Created icon-192x192.png');

  // 2. Generate 512x512 icon
  await sharp(svgBuffer)
    .resize(512, 512)
    .png()
    .toFile(path.join(publicDir, 'icon-512x512.png'));
  console.log('Created icon-512x512.png');

  // 3. Generate 512x512 maskable icon with padding
  const maskableSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
      <rect width="512" height="512" fill="#7A0C2E" />
      <g transform="translate(64, 64) scale(12)">
        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="10" cy="20.5" r="1.5" fill="#FFFFFF" />
        <circle cx="18" cy="20.5" r="1.5" fill="#FFFFFF" />
        <line x1="8.5" y1="9.5" x2="19.5" y2="9.5" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="8.5" y1="13" x2="19.5" y2="13" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
      </g>
    </svg>
  `;
  await sharp(Buffer.from(maskableSvg))
    .resize(512, 512)
    .png()
    .toFile(path.join(publicDir, 'icon-maskable-512x512.png'));
  console.log('Created icon-maskable-512x512.png');

  // 4. Generate Desktop Screenshot (Wide - 1280x720)
  const desktopSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
      <defs>
        <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0B0914" />
          <stop offset="50%" stop-color="#1A0D1E" />
          <stop offset="100%" stop-color="#0B0914" />
        </linearGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#bgGrad)" />
      
      <!-- Top Nav bar -->
      <rect x="0" y="0" width="1280" height="70" fill="#0B0914" opacity="0.9" />
      <rect x="60" y="22" width="160" height="26" rx="6" fill="#7A0C2E" />
      <rect x="850" y="20" width="100" height="30" rx="8" fill="#1E1B2E" />
      <rect x="970" y="20" width="100" height="30" rx="8" fill="#1E1B2E" />
      <rect x="1090" y="18" width="130" height="34" rx="8" fill="#991B3D" />

      <!-- Hero Header -->
      <text x="640" y="190" text-anchor="middle" fill="#991B3D" font-family="sans-serif" font-size="20" font-weight="600" letter-spacing="3">COMPUTER VILLAGE DIRECT TO YOU</text>
      <text x="640" y="250" text-anchor="middle" fill="#FFFFFF" font-family="sans-serif" font-size="44" font-weight="700">Premium UK-Used &amp; Brand New Gadgets</text>
      <text x="640" y="295" text-anchor="middle" fill="#94A3B8" font-family="sans-serif" font-size="18">Instant trade-in valuations, certified battery health &amp; fast nationwide delivery.</text>

      <!-- 3 Product Cards -->
      <rect x="160" y="360" width="280" height="280" rx="16" fill="#131124" stroke="#2D2235" stroke-width="1.5" />
      <rect x="200" y="390" width="200" height="130" rx="8" fill="#1E1B2E" />
      <rect x="200" y="540" width="140" height="16" rx="4" fill="#FFFFFF" opacity="0.8" />
      <rect x="200" y="570" width="80" height="20" rx="4" fill="#991B3D" />

      <rect x="500" y="360" width="280" height="280" rx="16" fill="#131124" stroke="#991B3D" stroke-width="2" />
      <rect x="540" y="390" width="200" height="130" rx="8" fill="#1E1B2E" />
      <rect x="540" y="540" width="140" height="16" rx="4" fill="#FFFFFF" opacity="0.8" />
      <rect x="540" y="570" width="80" height="20" rx="4" fill="#991B3D" />

      <rect x="840" y="360" width="280" height="280" rx="16" fill="#131124" stroke="#2D2235" stroke-width="1.5" />
      <rect x="880" y="390" width="200" height="130" rx="8" fill="#1E1B2E" />
      <rect x="880" y="540" width="140" height="16" rx="4" fill="#FFFFFF" opacity="0.8" />
      <rect x="880" y="570" width="80" height="20" rx="4" fill="#991B3D" />
    </svg>
  `;
  await sharp(Buffer.from(desktopSvg))
    .resize(1280, 720)
    .png()
    .toFile(path.join(publicDir, 'screenshot-desktop.png'));
  console.log('Created screenshot-desktop.png');

  // 5. Generate Mobile Screenshot (Narrow - 750x1334)
  const mobileSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="750" height="1334" viewBox="0 0 750 1334">
      <defs>
        <linearGradient id="bgGradM" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0B0914" />
          <stop offset="50%" stop-color="#1A0D1E" />
          <stop offset="100%" stop-color="#0B0914" />
        </linearGradient>
      </defs>
      <rect width="750" height="1334" fill="url(#bgGradM)" />

      <!-- Top Header -->
      <rect x="0" y="0" width="750" height="120" fill="#0B0914" opacity="0.9" />
      <rect x="40" y="45" width="220" height="36" rx="8" fill="#7A0C2E" />
      <rect x="650" y="45" width="50" height="36" rx="8" fill="#1E1B2E" />

      <!-- Title & Search -->
      <text x="50" y="210" fill="#991B3D" font-family="sans-serif" font-size="22" font-weight="600" letter-spacing="2">TOP DEVICE DEALS</text>
      <text x="50" y="270" fill="#FFFFFF" font-family="sans-serif" font-size="46" font-weight="700">iMart Store Lagos</text>
      <rect x="40" y="320" width="670" height="70" rx="14" fill="#1E1B2E" stroke="#332B40" />
      <text x="80" y="365" fill="#64748B" font-family="sans-serif" font-size="22">Search iPhone, Samsung, Pixel...</text>

      <!-- Category Filter Pills -->
      <rect x="40" y="425" width="140" height="50" rx="25" fill="#991B3D" />
      <text x="110" y="457" text-anchor="middle" fill="#FFFFFF" font-family="sans-serif" font-size="20" font-weight="600">All</text>
      <rect x="195" y="425" width="160" height="50" rx="25" fill="#1E1B2E" />
      <text x="275" y="457" text-anchor="middle" fill="#CBD5E1" font-family="sans-serif" font-size="20">iPhones</text>
      <rect x="370" y="425" width="160" height="50" rx="25" fill="#1E1B2E" />
      <text x="450" y="457" text-anchor="middle" fill="#CBD5E1" font-family="sans-serif" font-size="20">Samsung</text>

      <!-- 2 Mobile Cards stacked -->
      <rect x="40" y="510" width="670" height="340" rx="20" fill="#131124" stroke="#2D2235" stroke-width="1.5" />
      <rect x="70" y="540" width="220" height="280" rx="12" fill="#1E1B2E" />
      <rect x="320" y="560" width="100" height="30" rx="6" fill="#7A0C2E" />
      <text x="320" y="640" fill="#FFFFFF" font-family="sans-serif" font-size="28" font-weight="700">iPhone 15 Pro Max</text>
      <text x="320" y="690" fill="#E2E8F0" font-family="sans-serif" font-size="24" font-weight="600">₦1,450,000</text>
      <rect x="320" y="740" width="340" height="55" rx="10" fill="#991B3D" />
      <text x="490" y="776" text-anchor="middle" fill="#FFFFFF" font-family="sans-serif" font-size="20" font-weight="600">Order Now</text>

      <rect x="40" y="880" width="670" height="340" rx="20" fill="#131124" stroke="#2D2235" stroke-width="1.5" />
      <rect x="70" y="910" width="220" height="280" rx="12" fill="#1E1B2E" />
      <rect x="320" y="930" width="100" height="30" rx="6" fill="#047857" />
      <text x="320" y="1010" fill="#FFFFFF" font-family="sans-serif" font-size="28" font-weight="700">Samsung S24 Ultra</text>
      <text x="320" y="1060" fill="#E2E8F0" font-family="sans-serif" font-size="24" font-weight="600">₦1,380,000</text>
      <rect x="320" y="1110" width="340" height="55" rx="10" fill="#991B3D" />
      <text x="490" y="1146" text-anchor="middle" fill="#FFFFFF" font-family="sans-serif" font-size="20" font-weight="600">Order Now</text>
    </svg>
  `;
  await sharp(Buffer.from(mobileSvg))
    .resize(750, 1334)
    .png()
    .toFile(path.join(publicDir, 'screenshot-mobile.png'));
  console.log('Created screenshot-mobile.png');
}

generate().catch(console.error);
