import express from 'express';
import compression from 'compression';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp, applicationDefault, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const firebaseConfig = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'firebase-applet-config.json'), 'utf8')
);

const adminApp = getApps().length
  ? getApps()[0]
  : initializeApp({
      credential: applicationDefault(),
      projectId: firebaseConfig.projectId,
    });

const db = getFirestore(adminApp, firebaseConfig.firestoreDatabaseId);
const adminAuth = getAuth(adminApp);

const BOOTSTRAP_ADMIN_EMAIL = (
  process.env.ADMIN_EMAIL || 'yugpalriwal2008@gmail.com'
)
  .trim()
  .toLowerCase();

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || '';
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || '';

const DEFAULT_SETTINGS = {
  brandName: 'ORVEXA COLLECTIBLES',
  tagline: 'Drive Your Passion. Own the Legend.',
  whatsappNumber: '919876543210',
  supportEmail: 'support@orvexacollectibles.in',
  supportPhone: '+91 98765 43210',
  city: 'Mumbai, Maharashtra, India',
  instagramHandle: '@orvexacollectibles',
  upiId: 'orvexacollectibles@upi',
  shippingFlatFee: 99,
  freeShippingThreshold: 1999,
  codFee: 49,
  announcementText: 'Free protective-box shipping across India on orders above ₹1,999',
  showDemoNotice: true,
  updatedAt: new Date().toISOString(),
};

const DEFAULT_CATEGORIES = [
  {
    id: 'hot-wheels-mainlines',
    name: 'Hot Wheels Mainlines',
    slug: 'hot-wheels-mainlines',
    subtitle: '1:64 everyday legends & fresh case drops',
    image: '/images/cat-hw-mainlines.jpg',
    accent: '#D4AF37',
    sortOrder: 1,
    active: true,
  },
  {
    id: 'hot-wheels-premium',
    name: 'Hot Wheels Premium',
    slug: 'hot-wheels-premium',
    subtitle: 'Metal/metal castings & rubber Real Riders',
    image: '/images/cat-hw-premium.jpg',
    accent: '#E8D59B',
    sortOrder: 2,
    active: true,
  },
  {
    id: 'super-treasure-hunts',
    name: 'Super Treasure Hunts',
    slug: 'super-treasure-hunts',
    subtitle: 'Rare Spectraflame collector grails',
    image: '/images/cat-hw-sth.jpg',
    accent: '#D4AF37',
    sortOrder: 3,
    active: true,
  },
  {
    id: 'mini-gt',
    name: 'Mini GT',
    slug: 'mini-gt',
    subtitle: 'Precision-scaled JDM & motorsport icons',
    image: '/images/cat-minigt-custom.jpg',
    accent: '#E8D59B',
    sortOrder: 4,
    active: true,
  },
  {
    id: 'bburago',
    name: 'Bburago',
    slug: 'bburago',
    subtitle: '1:43 & 1:24 exotic showpieces & Formula editions',
    image: '/images/cat-bburago-studio.jpg',
    accent: '#D4AF37',
    sortOrder: 5,
    active: true,
  },
  {
    id: 'matchbox',
    name: 'Matchbox',
    slug: 'matchbox',
    subtitle: 'Classic grand tourers & expedition builds',
    image: '/images/cat-matchbox-studio.jpg',
    accent: '#E8D59B',
    sortOrder: 6,
    active: true,
  },
  {
    id: 'other-collectibles',
    name: 'Other Collectibles',
    slug: 'other-collectibles',
    subtitle: 'Display cases, dioramas & specialty castings',
    image: '/images/prod-silver-formula.jpg',
    accent: '#D4AF37',
    sortOrder: 7,
    active: true,
  },
];

const SAMPLE_PRODUCTS = [
  {
    id: 'sample-hypercar-carbon-orange',
    name: 'Apex Carbon Hypercar — Metallic Orange (Sample)',
    slug: 'apex-carbon-hypercar-orange',
    brand: 'Mini GT',
    category: 'mini-gt',
    scale: '1:64',
    priceInr: 1399,
    mrpInr: 1699,
    stock: 6,
    sku: 'ORX-MGT-001',
    description:
      'Sample listing showcasing a high-detail 1:64 die-cast hypercar finished in metallic burnt orange with exposed carbon aero accents and rubber-tyred spoked wheels. Replace name, price, stock, and photographs inside the Admin Dashboard before going live.',
    specs: {
      Material: 'Die-cast Metal Body / Rubber Tyres',
      Scale: '1:64',
      Finish: 'Metallic Orange & Carbon Weave',
      Packaging: 'Collector Box (Sample)',
    },
    images: ['/images/cat-hypercar.jpg', '/images/hero-diecast.jpg'],
    isNewArrival: true,
    isBestSeller: true,
    isSample: true,
    active: true,
  },
  {
    id: 'sample-widebody-jdm-blue',
    name: 'Midnight Widebody Coupe — Electric Blue (Sample)',
    slug: 'midnight-widebody-coupe-blue',
    brand: 'Mini GT',
    category: 'mini-gt',
    scale: '1:64',
    priceInr: 1299,
    mrpInr: 1499,
    stock: 4,
    sku: 'ORX-MGT-002',
    description:
      'Sample listing featuring a midnight electric blue widebody tuner die-cast model on bronze multi-spoke wheels with sculpted rear GT wing. Edit directly in the Admin Dashboard with your live inventory.',
    specs: {
      Material: 'Die-cast Metal / ABS Wing',
      Scale: '1:64',
      Finish: 'Electric Metallic Blue',
      Packaging: 'Blister & Collector Box (Sample)',
    },
    images: ['/images/cat-jdm.jpg', '/images/hero-diecast.jpg'],
    isNewArrival: true,
    isBestSeller: true,
    isSample: true,
    active: true,
  },
  {
    id: 'sample-gt3-endurance-racer',
    name: 'Track Spec GT3 Endurance — Gunmetal / Orange (Sample)',
    slug: 'track-spec-gt3-endurance',
    brand: 'Hot Wheels',
    category: 'hot-wheels-premium',
    scale: '1:64',
    priceInr: 799,
    mrpInr: 999,
    stock: 8,
    sku: 'ORX-HWP-003',
    description:
      'Sample listing for a premium track-focused GT3 endurance casting in gunmetal, white, and orange livery with detailed splitter and rear diffuser. Replace with live catalogue data in Admin.',
    specs: {
      Material: 'Metal / Metal Chassis',
      Scale: '1:64',
      Tyres: 'Rubber Compound',
      Packaging: 'Carded Display (Sample)',
    },
    images: ['/images/cat-track-gt.jpg', '/images/cta-showcase.jpg'],
    isNewArrival: true,
    isBestSeller: true,
    isSample: true,
    active: true,
  },
  {
    id: 'sample-spectraflame-emerald-sth',
    name: 'Heritage Muscle Edition — Spectraflame Teal (Sample)',
    slug: 'heritage-muscle-spectraflame-teal',
    brand: 'Hot Wheels',
    category: 'super-treasure-hunts',
    scale: '1:64',
    priceInr: 4499,
    mrpInr: 4999,
    stock: 1,
    sku: 'ORX-STH-004',
    description:
      'Sample collector grail listing demonstrating a mirror-finish spectraflame emerald-teal casting with gold trim and deep-dish chrome wheels. Update availability and real photos in Admin.',
    specs: {
      Material: 'Die-cast Metal',
      Scale: '1:64',
      Finish: 'Mirror Chrome Spectraflame',
      Protection: 'Includes Clamshell Case (Sample)',
    },
    images: ['/images/cat-treasure-hunt.jpg', '/images/cta-showcase.jpg'],
    isNewArrival: false,
    isBestSeller: true,
    isSample: true,
    active: true,
  },
  {
    id: 'sample-crimson-v12-124',
    name: 'Rosso Stradale V12 — Crimson / Satin Black (Sample)',
    slug: 'rosso-stradale-v12-crimson',
    brand: 'Bburago',
    category: 'bburago',
    scale: '1:24',
    priceInr: 2199,
    mrpInr: 2699,
    stock: 5,
    sku: 'ORX-BBR-005',
    description:
      'Sample large-scale 1:24 exotic supercar model finished in glossy crimson red with satin black roof panels and forged dark rims. Customize or replace inside the Admin Dashboard.',
    specs: {
      Material: 'Die-cast Metal / Detailed Interior',
      Scale: '1:24',
      Features: 'Opening Doors & Engine Deck',
      Packaging: 'Window Collector Box (Sample)',
    },
    images: ['/images/prod-crimson-gt.jpg', '/images/hero-diecast.jpg'],
    isNewArrival: true,
    isBestSeller: false,
    isSample: true,
    active: true,
  },
  {
    id: 'sample-silver-formula-143',
    name: 'Formula Open-Wheel Pro — Liquid Silver (Sample)',
    slug: 'formula-open-wheel-liquid-silver',
    brand: 'Bburago',
    category: 'other-collectibles',
    scale: '1:43',
    priceInr: 1599,
    mrpInr: 1899,
    stock: 3,
    sku: 'ORX-OTH-006',
    description:
      'Sample motorsport display piece featuring an open-wheel Formula scale model on an acrylic plinth with brushed silver bodywork and orange aero tips. Editable in Admin.',
    specs: {
      Material: 'Die-cast & Composite Aero',
      Scale: '1:43',
      Base: 'Acrylic Showcase Plinth',
      Finish: 'Liquid Silver / Carbon',
    },
    images: ['/images/prod-silver-formula.jpg', '/images/cta-showcase.jpg'],
    isNewArrival: true,
    isBestSeller: true,
    isSample: true,
    active: true,
  },
  {
    id: 'sample-overland-4x4-bronze',
    name: 'Expedition 4x4 Utility — Matte Bronze (Sample)',
    slug: 'expedition-4x4-matte-bronze',
    brand: 'Matchbox',
    category: 'matchbox',
    scale: '1:64',
    priceInr: 549,
    mrpInr: 649,
    stock: 10,
    sku: 'ORX-MBX-007',
    description:
      'Sample off-road collector casting in matte desert bronze and black roof rack detailing with rugged tread tyres. Update live stock inside the Admin Dashboard.',
    specs: {
      Material: 'Die-cast Metal',
      Scale: '1:64',
      Finish: 'Matte Bronze / Obsidian',
      Packaging: 'Collector Card (Sample)',
    },
    images: ['/images/cat-utility.jpg', '/images/cat-classic-gt.jpg'],
    isNewArrival: false,
    isBestSeller: false,
    isSample: true,
    active: true,
  },
  {
    id: 'sample-satin-muscle-mainline',
    name: 'Modern Muscle Coupe — Satin Titanium (Sample)',
    slug: 'modern-muscle-satin-titanium',
    brand: 'Hot Wheels',
    category: 'hot-wheels-mainlines',
    scale: '1:64',
    priceInr: 249,
    mrpInr: 299,
    stock: 14,
    sku: 'ORX-HWM-008',
    description:
      'Sample mainline muscle coupe finished in satin titanium black with crisp rim accents. Replace with your incoming case assortment directly in Admin.',
    specs: {
      Material: 'Die-cast Metal / Plastic Base',
      Scale: '1:64',
      Finish: 'Satin Titanium Black',
      Packaging: 'Short / Long Card (Sample)',
    },
    images: ['/images/cat-muscle.jpg', '/images/hero-diecast.jpg'],
    isNewArrival: false,
    isBestSeller: true,
    isSample: true,
    active: true,
  },
  {
    id: 'sample-classic-euro-gt-white',
    name: '1960s Grand Tourer — Pearl White (Sample)',
    slug: 'classic-grand-tourer-pearl-white',
    brand: 'Matchbox',
    category: 'matchbox',
    scale: '1:64',
    priceInr: 649,
    mrpInr: 799,
    stock: 0,
    sku: 'ORX-MBX-009',
    description:
      'Sample out-of-stock heritage grand tourer listing in pearl white with wire-spoke wheels so you can preview sold-out state styling and stock alerts.',
    specs: {
      Material: 'Die-cast Metal',
      Scale: '1:64',
      Finish: 'Pearl Metallic White',
      Availability: 'Currently Out of Stock (Sample)',
    },
    images: ['/images/cat-classic-gt.jpg', '/images/cta-showcase.jpg'],
    isNewArrival: false,
    isBestSeller: false,
    isSample: true,
    active: true,
  },
];

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

function cleanPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits.slice(-10);
}

function generateOrderNumber() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `ORX-${y}${m}${d}-${rand}`;
}

async function ensureSeedData() {
  try {
    const settingsRef = db.collection('settings').doc('storefront');
    const settingsSnap = await settingsRef.get();
    if (!settingsSnap.exists) {
      await settingsRef.set(DEFAULT_SETTINGS);
    }

    const adminRef = db.collection('admins').doc(BOOTSTRAP_ADMIN_EMAIL);
    const adminSnap = await adminRef.get();
    if (!adminSnap.exists) {
      await adminRef.set({
        email: BOOTSTRAP_ADMIN_EMAIL,
        role: 'owner',
        addedAt: new Date().toISOString(),
      });
    }

    const catSnap = await db.collection('categories').get();
    if (catSnap.empty) {
      const batch = db.batch();
      for (const cat of DEFAULT_CATEGORIES) {
        const { id, ...rest } = cat;
        batch.set(db.collection('categories').doc(id), {
          ...rest,
          createdAt: new Date().toISOString(),
        });
      }
      await batch.commit();
    } else {
      const legacyImageUpgrade = {
        'hot-wheels-mainlines': { from: ['/images/cat-muscle.jpg'], to: '/images/cat-hw-mainlines.jpg', accent: '#D4AF37' },
        'hot-wheels-premium': { from: ['/images/cat-track-gt.jpg'], to: '/images/cat-hw-premium.jpg', accent: '#E8D59B' },
        'super-treasure-hunts': { from: ['/images/cat-treasure-hunt.jpg'], to: '/images/cat-hw-sth.jpg', accent: '#D4AF37' },
        'mini-gt': { from: ['/images/cat-jdm.jpg'], to: '/images/cat-minigt-custom.jpg', accent: '#E8D59B' },
        bburago: { from: ['/images/prod-crimson-gt.jpg', '/images/cat-bburago-custom.jpg'], to: '/images/cat-bburago-studio.jpg', accent: '#D4AF37' },
        matchbox: { from: ['/images/cat-utility.jpg', '/images/cat-matchbox-custom.jpg'], to: '/images/cat-matchbox-studio.jpg', accent: '#E8D59B' },
      };
      const batch = db.batch();
      let updates = 0;
      for (const doc of catSnap.docs) {
        const rule = legacyImageUpgrade[doc.id];
        if (!rule) continue;
        const cur = doc.data();
        const shouldUpdateImage = rule.from.includes(cur.image);
        const shouldUpdateAccent = cur.accent === '#FF5A1F' || cur.accent === '#00A8FF';
        if (shouldUpdateImage || shouldUpdateAccent) {
          batch.update(doc.ref, {
            image: shouldUpdateImage ? rule.to : cur.image,
            accent: rule.accent,
          });
          updates++;
        }
      }
      if (updates > 0) await batch.commit();
    }

    const prodSnap = await db.collection('products').limit(1).get();
    if (prodSnap.empty) {
      const now = new Date().toISOString();
      const batch = db.batch();
      for (const prod of SAMPLE_PRODUCTS) {
        const { id, ...rest } = prod;
        batch.set(db.collection('products').doc(id), {
          ...rest,
          createdAt: now,
          updatedAt: now,
        });
      }
      await batch.commit();
    }
  } catch (err) {
    console.error('Seed check skipped or failed:', err.message);
  }
}

async function getSettings() {
  const snap = await db.collection('settings').doc('storefront').get();
  if (!snap.exists) return DEFAULT_SETTINGS;
  return { ...DEFAULT_SETTINGS, ...snap.data() };
}

async function isAuthorizedAdmin(decodedToken) {
  if (!decodedToken?.email || !decodedToken.email_verified) return false;
  const email = decodedToken.email.trim().toLowerCase();
  if (email === BOOTSTRAP_ADMIN_EMAIL) return true;
  const adminDoc = await db.collection('admins').doc(email).get();
  return adminDoc.exists;
}

async function requireAdmin(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    const idToken = authHeader.slice(7).trim();
    if (!idToken) {
      return res.status(401).json({ error: 'Missing bearer token.' });
    }
    const decoded = await adminAuth.verifyIdToken(idToken);
    const allowed = await isAuthorizedAdmin(decoded);
    if (!allowed) {
      return res.status(403).json({
        error: 'This Google account is not authorized as an Orvexa Collectibles administrator.',
      });
    }
    req.adminUser = {
      uid: decoded.uid,
      email: decoded.email.trim().toLowerCase(),
      name: decoded.name || decoded.email,
    };
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired session token.' });
  }
}

const app = express();
app.use(compression());
app.use(express.json({ limit: '4mb' }));

// Security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Health (basic liveness)
app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'orvexa-collectibles', ts: new Date().toISOString() });
});

// ==================== SITE HEALTH MONITOR & AUTO-FIXER ====================
let lastHealthReport = null;
let lastAutoHealMs = 0;
const AUTO_HEAL_COOLDOWN_MS = 5 * 60 * 1000; // max 1 background auto-heal every 5 min

function extractMediaId(url) {
  const m = String(url || '').match(/^\/api\/media\/([A-Za-z0-9_-]+)$/);
  return m ? m[1] : null;
}

async function runSiteHealthAudit({ autoFix = false } = {}) {
  const startedAt = Date.now();
  const checkedAt = new Date().toISOString();
  const issues = [];
  const fixed = [];
  let dbOk = true;
  let dbError = '';

  let prodDocs = [];
  let poDocs = [];
  let catDocs = [];
  let mediaIds = new Set();
  let settingsData = DEFAULT_SETTINGS;
  let pendingOrders = 0;
  let pendingBookings = 0;
  let arrivedBookings = 0;
  let openInquiries = 0;

  try {
    const [prodSnap, poSnap, catSnap, mediaSnap, settingsSnap, orderSnap, bookSnap, inqSnap] =
      await Promise.all([
        db.collection('products').get(),
        db.collection('preorders').get(),
        db.collection('categories').get(),
        db.collection('media').select().get(),
        db.collection('settings').doc('storefront').get(),
        db.collection('orders').select('status').get(),
        db.collection('preorderBookings').select('status').get(),
        db.collection('contactInquiries').select('status').get(),
      ]);

    prodDocs = prodSnap.docs;
    poDocs = poSnap.docs;
    catDocs = catSnap.docs;
    mediaIds = new Set(mediaSnap.docs.map((d) => d.id));
    settingsData = settingsSnap.exists ? { ...DEFAULT_SETTINGS, ...settingsSnap.data() } : DEFAULT_SETTINGS;
    pendingOrders = orderSnap.docs.filter((d) => d.data().status === 'pending').length;
    pendingBookings = bookSnap.docs.filter((d) => d.data().status === 'advance_pending').length;
    arrivedBookings = bookSnap.docs.filter((d) => d.data().status === 'arrived').length;
    openInquiries = inqSnap.docs.filter((d) => d.data().status === 'open').length;
  } catch (err) {
    dbOk = false;
    dbError = err?.message || 'Database connection failed';
  }

  const latencyMs = Date.now() - startedAt;

  if (!dbOk) {
    const report = {
      status: 'degraded',
      checkedAt,
      latencyMs,
      dbOk: false,
      dbError,
      summary: { totalIssues: 1, autoFixedCount: 0, productsChecked: 0, preordersChecked: 0, categoriesChecked: 0 },
      operations: { pendingOrders: 0, pendingBookings: 0, arrivedBookings: 0, openInquiries: 0 },
      checks: [{ key: 'database', label: 'Database Connection', status: 'error', detail: dbError }],
      issues: [{ severity: 'error', section: 'database', title: 'Database Unreachable', detail: dbError }],
      fixed: [],
    };
    lastHealthReport = report;
    return report;
  }

  const batch = db.batch();
  let batchWrites = 0;
  const now = new Date().toISOString();

  // 1. Check Products
  let productWarnings = 0;
  for (const doc of prodDocs) {
    const p = doc.data();
    const updates = {};
    const rawPrice = Number(p.priceInr);
    const rawMrp = Number(p.mrpInr);
    const rawStock = Number(p.stock);

    if (!Number.isFinite(rawPrice) || rawPrice < 0) {
      updates.priceInr = 0;
      fixed.push({ section: 'products', targetId: doc.id, title: p.name || doc.id, action: 'Reset invalid negative/NaN price to ₹0' });
    }
    const effectivePrice = updates.priceInr !== undefined ? updates.priceInr : rawPrice;
    if (!Number.isFinite(rawMrp) || rawMrp < effectivePrice) {
      updates.mrpInr = effectivePrice;
      fixed.push({ section: 'products', targetId: doc.id, title: p.name || doc.id, action: 'Aligned MRP to match selling price' });
    }
    if (!Number.isFinite(rawStock) || rawStock < 0 || !Number.isInteger(rawStock)) {
      updates.stock = Math.max(0, Math.floor(Number.isFinite(rawStock) ? rawStock : 0));
      fixed.push({ section: 'products', targetId: doc.id, title: p.name || doc.id, action: `Normalized invalid stock count to ${updates.stock}` });
    }
    if (!p.slug || !/^[a-z0-9-]+$/.test(p.slug)) {
      updates.slug = `${slugify(p.name || 'model')}-${doc.id.slice(0, 4).toLowerCase()}`;
      fixed.push({ section: 'products', targetId: doc.id, title: p.name || doc.id, action: `Repaired product URL slug to "${updates.slug}"` });
    }
    if (Object.keys(updates).length > 0 && autoFix) {
      updates.updatedAt = now;
      batch.update(doc.ref, updates);
      batchWrites++;
    } else if (Object.keys(updates).length > 0 && !autoFix) {
      productWarnings++;
      issues.push({
        severity: 'warning',
        section: 'products',
        targetId: doc.id,
        title: p.name || doc.id,
        detail: 'Has invalid numeric price, MRP, stock, or slug — click "Run Check & Auto-Fix" to repair automatically.',
      });
    }

    const imgs = Array.isArray(p.images) ? p.images : [];
    if (p.active !== false && imgs.length === 0) {
      productWarnings++;
      issues.push({
        severity: 'warning',
        section: 'products',
        targetId: doc.id,
        title: p.name || doc.id,
        detail: 'Product has no uploaded image.',
      });
    }
    for (const url of imgs) {
      const mid = extractMediaId(url);
      if (mid && !mediaIds.has(mid)) {
        productWarnings++;
        issues.push({
          severity: 'error',
          section: 'products',
          targetId: doc.id,
          title: p.name || doc.id,
          detail: `Uploaded image reference (${mid}) is missing from storage — re-upload photo.`,
        });
      }
    }
  }

  // 2. Check Pre-Orders
  let poWarnings = 0;
  for (const doc of poDocs) {
    const p = doc.data();
    const updates = {};
    const adv = Number(p.advanceInr);
    const bal = Number(p.balanceInr);
    const slots = Number(p.slots);

    const safeAdv = Number.isFinite(adv) && adv >= 0 ? adv : 0;
    const safeBal = Number.isFinite(bal) && bal >= 0 ? bal : 0;
    const safeSlots = Number.isFinite(slots) && slots >= 0 ? Math.floor(slots) : 0;

    if (!Number.isFinite(adv) || adv < 0) {
      updates.advanceInr = safeAdv;
      fixed.push({ section: 'preorders', targetId: doc.id, title: p.name || doc.id, action: 'Normalized invalid advance amount to ₹0' });
    }
    if (!Number.isFinite(bal) || bal < 0) {
      updates.balanceInr = safeBal;
      fixed.push({ section: 'preorders', targetId: doc.id, title: p.name || doc.id, action: 'Normalized invalid balance amount to ₹0' });
    }
    if (!Number.isFinite(slots) || slots < 0 || !Number.isInteger(slots)) {
      updates.slots = safeSlots;
      fixed.push({ section: 'preorders', targetId: doc.id, title: p.name || doc.id, action: `Normalized invalid slot count to ${safeSlots}` });
    }
    if (Number(p.totalPriceInr) !== safeAdv + safeBal) {
      updates.totalPriceInr = safeAdv + safeBal;
      fixed.push({ section: 'preorders', targetId: doc.id, title: p.name || doc.id, action: `Recalculated total price to ₹${updates.totalPriceInr}` });
    }
    if (safeSlots === 0 && p.status !== 'closed') {
      updates.status = 'closed';
      fixed.push({ section: 'preorders', targetId: doc.id, title: p.name || doc.id, action: 'Auto-closed pre-order because 0 slots remain' });
    }
    if (Object.keys(updates).length > 0 && autoFix) {
      updates.updatedAt = now;
      batch.update(doc.ref, updates);
      batchWrites++;
    } else if (Object.keys(updates).length > 0 && !autoFix) {
      poWarnings++;
      issues.push({
        severity: 'warning',
        section: 'preorders',
        targetId: doc.id,
        title: p.name || doc.id,
        detail: 'Has mismatched total, invalid numbers, or 0-slot open status — click "Run Check & Auto-Fix" to repair.',
      });
    }

    if (!String(p.eta || '').trim()) {
      poWarnings++;
      issues.push({ severity: 'warning', section: 'preorders', targetId: doc.id, title: p.name || doc.id, detail: 'Missing ETA text.' });
    }
    const imgs = Array.isArray(p.images) ? p.images : [];
    if (p.active !== false && imgs.length === 0) {
      poWarnings++;
      issues.push({ severity: 'warning', section: 'preorders', targetId: doc.id, title: p.name || doc.id, detail: 'Pre-order listing has no uploaded image.' });
    }
    for (const url of imgs) {
      const mid = extractMediaId(url);
      if (mid && !mediaIds.has(mid)) {
        poWarnings++;
        issues.push({
          severity: 'error',
          section: 'preorders',
          targetId: doc.id,
          title: p.name || doc.id,
          detail: `Uploaded image reference (${mid}) is missing — re-upload photo.`,
        });
      }
    }
  }

  // 3. Check Categories
  let catWarnings = 0;
  for (const doc of catDocs) {
    const c = doc.data();
    const mid = extractMediaId(c.image);
    if (mid && !mediaIds.has(mid)) {
      catWarnings++;
      issues.push({
        severity: 'error',
        section: 'categories',
        targetId: doc.id,
        title: c.name || doc.id,
        detail: `Category cover image (${mid}) is missing from storage.`,
      });
    }
    if (c.accent === '#FF5A1F' || c.accent === '#00A8FF') {
      if (autoFix) {
        batch.update(doc.ref, { accent: '#D4AF37' });
        batchWrites++;
        fixed.push({ section: 'categories', targetId: doc.id, title: c.name || doc.id, action: 'Updated legacy accent color to Antique Gold' });
      }
    }
  }

  // 4. Check Store Settings
  let settingsWarnings = 0;
  if (!settingsData.whatsappNumber || String(settingsData.whatsappNumber).replace(/\D/g, '').length < 10) {
    settingsWarnings++;
    issues.push({ severity: 'warning', section: 'settings', title: 'WhatsApp Number', detail: 'WhatsApp Business number looks incomplete or missing.' });
  }
  if (!String(settingsData.upiId || '').includes('@')) {
    settingsWarnings++;
    issues.push({ severity: 'warning', section: 'settings', title: 'UPI ID', detail: 'UPI ID appears invalid or missing (needed for advance & order payments).' });
  }

  if (autoFix && batchWrites > 0) {
    await batch.commit();
  }

  const appliedFixes = autoFix ? fixed : [];
  const hasErrors = issues.some((i) => i.severity === 'error');
  const overallStatus = hasErrors ? 'attention' : issues.length > 0 ? 'warning' : 'healthy';

  const report = {
    status: overallStatus,
    checkedAt,
    latencyMs,
    dbOk: true,
    summary: {
      totalIssues: issues.length,
      autoFixedCount: appliedFixes.length,
      productsChecked: prodDocs.length,
      preordersChecked: poDocs.length,
      categoriesChecked: catDocs.length,
    },
    operations: {
      pendingOrders,
      pendingBookings,
      arrivedBookings,
      openInquiries,
    },
    checks: [
      { key: 'database', label: 'Database Connection', status: 'ok', detail: `Connected (${latencyMs} ms)` },
      { key: 'products', label: 'Products Integrity', status: productWarnings > 0 ? 'warning' : 'ok', detail: `${prodDocs.length} checked · ${productWarnings} issue(s)` },
      { key: 'preorders', label: 'Pre-Orders Integrity', status: poWarnings > 0 ? 'warning' : 'ok', detail: `${poDocs.length} checked · ${poWarnings} issue(s)` },
      { key: 'categories', label: 'Categories & Covers', status: catWarnings > 0 ? 'warning' : 'ok', detail: `${catDocs.length} checked · ${catWarnings} issue(s)` },
      { key: 'settings', label: 'Store Settings', status: settingsWarnings > 0 ? 'warning' : 'ok', detail: settingsWarnings > 0 ? `${settingsWarnings} field(s) to check` : 'WhatsApp & UPI configured' },
    ],
    issues,
    fixed: appliedFixes,
  };

  lastHealthReport = report;
  if (autoFix) lastAutoHealMs = Date.now();
  return report;
}

// Public deep uptime check for UptimeRobot / Better Stack (5-minute pings)
app.get('/api/health/check', async (req, res) => {
  const t0 = Date.now();
  try {
    await db.collection('settings').doc('storefront').get();
    const latencyMs = Date.now() - t0;

    // Trigger background throttled auto-heal at most once every 5 minutes
    if (Date.now() - lastAutoHealMs >= AUTO_HEAL_COOLDOWN_MS) {
      lastAutoHealMs = Date.now();
      runSiteHealthAudit({ autoFix: true }).catch((err) =>
        console.error('Background auto-heal error:', err.message)
      );
    }

    return res.status(200).json({
      ok: true,
      status: 'healthy',
      db: 'ok',
      latencyMs,
      checkedAt: new Date().toISOString(),
    });
  } catch (err) {
    return res.status(503).json({
      ok: false,
      status: 'degraded',
      db: 'error',
      checkedAt: new Date().toISOString(),
    });
  }
});

// Admin Site Health endpoints
app.get('/api/admin/health', requireAdmin, async (req, res) => {
  try {
    const report = lastHealthReport || (await runSiteHealthAudit({ autoFix: false }));
    return res.json({ report });
  } catch (err) {
    return res.status(500).json({ error: 'Could not run health check.' });
  }
});

app.post('/api/admin/health/run', requireAdmin, async (req, res) => {
  try {
    const report = await runSiteHealthAudit({ autoFix: true });
    return res.json({ report, fixedCount: report.summary.autoFixedCount });
  } catch (err) {
    return res.status(500).json({ error: 'Could not run health auto-fixer.' });
  }
});

// Serve admin-uploaded images persisted in Firestore
app.get('/api/media/:id', async (req, res) => {
  try {
    const id = String(req.params.id || '').replace(/[^a-zA-Z0-9_-]/g, '');
    if (!id) return res.status(400).send('Invalid media id');
    const doc = await db.collection('media').doc(id).get();
    if (!doc.exists) return res.status(404).send('Not found');
    const { mimeType, dataBase64 } = doc.data();
    const buf = Buffer.from(dataBase64, 'base64');
    res.setHeader('Content-Type', mimeType || 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    return res.send(buf);
  } catch (err) {
    return res.status(500).send('Failed to load media');
  }
});

// Public Catalog (products, categories, settings)
app.get('/api/catalog', async (req, res) => {
  try {
    const [settings, catSnap, prodSnap] = await Promise.all([
      getSettings(),
      db.collection('categories').orderBy('sortOrder', 'asc').get(),
      db.collection('products').get(),
    ]);

    const categories = catSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((c) => c.active !== false);

    const products = prodSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((p) => p.active !== false)
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

    const payments = {
      razorpayEnabled: Boolean(RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET),
      razorpayKeyId: RAZORPAY_KEY_ID ? RAZORPAY_KEY_ID : null,
      upiEnabled: Boolean(settings.upiId),
      codEnabled: true,
    };

    return res.json({ settings, categories, products, payments });
  } catch (err) {
    console.error('GET /api/catalog error:', err);
    return res.status(500).json({ error: 'Unable to load store catalogue.' });
  }
});

// Public Product Detail
app.get('/api/products/:slugOrId', async (req, res) => {
  try {
    const key = String(req.params.slugOrId || '').trim();
    if (!key) return res.status(400).json({ error: 'Invalid product identifier.' });

    const byId = await db.collection('products').doc(key).get();
    if (byId.exists && byId.data().active !== false) {
      return res.json({ product: { id: byId.id, ...byId.data() } });
    }

    const bySlug = await db
      .collection('products')
      .where('slug', '==', key)
      .limit(1)
      .get();
    if (!bySlug.empty) {
      const doc = bySlug.docs[0];
      if (doc.data().active !== false) {
        return res.json({ product: { id: doc.id, ...doc.data() } });
      }
    }
    return res.status(404).json({ error: 'Product not found.' });
  } catch (err) {
    return res.status(500).json({ error: 'Unable to load product.' });
  }
});

// Public Order Placement (atomic Firestore transaction + server-side price calculation)
app.post('/api/orders', async (req, res) => {
  try {
    const body = req.body || {};
    const customerName = String(body.customerName || '').trim().slice(0, 120);
    const phone = cleanPhone(body.phone);
    const email = String(body.email || '').trim().toLowerCase().slice(0, 160);
    const addressLine = String(body.addressLine || '').trim().slice(0, 300);
    const city = String(body.city || '').trim().slice(0, 80);
    const state = String(body.state || '').trim().slice(0, 80);
    const pincode = String(body.pincode || '').trim();
    const paymentMethod = ['upi_whatsapp', 'cod', 'razorpay'].includes(body.paymentMethod)
      ? body.paymentMethod
      : 'upi_whatsapp';
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (customerName.length < 2) {
      return res.status(400).json({ error: 'Please enter your full name.' });
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({ error: 'Please enter a valid 10-digit Indian mobile number.' });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (addressLine.length < 5 || city.length < 2 || state.length < 2) {
      return res.status(400).json({ error: 'Please provide complete shipping address, city, and state.' });
    }
    if (!/^[1-9][0-9]{5}$/.test(pincode)) {
      return res.status(400).json({ error: 'Please enter a valid 6-digit Indian PIN code.' });
    }
    if (!rawItems.length || rawItems.length > 30) {
      return res.status(400).json({ error: 'Your cart is empty.' });
    }

    // Deduplicate cart item quantities
    const qtyMap = new Map();
    for (const entry of rawItems) {
      const id = String(entry?.productId || '').trim();
      const qty = Math.floor(Number(entry?.quantity || 0));
      if (!id || qty < 1 || qty > 25) {
        return res.status(400).json({ error: 'Invalid item quantity.' });
      }
      qtyMap.set(id, (qtyMap.get(id) || 0) + qty);
    }

    const settings = await getSettings();
    const orderNumber = generateOrderNumber();
    const now = new Date().toISOString();

    // Verify optional Razorpay signature if online payment submitted
    let razorpayOrderId = '';
    let razorpayPaymentId = '';
    let paymentStatus = 'pending_confirmation';

    if (paymentMethod === 'razorpay') {
      if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
        return res.status(400).json({
          error: 'Online card/UPI gateway is not configured yet. Please select UPI / WhatsApp or Cash on Delivery.',
        });
      }
      razorpayOrderId = String(body.razorpayOrderId || '');
      razorpayPaymentId = String(body.razorpayPaymentId || '');
      const signature = String(body.razorpaySignature || '');
      const expected = crypto
        .createHmac('sha256', RAZORPAY_KEY_SECRET)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest('hex');
      if (!razorpayOrderId || !razorpayPaymentId || expected !== signature) {
        return res.status(400).json({ error: 'Payment verification failed. No order was placed.' });
      }
      paymentStatus = 'paid';
    } else if (paymentMethod === 'cod') {
      paymentStatus = 'cod_pending';
    }

    const orderDocRef = db.collection('orders').doc(orderNumber);

    const savedOrder = await db.runTransaction(async (tx) => {
      const entries = Array.from(qtyMap.entries());
      const productRefs = entries.map(([id]) => db.collection('products').doc(id));
      const productSnaps = await tx.getAll(...productRefs);

      const lineItems = [];
      let subtotal = 0;

      for (let i = 0; i < entries.length; i++) {
        const [productId, quantity] = entries[i];
        const snap = productSnaps[i];
        if (!snap.exists || snap.data().active === false) {
          throw new Error(`One of the selected items is no longer available.`);
        }
        const prod = snap.data();
        const available = Number(prod.stock || 0);
        if (available < quantity) {
          throw new Error(
            `Only ${available} unit(s) left in stock for "${prod.name}". Please update your cart.`
          );
        }
        const unitPrice = Number(prod.priceInr || 0);
        const lineTotal = unitPrice * quantity;
        subtotal += lineTotal;
        lineItems.push({
          productId,
          name: prod.name,
          brand: prod.brand,
          scale: prod.scale || '1:64',
          image: Array.isArray(prod.images) && prod.images[0] ? prod.images[0] : '',
          unitPrice,
          quantity,
          lineTotal,
        });
        tx.update(productRefs[i], {
          stock: available - quantity,
          updatedAt: now,
        });
      }

      const shippingFee =
        subtotal >= Number(settings.freeShippingThreshold || 1999)
          ? 0
          : Number(settings.shippingFlatFee || 99);
      const codFee = paymentMethod === 'cod' ? Number(settings.codFee || 0) : 0;
      const total = subtotal + shippingFee + codFee;

      const orderData = {
        orderNumber,
        customerName,
        phone,
        email,
        addressLine,
        city,
        state,
        pincode,
        paymentMethod,
        paymentStatus,
        razorpayOrderId,
        razorpayPaymentId,
        items: lineItems,
        subtotal,
        shippingFee,
        codFee,
        total,
        status: paymentStatus === 'paid' ? 'confirmed' : 'pending',
        trackingNote:
          paymentMethod === 'upi_whatsapp'
            ? 'Awaiting WhatsApp / UPI confirmation from Orvexa Collectibles.'
            : paymentMethod === 'cod'
            ? 'Cash on Delivery order received. Confirmation call/WhatsApp shortly.'
            : 'Payment verified. Preparing protective packaging for dispatch.',
        trackingCode: '',
        createdAt: now,
        updatedAt: now,
      };

      tx.set(orderDocRef, orderData);
      return orderData;
    });

    return res.status(201).json({ order: savedOrder });
  } catch (err) {
    const msg = err?.message || 'Unable to place order.';
    const isClientError =
      msg.includes('stock') || msg.includes('available') || msg.includes('Invalid');
    return res.status(isClientError ? 400 : 500).json({ error: msg });
  }
});

// Razorpay order creation (active only when RAZORPAY_KEY_ID & SECRET are configured)
app.post('/api/payments/razorpay/create-order', async (req, res) => {
  try {
    if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
      return res.status(503).json({
        error: 'Razorpay keys are not configured yet on this deployment.',
      });
    }
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : [];
    if (!rawItems.length) return res.status(400).json({ error: 'Cart is empty.' });

    const settings = await getSettings();
    let subtotal = 0;
    for (const item of rawItems) {
      const id = String(item?.productId || '');
      const qty = Math.floor(Number(item?.quantity || 0));
      if (!id || qty < 1) return res.status(400).json({ error: 'Invalid cart item.' });
      const snap = await db.collection('products').doc(id).get();
      if (!snap.exists || snap.data().active === false) {
        return res.status(400).json({ error: 'Product unavailable.' });
      }
      if (Number(snap.data().stock || 0) < qty) {
        return res.status(400).json({ error: `Insufficient stock for ${snap.data().name}.` });
      }
      subtotal += Number(snap.data().priceInr || 0) * qty;
    }
    const shippingFee =
      subtotal >= Number(settings.freeShippingThreshold || 1999)
        ? 0
        : Number(settings.shippingFlatFee || 99);
    const amountPaise = Math.round((subtotal + shippingFee) * 100);

    const auth = Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt: generateOrderNumber(),
      }),
    });
    if (!rzpRes.ok) {
      return res.status(502).json({ error: 'Failed to create Razorpay payment order.' });
    }
    const data = await rzpRes.json();
    return res.json({ orderId: data.id, amount: data.amount, keyId: RAZORPAY_KEY_ID });
  } catch (err) {
    return res.status(500).json({ error: 'Payment gateway error.' });
  }
});

// Public Order & Pre-Order Tracker (requires both ID + matching Phone)
app.get('/api/orders/track', async (req, res) => {
  try {
    const orderNumber = String(req.query.orderNumber || '').trim().toUpperCase();
    const phone = cleanPhone(req.query.phone);
    if (!orderNumber || !/^[6-9]\d{9}$/.test(phone)) {
      return res
        .status(400)
        .json({ error: 'Enter both your Order / Booking ID (e.g. ORX-... or ORX-PO-...) and 10-digit mobile number.' });
    }

    if (orderNumber.startsWith('ORX-PO-')) {
      const poDoc = await db.collection('preorderBookings').doc(orderNumber).get();
      if (!poDoc.exists) {
        return res.status(404).json({ error: 'No matching pre-order reservation found. Please check your Booking ID.' });
      }
      const d = poDoc.data();
      if (cleanPhone(d.phone) !== phone) {
        return res.status(404).json({ error: 'Mobile number does not match this Booking ID.' });
      }
      return res.json({
        isPreOrder: true,
        preorderBooking: {
          bookingNumber: d.bookingNumber,
          preorderName: d.preorderName,
          brand: d.brand,
          scale: d.scale,
          eta: d.eta,
          image: d.image || '',
          quantity: d.quantity,
          advanceTotal: d.advanceTotal,
          balanceTotal: d.balanceTotal,
          totalPrice: d.totalPrice,
          status: d.status,
          city: d.city,
          state: d.state,
          pincode: d.pincode,
          trackingCode: d.trackingCode || '',
          trackingNote: d.trackingNote || '',
          createdAt: d.createdAt,
          updatedAt: d.updatedAt,
        },
      });
    }

    const doc = await db.collection('orders').doc(orderNumber).get();
    if (!doc.exists) {
      return res.status(404).json({ error: 'No matching order found. Please check your Order ID.' });
    }
    const data = doc.data();
    if (cleanPhone(data.phone) !== phone) {
      return res.status(404).json({ error: 'Mobile number does not match this Order ID.' });
    }

    return res.json({
      isPreOrder: false,
      order: {
        orderNumber: data.orderNumber,
        status: data.status,
        paymentMethod: data.paymentMethod,
        paymentStatus: data.paymentStatus,
        items: data.items,
        subtotal: data.subtotal,
        shippingFee: data.shippingFee,
        codFee: data.codFee || 0,
        total: data.total,
        city: data.city,
        state: data.state,
        pincode: data.pincode,
        trackingCode: data.trackingCode || '',
        trackingNote: data.trackingNote || '',
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: 'Unable to track order right now.' });
  }
});

// ==================== PUBLIC PRE-ORDER ROUTES ====================

function generatePreOrderNumber() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `ORX-PO-${y}${m}${d}-${rand}`;
}

function sanitizeImageUrls(list) {
  if (!Array.isArray(list)) return [];
  return list
    .map((u) => String(u || '').trim())
    .filter((u) => u.length > 0 && u.length <= 500 && /^(https?:\/\/|\/)/.test(u))
    .slice(0, 8);
}

app.get('/api/preorders', async (req, res) => {
  try {
    const snap = await db.collection('preorders').get();
    const preorders = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((p) => p.active !== false)
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    return res.json({ preorders });
  } catch (err) {
    console.error('GET /api/preorders error:', err);
    return res.status(500).json({ error: 'Unable to load pre-orders.' });
  }
});

app.get('/api/preorders/:slugOrId', async (req, res) => {
  try {
    const key = String(req.params.slugOrId || '').trim();
    if (!key || !/^[A-Za-z0-9_-]{1,160}$/.test(key)) {
      return res.status(400).json({ error: 'Invalid pre-order identifier.' });
    }
    const byId = await db.collection('preorders').doc(key).get();
    if (byId.exists && byId.data().active !== false) {
      return res.json({ preorder: { id: byId.id, ...byId.data() } });
    }
    const bySlug = await db.collection('preorders').where('slug', '==', key).limit(1).get();
    if (!bySlug.empty && bySlug.docs[0].data().active !== false) {
      const doc = bySlug.docs[0];
      return res.json({ preorder: { id: doc.id, ...doc.data() } });
    }
    return res.status(404).json({ error: 'Pre-order listing not found.' });
  } catch (err) {
    return res.status(500).json({ error: 'Unable to load pre-order.' });
  }
});

app.post('/api/preorders/book', async (req, res) => {
  try {
    const b = req.body || {};
    const preorderId = String(b.preorderId || '').trim();
    const rawQty = Number(b.quantity ?? 1);
    const quantity = Number.isInteger(rawQty) ? rawQty : NaN;
    const customerName = String(b.customerName || '').trim().slice(0, 120);
    const phone = cleanPhone(b.phone);
    const email = String(b.email || '').trim().toLowerCase().slice(0, 160);
    const addressLine = String(b.addressLine || '').trim().slice(0, 300);
    const city = String(b.city || '').trim().slice(0, 80);
    const state = String(b.state || '').trim().slice(0, 80);
    const pincode = String(b.pincode || '').trim();

    if (!/^[A-Za-z0-9_-]{1,80}$/.test(preorderId) || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      return res.status(400).json({ error: 'Invalid pre-order item or quantity.' });
    }
    if (customerName.length < 2) {
      return res.status(400).json({ error: 'Please enter your full name.' });
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({ error: 'Please enter a valid 10-digit Indian mobile number.' });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (addressLine.length < 5 || city.length < 2 || state.length < 2) {
      return res.status(400).json({ error: 'Please provide complete shipping address, city, and state.' });
    }
    if (!/^[1-9][0-9]{5}$/.test(pincode)) {
      return res.status(400).json({ error: 'Please enter a valid 6-digit Indian PIN code.' });
    }

    const bookingNumber = generatePreOrderNumber();
    const now = new Date().toISOString();
    const poRef = db.collection('preorders').doc(preorderId);
    const bookingRef = db.collection('preorderBookings').doc(bookingNumber);

    const saved = await db.runTransaction(async (tx) => {
      const poSnap = await tx.get(poRef);
      if (!poSnap.exists || poSnap.data().active === false) {
        throw new Error('This pre-order listing is no longer available.');
      }
      const po = poSnap.data();
      if (po.status === 'closed') {
        throw new Error('Pre-orders are currently closed for this model.');
      }
      const available = Number(po.slots || 0);
      if (available < quantity) {
        throw new Error(
          available === 0
            ? 'All pre-order slots are currently filled.'
            : `Only ${available} pre-order slot(s) remaining for "${po.name}".`
        );
      }

      const advancePerUnit = Math.max(0, Number(po.advanceInr || 0));
      const balancePerUnit = Math.max(0, Number(po.balanceInr || 0));
      const advanceTotal = advancePerUnit * quantity;
      const balanceTotal = balancePerUnit * quantity;
      const totalPrice = advanceTotal + balanceTotal;

      const nextSlots = available - quantity;
      tx.update(poRef, {
        slots: nextSlots,
        status: nextSlots === 0 ? 'closed' : po.status,
        updatedAt: now,
      });

      const bookingData = {
        bookingNumber,
        preorderId,
        preorderName: po.name,
        brand: po.brand,
        scale: po.scale || '1:64',
        eta: po.eta,
        image: Array.isArray(po.images) && po.images[0] ? po.images[0] : '',
        quantity,
        advancePerUnit,
        balancePerUnit,
        advanceTotal,
        balanceTotal,
        totalPrice,
        customerName,
        phone,
        email,
        addressLine,
        city,
        state,
        pincode,
        status: 'advance_pending',
        trackingCode: '',
        trackingNote: 'Awaiting advance payment confirmation via UPI / WhatsApp.',
        createdAt: now,
        updatedAt: now,
      };
      tx.create(bookingRef, bookingData);
      return bookingData;
    });

    return res.status(201).json({ booking: saved });
  } catch (err) {
    const msg = err?.message || 'Unable to reserve pre-order slot.';
    const isClient =
      msg.includes('slot') || msg.includes('closed') || msg.includes('available');
    return res.status(isClient ? 400 : 500).json({ error: msg });
  }
});

// Public Contact Inquiry
app.post('/api/inquiries', async (req, res) => {
  try {
    const name = String(req.body?.name || '').trim().slice(0, 120);
    const phone = String(req.body?.phone || '').trim().slice(0, 20);
    const email = String(req.body?.email || '').trim().slice(0, 160);
    const subject = String(req.body?.subject || 'General Enquiry').trim().slice(0, 160);
    const message = String(req.body?.message || '').trim().slice(0, 2000);

    if (name.length < 2 || message.length < 6) {
      return res.status(400).json({ error: 'Please include your name and a brief message.' });
    }

    const docRef = await db.collection('contactInquiries').add({
      name,
      phone,
      email,
      subject,
      message,
      status: 'open',
      createdAt: new Date().toISOString(),
    });
    return res.status(201).json({ id: docRef.id, ok: true });
  } catch (err) {
    return res.status(500).json({ error: 'Could not submit inquiry right now.' });
  }
});

// ==================== ADMIN ROUTES ====================

app.get('/api/admin/me', requireAdmin, (req, res) => {
  return res.json({ admin: req.adminUser });
});

app.get('/api/admin/overview', requireAdmin, async (req, res) => {
  try {
    const [prodSnap, catSnap, orderSnap, inqSnap, poSnap, poBookSnap, settings] = await Promise.all([
      db.collection('products').get(),
      db.collection('categories').orderBy('sortOrder', 'asc').get(),
      db.collection('orders').get(),
      db.collection('contactInquiries').get(),
      db.collection('preorders').get(),
      db.collection('preorderBookings').get(),
      getSettings(),
    ]);

    const products = prodSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const orders = orderSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    const categories = catSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const inquiries = inqSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    const preorders = poSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    const preorderBookings = poBookSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));

    const validOrders = orders.filter((o) => o.status !== 'cancelled');
    const totalRevenue = validOrders.reduce((acc, o) => acc + Number(o.total || 0), 0);
    const pendingOrders = orders.filter((o) => o.status === 'pending').length;
    const lowStockCount = products.filter((p) => Number(p.stock || 0) <= 3).length;
    const outOfStockCount = products.filter((p) => Number(p.stock || 0) === 0).length;
    const sampleCount = products.filter((p) => p.isSample).length;

    const categoryBreakdown = categories.map((c) => {
      const count = products.filter((p) => p.category === c.slug).length;
      return { name: c.name, slug: c.slug, count };
    });

    return res.json({
      stats: {
        totalRevenue,
        totalOrders: orders.length,
        pendingOrders,
        totalProducts: products.length,
        lowStockCount,
        outOfStockCount,
        sampleCount,
        openInquiries: inquiries.filter((i) => i.status === 'open').length,
        totalPreOrders: preorders.length,
        pendingPreOrderBookings: preorderBookings.filter((b) => b.status === 'advance_pending').length,
      },
      categoryBreakdown,
      products,
      categories,
      orders,
      inquiries,
      preorders,
      preorderBookings,
      settings,
      razorpayConfigured: Boolean(RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET),
    });
  } catch (err) {
    console.error('Admin overview error:', err);
    return res.status(500).json({ error: 'Unable to load admin overview.' });
  }
});

// Upload compressed product image to Firestore media collection
app.post('/api/admin/upload-image', requireAdmin, async (req, res) => {
  try {
    const dataUrl = String(req.body?.dataUrl || '');
    const filename = String(req.body?.filename || 'product-image').slice(0, 120);
    const match = dataUrl.match(/^data:(image\/(jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      return res.status(400).json({ error: 'Invalid image format. Upload JPEG, PNG, or WebP.' });
    }
    const mimeType = match[1] === 'image/jpg' ? 'image/jpeg' : match[1];
    const dataBase64 = match[3];
    if (dataBase64.length > 1100000) {
      return res.status(400).json({
        error: 'Image is too large after compression. Please use a smaller image (under 800 KB).',
      });
    }
    const id = `img_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    await db.collection('media').doc(id).set({
      mimeType,
      dataBase64,
      filename,
      uploadedBy: req.adminUser.email,
      createdAt: new Date().toISOString(),
    });
    return res.status(201).json({ id, url: `/api/media/${id}` });
  } catch (err) {
    return res.status(500).json({ error: 'Image upload failed.' });
  }
});

// Products CRUD
app.post('/api/admin/products', requireAdmin, async (req, res) => {
  try {
    const p = req.body || {};
    const name = String(p.name || '').trim().slice(0, 140);
    const brand = String(p.brand || '').trim().slice(0, 60);
    const category = slugify(p.category || 'other-collectibles');
    const priceInr = Number(p.priceInr);
    const mrpInr = p.mrpInr ? Number(p.mrpInr) : priceInr;
    const stock = Math.max(0, Math.floor(Number(p.stock || 0)));

    if (!name || !brand || Number.isNaN(priceInr) || priceInr < 0) {
      return res.status(400).json({ error: 'Name, brand, and valid INR price are required.' });
    }

    const slug = `${slugify(p.slug || name)}-${crypto.randomBytes(2).toString('hex')}`;
    const now = new Date().toISOString();
    const docData = {
      name,
      slug,
      brand,
      category,
      scale: String(p.scale || '1:64').trim().slice(0, 20),
      priceInr,
      mrpInr: mrpInr >= priceInr ? mrpInr : priceInr,
      stock,
      sku: String(p.sku || `ORX-${crypto.randomBytes(3).toString('hex').toUpperCase()}`).slice(0, 60),
      description: String(p.description || '').trim().slice(0, 3000),
      specs: typeof p.specs === 'object' && p.specs ? p.specs : {},
      images: Array.isArray(p.images)
        ? p.images.map((u) => String(u || '').trim()).filter(Boolean).slice(0, 8)
        : [],
      isNewArrival: Boolean(p.isNewArrival),
      isBestSeller: Boolean(p.isBestSeller),
      isSample: Boolean(p.isSample),
      active: p.active !== false,
      createdAt: now,
      updatedAt: now,
    };

    const ref = await db.collection('products').add(docData);
    return res.status(201).json({ product: { id: ref.id, ...docData } });
  } catch (err) {
    return res.status(500).json({ error: 'Could not create product.' });
  }
});

app.put('/api/admin/products/:id', requireAdmin, async (req, res) => {
  try {
    const id = String(req.params.id || '').trim();
    const ref = db.collection('products').doc(id);
    const snap = await ref.get();
    if (!snap.exists) return res.status(404).json({ error: 'Product not found.' });

    const p = req.body || {};
    const updates = { updatedAt: new Date().toISOString() };
    if (p.name !== undefined) updates.name = String(p.name).trim().slice(0, 140);
    if (p.brand !== undefined) updates.brand = String(p.brand).trim().slice(0, 60);
    if (p.category !== undefined) updates.category = slugify(p.category);
    if (p.scale !== undefined) updates.scale = String(p.scale).trim().slice(0, 20);
    if (p.priceInr !== undefined) updates.priceInr = Math.max(0, Number(p.priceInr));
    if (p.mrpInr !== undefined) updates.mrpInr = Math.max(0, Number(p.mrpInr));
    if (p.stock !== undefined) updates.stock = Math.max(0, Math.floor(Number(p.stock)));
    if (p.sku !== undefined) updates.sku = String(p.sku).trim().slice(0, 60);
    if (p.description !== undefined) updates.description = String(p.description).trim().slice(0, 3000);
    if (p.specs !== undefined && typeof p.specs === 'object') updates.specs = p.specs;
    if (Array.isArray(p.images)) {
      updates.images = p.images.map((u) => String(u || '').trim()).filter(Boolean).slice(0, 8);
    }
    if (p.isNewArrival !== undefined) updates.isNewArrival = Boolean(p.isNewArrival);
    if (p.isBestSeller !== undefined) updates.isBestSeller = Boolean(p.isBestSeller);
    if (p.isSample !== undefined) updates.isSample = Boolean(p.isSample);
    if (p.active !== undefined) updates.active = Boolean(p.active);

    await ref.update(updates);
    const updated = await ref.get();
    return res.json({ product: { id: updated.id, ...updated.data() } });
  } catch (err) {
    return res.status(500).json({ error: 'Could not update product.' });
  }
});

app.delete('/api/admin/products/:id', requireAdmin, async (req, res) => {
  try {
    const id = String(req.params.id || '').trim();
    await db.collection('products').doc(id).delete();
    return res.json({ ok: true, id });
  } catch (err) {
    return res.status(500).json({ error: 'Could not delete product.' });
  }
});

app.delete('/api/admin/sample-products', requireAdmin, async (req, res) => {
  try {
    const snap = await db.collection('products').where('isSample', '==', true).get();
    const batch = db.batch();
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
    return res.json({ ok: true, deleted: snap.size });
  } catch (err) {
    return res.status(500).json({ error: 'Could not remove sample listings.' });
  }
});

// Categories CRUD
app.post('/api/admin/categories', requireAdmin, async (req, res) => {
  try {
    const name = String(req.body?.name || '').trim().slice(0, 80);
    if (!name) return res.status(400).json({ error: 'Category name is required.' });
    const slug = slugify(req.body?.slug || name);
    const data = {
      name,
      slug,
      subtitle: String(req.body?.subtitle || '').trim().slice(0, 160),
      image: String(req.body?.image || '/images/cat-hypercar.jpg').trim().slice(0, 500),
      accent: req.body?.accent === '#E8D59B' ? '#E8D59B' : '#D4AF37',
      sortOrder: Number(req.body?.sortOrder || 10),
      active: req.body?.active !== false,
      createdAt: new Date().toISOString(),
    };
    await db.collection('categories').doc(slug).set(data);
    return res.status(201).json({ category: { id: slug, ...data } });
  } catch (err) {
    return res.status(500).json({ error: 'Could not create category.' });
  }
});

app.put('/api/admin/categories/:id', requireAdmin, async (req, res) => {
  try {
    const id = String(req.params.id || '').trim();
    const ref = db.collection('categories').doc(id);
    const snap = await ref.get();
    if (!snap.exists) return res.status(404).json({ error: 'Category not found.' });
    const updates = {};
    if (req.body?.name !== undefined) updates.name = String(req.body.name).trim().slice(0, 80);
    if (req.body?.subtitle !== undefined) updates.subtitle = String(req.body.subtitle).trim().slice(0, 160);
    if (req.body?.image !== undefined) updates.image = String(req.body.image).trim().slice(0, 500);
    if (req.body?.accent !== undefined) updates.accent = req.body.accent === '#E8D59B' ? '#E8D59B' : '#D4AF37';
    if (req.body?.sortOrder !== undefined) updates.sortOrder = Number(req.body.sortOrder);
    if (req.body?.active !== undefined) updates.active = Boolean(req.body.active);
    await ref.update(updates);
    const updated = await ref.get();
    return res.json({ category: { id: updated.id, ...updated.data() } });
  } catch (err) {
    return res.status(500).json({ error: 'Could not update category.' });
  }
});

app.delete('/api/admin/categories/:id', requireAdmin, async (req, res) => {
  try {
    await db.collection('categories').doc(String(req.params.id || '')).delete();
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: 'Could not delete category.' });
  }
});

// Orders status update (auto-restores stock if moved to cancelled)
app.patch('/api/admin/orders/:id/status', requireAdmin, async (req, res) => {
  try {
    const id = String(req.params.id || '').trim();
    const allowedStatuses = ['pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];
    const nextStatus = String(req.body?.status || '').trim();
    if (!allowedStatuses.includes(nextStatus)) {
      return res.status(400).json({ error: 'Invalid order status.' });
    }
    const trackingCode = req.body?.trackingCode !== undefined ? String(req.body.trackingCode).trim().slice(0, 120) : undefined;
    const trackingNote = req.body?.trackingNote !== undefined ? String(req.body.trackingNote).trim().slice(0, 300) : undefined;
    const now = new Date().toISOString();

    const updatedOrder = await db.runTransaction(async (tx) => {
      const ref = db.collection('orders').doc(id);
      const snap = await tx.get(ref);
      if (!snap.exists) throw new Error('Order not found.');
      const current = snap.data();

      // Restore stock once if transitioning to cancelled
      if (nextStatus === 'cancelled' && current.status !== 'cancelled') {
        for (const item of current.items || []) {
          const prodRef = db.collection('products').doc(item.productId);
          const prodSnap = await tx.get(prodRef);
          if (prodSnap.exists) {
            tx.update(prodRef, {
              stock: Number(prodSnap.data().stock || 0) + Number(item.quantity || 0),
              updatedAt: now,
            });
          }
        }
      }

      const updates = { status: nextStatus, updatedAt: now };
      if (trackingCode !== undefined) updates.trackingCode = trackingCode;
      if (trackingNote !== undefined) updates.trackingNote = trackingNote;
      if (nextStatus === 'delivered' && current.paymentMethod === 'cod') {
        updates.paymentStatus = 'paid';
      }
      tx.update(ref, updates);
      return { id: snap.id, ...current, ...updates };
    });

    return res.json({ order: updatedOrder });
  } catch (err) {
    return res.status(err.message === 'Order not found.' ? 404 : 500).json({
      error: err.message || 'Could not update order status.',
    });
  }
});

// ==================== ADMIN PRE-ORDER ROUTES ====================

app.post('/api/admin/preorders', requireAdmin, async (req, res) => {
  try {
    const p = req.body || {};
    const name = String(p.name || '').trim().slice(0, 140);
    const brand = String(p.brand || '').trim().slice(0, 60);
    const eta = String(p.eta || '').trim().slice(0, 80);
    const advanceInr = Number(p.advanceInr);
    const balanceInr = Number(p.balanceInr);
    const slotsRaw = Number(p.slots ?? 5);
    const slots = Number.isFinite(slotsRaw) ? Math.max(0, Math.floor(slotsRaw)) : NaN;
    const status = ['open', 'closing_soon', 'closed'].includes(p.status) ? p.status : 'open';

    if (
      !name ||
      !brand ||
      !eta ||
      !Number.isFinite(advanceInr) ||
      advanceInr < 0 ||
      !Number.isFinite(balanceInr) ||
      balanceInr < 0 ||
      !Number.isFinite(slots)
    ) {
      return res.status(400).json({
        error: 'Model name, brand, ETA, valid advance/balance amounts (₹), and slots are required.',
      });
    }

    const totalPriceInr = advanceInr + balanceInr;
    const slug = `${slugify(p.slug || name)}-${crypto.randomBytes(2).toString('hex')}`;
    const now = new Date().toISOString();
    const docData = {
      name,
      slug,
      brand,
      scale: String(p.scale || '1:64').trim().slice(0, 20),
      eta,
      advanceInr,
      balanceInr,
      totalPriceInr,
      slots,
      status: slots === 0 ? 'closed' : status,
      sku: String(p.sku || `ORX-PO-${crypto.randomBytes(3).toString('hex').toUpperCase()}`).slice(0, 60),
      description: String(p.description || '').trim().slice(0, 3000),
      images: sanitizeImageUrls(p.images),
      active: p.active !== false,
      createdAt: now,
      updatedAt: now,
    };

    const ref = await db.collection('preorders').add(docData);
    return res.status(201).json({ preorder: { id: ref.id, ...docData } });
  } catch (err) {
    return res.status(500).json({ error: 'Could not create pre-order listing.' });
  }
});

app.put('/api/admin/preorders/:id', requireAdmin, async (req, res) => {
  try {
    const id = String(req.params.id || '').trim();
    if (!/^[A-Za-z0-9_-]{1,80}$/.test(id)) {
      return res.status(400).json({ error: 'Invalid pre-order ID.' });
    }
    const ref = db.collection('preorders').doc(id);
    const snap = await ref.get();
    if (!snap.exists) return res.status(404).json({ error: 'Pre-order listing not found.' });

    const current = snap.data();
    const p = req.body || {};
    const updates = { updatedAt: new Date().toISOString() };
    if (p.name !== undefined) updates.name = String(p.name).trim().slice(0, 140);
    if (p.brand !== undefined) updates.brand = String(p.brand).trim().slice(0, 60);
    if (p.scale !== undefined) updates.scale = String(p.scale).trim().slice(0, 20);
    if (p.eta !== undefined) updates.eta = String(p.eta).trim().slice(0, 80);
    const nextAdvance = p.advanceInr !== undefined ? Number(p.advanceInr) : Number(current.advanceInr || 0);
    const nextBalance = p.balanceInr !== undefined ? Number(p.balanceInr) : Number(current.balanceInr || 0);
    if (!Number.isFinite(nextAdvance) || nextAdvance < 0 || !Number.isFinite(nextBalance) || nextBalance < 0) {
      return res.status(400).json({ error: 'Advance and balance amounts must be valid non-negative numbers.' });
    }
    updates.advanceInr = nextAdvance;
    updates.balanceInr = nextBalance;
    updates.totalPriceInr = nextAdvance + nextBalance;
    if (p.slots !== undefined) {
      const nextSlots = Number(p.slots);
      if (!Number.isFinite(nextSlots) || nextSlots < 0) {
        return res.status(400).json({ error: 'Slots must be a valid non-negative integer.' });
      }
      updates.slots = Math.floor(nextSlots);
    }
    if (p.status !== undefined && ['open', 'closing_soon', 'closed'].includes(p.status)) {
      updates.status = p.status;
    }
    if (p.sku !== undefined) updates.sku = String(p.sku).trim().slice(0, 60);
    if (p.description !== undefined) updates.description = String(p.description).trim().slice(0, 3000);
    if (Array.isArray(p.images)) {
      updates.images = sanitizeImageUrls(p.images);
    }
    if (p.active !== undefined) updates.active = Boolean(p.active);

    await ref.update(updates);
    const updated = await ref.get();
    return res.json({ preorder: { id: updated.id, ...updated.data() } });
  } catch (err) {
    return res.status(500).json({ error: 'Could not update pre-order listing.' });
  }
});

app.delete('/api/admin/preorders/:id', requireAdmin, async (req, res) => {
  try {
    await db.collection('preorders').doc(String(req.params.id || '').trim()).delete();
    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: 'Could not delete pre-order listing.' });
  }
});

app.patch('/api/admin/preorder-bookings/:id/status', requireAdmin, async (req, res) => {
  try {
    const id = String(req.params.id || '').trim();
    const allowed = [
      'advance_pending',
      'advance_paid',
      'arrived',
      'balance_paid',
      'dispatched',
      'delivered',
      'cancelled',
    ];
    const nextStatus = String(req.body?.status || '').trim();
    if (!allowed.includes(nextStatus)) {
      return res.status(400).json({ error: 'Invalid pre-order booking status.' });
    }
    const trackingCode = req.body?.trackingCode !== undefined ? String(req.body.trackingCode).trim().slice(0, 120) : undefined;
    const trackingNote = req.body?.trackingNote !== undefined ? String(req.body.trackingNote).trim().slice(0, 300) : undefined;
    const now = new Date().toISOString();

    const updatedBooking = await db.runTransaction(async (tx) => {
      const ref = db.collection('preorderBookings').doc(id);
      const snap = await tx.get(ref);
      if (!snap.exists) throw new Error('Booking not found.');
      const current = snap.data();

      if (nextStatus === 'cancelled' && current.status !== 'cancelled') {
        const poRef = db.collection('preorders').doc(current.preorderId);
        const poSnap = await tx.get(poRef);
        if (poSnap.exists) {
          const nextSlots = Number(poSnap.data().slots || 0) + Number(current.quantity || 1);
          tx.update(poRef, {
            slots: nextSlots,
            status: poSnap.data().status === 'closed' && nextSlots > 0 ? 'open' : poSnap.data().status,
            updatedAt: now,
          });
        }
      }

      const defaultNotes = {
        advance_pending: 'Awaiting advance payment confirmation via UPI / WhatsApp.',
        advance_paid: 'Advance confirmed! Your pre-order slot is locked in.',
        arrived: 'Your model has arrived! Please complete the balance payment for dispatch.',
        balance_paid: 'Balance payment confirmed. Preparing protective packaging.',
        dispatched: 'Dispatched securely! Track with your courier AWB code.',
        delivered: 'Delivered safely. Thank you for pre-ordering with Orvexa Collectibles!',
        cancelled: 'Pre-order reservation cancelled.',
      };

      const updates = {
        status: nextStatus,
        trackingNote: trackingNote !== undefined ? trackingNote : defaultNotes[nextStatus],
        updatedAt: now,
      };
      if (trackingCode !== undefined) updates.trackingCode = trackingCode;
      tx.update(ref, updates);
      return { id: snap.id, ...current, ...updates };
    });

    return res.json({ booking: updatedBooking });
  } catch (err) {
    return res.status(err.message === 'Booking not found.' ? 404 : 500).json({
      error: err.message || 'Could not update booking status.',
    });
  }
});

// Inquiries status toggle
app.patch('/api/admin/inquiries/:id', requireAdmin, async (req, res) => {
  try {
    const id = String(req.params.id || '').trim();
    const status = req.body?.status === 'resolved' ? 'resolved' : 'open';
    await db.collection('contactInquiries').doc(id).update({ status });
    return res.json({ ok: true, id, status });
  } catch (err) {
    return res.status(500).json({ error: 'Could not update inquiry.' });
  }
});

// Store settings update
app.put('/api/admin/settings', requireAdmin, async (req, res) => {
  try {
    const b = req.body || {};
    const updates = {
      brandName: String(b.brandName || 'ORVEXA COLLECTIBLES').trim().slice(0, 80),
      tagline: String(b.tagline || 'Drive Your Passion. Own the Legend.').trim().slice(0, 160),
      whatsappNumber: String(b.whatsappNumber || '').replace(/\D/g, '').slice(0, 18),
      supportEmail: String(b.supportEmail || '').trim().slice(0, 160),
      supportPhone: String(b.supportPhone || '').trim().slice(0, 24),
      city: String(b.city || '').trim().slice(0, 120),
      instagramHandle: String(b.instagramHandle || '').trim().slice(0, 80),
      upiId: String(b.upiId || '').trim().slice(0, 100),
      shippingFlatFee: Math.max(0, Number(b.shippingFlatFee ?? 99)),
      freeShippingThreshold: Math.max(0, Number(b.freeShippingThreshold ?? 1999)),
      codFee: Math.max(0, Number(b.codFee ?? 49)),
      announcementText: String(b.announcementText || '').trim().slice(0, 200),
      showDemoNotice: Boolean(b.showDemoNotice),
      updatedAt: new Date().toISOString(),
    };
    await db.collection('settings').doc('storefront').set(updates, { merge: true });
    return res.json({ settings: updates });
  } catch (err) {
    return res.status(500).json({ error: 'Could not save settings.' });
  }
});

// Serve built React SPA
const distPath = path.join(__dirname, 'dist');
app.use(express.static(distPath, { maxAge: '1h', index: false }));
app.get('/{*splat}', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API route not found.' });
  }
  return res.sendFile(path.join(distPath, 'index.html'));
});

const PORT = Number(process.env.PORT || 8080);
const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

app.listen(PORT, host, () => {
  console.log(`ORVEXA COLLECTIBLES server listening at http://localhost:${PORT}`);
  ensureSeedData()
    .then(() => runSiteHealthAudit({ autoFix: true }))
    .catch((err) => console.error('Startup health check error:', err.message));
});
