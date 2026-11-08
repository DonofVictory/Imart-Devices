#!/usr/bin/env node

/**
 * ==============================================================================
 * iMart Devices - Automated SEO Validation & Audit Suite
 * ==============================================================================
 * This script audits the codebase for SEO best practices, metadata completeness,
 * schema.org structured data, sitemap & robots rules, and asset availability.
 *
 * Usage:
 *   node scripts/check-seo.mjs
 *   npm run check:seo
 * ==============================================================================
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// Terminal Colors
const colors = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
  white: '\x1b[37m',
  bgGreen: '\x1b[42m\x1b[30m',
  bgRed: '\x1b[41m\x1b[37m',
};

let passCount = 0;
let warnCount = 0;
let failCount = 0;

function logSection(title) {
  console.log(`\n${colors.bold}${colors.cyan}▶ ${title}${colors.reset}`);
  console.log(`${colors.dim}${'─'.repeat(60)}${colors.reset}`);
}

function pass(msg) {
  passCount++;
  console.log(`  ${colors.green}✔ [PASS]${colors.reset} ${msg}`);
}

function warn(msg, fixHint = '') {
  warnCount++;
  console.log(`  ${colors.yellow}▲ [WARN]${colors.reset} ${msg}`);
  if (fixHint) {
    console.log(`    ${colors.dim}Suggestion: ${fixHint}${colors.reset}`);
  }
}

function fail(msg, fixHint = '') {
  failCount++;
  console.log(`  ${colors.red}✖ [FAIL]${colors.reset} ${msg}`);
  if (fixHint) {
    console.log(`    ${colors.dim}Fix: ${fixHint}${colors.reset}`);
  }
}

function readFile(relPath) {
  const fullPath = path.join(rootDir, relPath);
  if (!fs.existsSync(fullPath)) return null;
  return fs.readFileSync(fullPath, 'utf8');
}

// -----------------------------------------------------------------------------
// 1. Static SEO Assets Audit
// -----------------------------------------------------------------------------
logSection('1. Core Assets & Meta Files Audit');

const requiredPublicFiles = [
  { file: 'public/favicon.svg', desc: 'Favicon icon (SVG)' },
  { file: 'public/og-image.jpg', desc: 'Social OpenGraph image (1200x630)' },
  { file: 'public/manifest.json', desc: 'PWA Web App Manifest' },
  { file: 'public/icon-192x192.png', desc: 'PWA Icon (192x192)' },
  { file: 'public/icon-512x512.png', desc: 'PWA Icon (512x512)' },
];

for (const item of requiredPublicFiles) {
  const filePath = path.join(rootDir, item.file);
  if (fs.existsSync(filePath)) {
    const stats = fs.statSync(filePath);
    pass(`${item.desc} found at ${item.file} (${(stats.size / 1024).toFixed(1)} KB)`);
  } else {
    fail(`Missing required asset: ${item.file}`, `Create or place ${item.file}`);
  }
}

// -----------------------------------------------------------------------------
// 2. Next.js Dynamic SEO Endpoints (Robots & Sitemap)
// -----------------------------------------------------------------------------
logSection('2. Robots.txt & Sitemap Audit');

const robotsSrc = readFile('src/app/robots.ts');
if (robotsSrc) {
  pass('Dynamic robots.ts generator is configured');
  if (robotsSrc.includes("disallow: ['/admin'") || robotsSrc.includes("'/admin'")) {
    pass('Robots.ts explicitly protects /admin and private paths from web crawlers');
  } else {
    warn('Robots.ts should disallow private routes like /admin and /api/*');
  }
  if (robotsSrc.includes('sitemap:')) {
    pass('Robots.ts declares valid sitemap.xml URL endpoint');
  } else {
    fail('Robots.ts does not declare sitemap endpoint');
  }
} else {
  fail('Missing src/app/robots.ts');
}

const sitemapSrc = readFile('src/app/sitemap.ts');
if (sitemapSrc) {
  pass('Dynamic sitemap.ts generator is configured');
  if (sitemapSrc.includes('MOCK_PRODUCTS.map')) {
    pass('Sitemap dynamically indexes all product detail pages');
  } else {
    warn('Sitemap is not generating dynamic product URLs');
  }
  if (sitemapSrc.includes('/collections/')) {
    pass('Sitemap generates collection and category route URLs');
  } else {
    warn('Sitemap does not include collection category URLs');
  }
} else {
  fail('Missing src/app/sitemap.ts');
}

// -----------------------------------------------------------------------------
// 3. Root Layout & Global Metadata Audit
// -----------------------------------------------------------------------------
logSection('3. Root Layout & Base Metadata Audit');

const layoutSrc = readFile('src/app/layout.tsx');
if (layoutSrc) {
  if (layoutSrc.includes("metadataBase: new URL('https://imart-devices.tech')")) {
    pass('metadataBase URL configured for absolute OpenGraph resolution');
  } else {
    warn('metadataBase is missing or not set to production domain');
  }

  if (layoutSrc.includes('viewport: Viewport')) {
    pass('Mobile Viewport & theme-color properly declared');
  } else {
    warn('Viewport configuration missing in layout.tsx');
  }

  if (layoutSrc.includes('ElectronicsStore') || layoutSrc.includes('LocalBusiness')) {
    pass('LocalBusiness / ElectronicsStore Schema.org JSON-LD structured data declared');
  } else {
    fail('Root layout lacks Schema.org LocalBusiness structured data');
  }

  if (layoutSrc.includes('openGraph:') && layoutSrc.includes('twitter:')) {
    pass('Default OpenGraph and Twitter card fallbacks defined in RootLayout metadata');
  } else {
    fail('Missing default OpenGraph / Twitter tags in RootLayout');
  }
}

// -----------------------------------------------------------------------------
// 4. Page Routes Metadata & Canonical URLs Audit
// -----------------------------------------------------------------------------
logSection('4. Route-Level Metadata & Canonical Links Audit');

const routes = [
  {
    path: 'src/app/page.tsx',
    name: 'Home Page (/)',
    checks: ['title', 'description', 'alternates', 'openGraph', 'WebSite', 'ItemList'],
  },
  {
    path: 'src/app/swap/page.tsx',
    name: 'Device Swap Page (/swap)',
    checks: ['title', 'description', 'alternates', 'Service', 'BreadcrumbList'],
  },
  {
    path: 'src/app/contact/page.tsx',
    name: 'Contact Page (/contact)',
    checks: ['title', 'description', 'alternates', 'ContactPage', 'BreadcrumbList'],
  },
  {
    path: 'src/app/collections/[category]/page.tsx',
    name: 'Category Collections (/collections/[category])',
    checks: ['generateMetadata', 'alternates', 'BreadcrumbList', 'ItemList'],
  },
  {
    path: 'src/app/products/[id]/page.tsx',
    name: 'Product Details (/products/[id])',
    checks: ['generateMetadata', 'alternates', 'Product', 'BreadcrumbList', 'offers'],
  },
  {
    path: 'src/app/admin/page.tsx',
    name: 'Admin Dashboard (/admin)',
    checks: ['robots', 'index: false'],
  },
];

for (const route of routes) {
  const content = readFile(route.path);
  if (!content) {
    fail(`Route file not found: ${route.path}`);
    continue;
  }

  let routePassed = true;
  for (const check of route.checks) {
    if (!content.includes(check)) {
      fail(`${route.name} missing check: "${check}" in ${route.path}`);
      routePassed = false;
    }
  }

  if (routePassed) {
    pass(`${route.name} has complete Metadata, Canonical URL & Structured Data`);
  }
}

// -----------------------------------------------------------------------------
// 5. Rich Snippet Schema Syntax & Integrity Audit
// -----------------------------------------------------------------------------
logSection('5. Schema.org JSON-LD Structured Data Audit');

const checkSchemaTypes = [
  { file: 'src/app/layout.tsx', type: 'ElectronicsStore' },
  { file: 'src/app/page.tsx', type: 'WebSite' },
  { file: 'src/app/page.tsx', type: 'ItemList' },
  { file: 'src/app/products/[id]/page.tsx', type: 'Product' },
  { file: 'src/app/products/[id]/page.tsx', type: 'BreadcrumbList' },
  { file: 'src/app/swap/page.tsx', type: 'Service' },
  { file: 'src/app/contact/page.tsx', type: 'ContactPage' },
];

for (const item of checkSchemaTypes) {
  const content = readFile(item.file);
  if (content && content.includes(item.type)) {
    pass(`Valid Schema.org [${item.type}] structured data found in ${item.file}`);
  } else {
    fail(`Schema.org [${item.type}] missing in ${item.file}`);
  }
}

// -----------------------------------------------------------------------------
// Summary & Scorecard
// -----------------------------------------------------------------------------
console.log(`\n${colors.bold}${colors.white}${'='.repeat(60)}${colors.reset}`);
console.log(`${colors.bold}  SEO AUDIT SUMMARY & SCORECARD${colors.reset}`);
console.log(`${colors.bold}${colors.white}${'='.repeat(60)}${colors.reset}`);

console.log(`  Passed Checks : ${colors.green}${passCount}${colors.reset}`);
console.log(`  Warnings      : ${colors.yellow}${warnCount}${colors.reset}`);
console.log(`  Failures      : ${colors.red}${failCount}${colors.reset}`);

const total = passCount + warnCount + failCount;
const score = Math.round((passCount / total) * 100);

if (failCount === 0) {
  console.log(`\n  ${colors.bgGreen}  SEO HEALTH SCORE: ${score}% (ALL PASS)  ${colors.reset}\n`);
  process.exit(0);
} else {
  console.log(`\n  ${colors.bgRed}  SEO HEALTH SCORE: ${score}% (${failCount} ISSUES FOUND)  ${colors.reset}\n`);
  process.exit(1);
}
