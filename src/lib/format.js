export function formatINR(value) {
  const num = Number(value || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function buildWhatsAppUrl(rawPhone, message) {
  const digits = String(rawPhone || '919876543210').replace(/\D/g, '');
  const phone = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function formatDate(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '—';
  }
}

const SAFE_MAX_BASE64_LEN = 950000; // ~710 KB binary, safely under Firestore 1 MiB doc limit
const PASSTHROUGH_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => resolve(ev.target.result);
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode image file.'));
    img.src = src;
  });
}

export async function compressImageWithMeta(file) {
  const rawDataUrl = await readFileAsDataUrl(file);
  const b64Part = String(rawDataUrl).split(',')[1] || '';

  // Keep untouched original file whenever it is a web format that fits safely in Firestore
  if (PASSTHROUGH_TYPES.has(file.type) && b64Part.length > 0 && b64Part.length <= SAFE_MAX_BASE64_LEN) {
    try {
      const img = await loadImageElement(rawDataUrl);
      return { dataUrl: rawDataUrl, width: img.width, height: img.height, originalKept: true };
    } catch {
      return { dataUrl: rawDataUrl, width: 0, height: 0, originalKept: true };
    }
  }

  const img = await loadImageElement(rawDataUrl);
  const longest = Math.max(img.width, img.height);

  // Try highest HD resolution & quality first; only step down to fit safely under Firestore's 1 MiB cap
  const attempts = [
    [2048, 0.94],
    [2048, 0.9],
    [1800, 0.9],
    [1600, 0.88],
    [1600, 0.84],
    [1400, 0.82],
    [1200, 0.8],
    [1000, 0.76],
  ];

  let lastOut = '';
  let lastW = img.width;
  let lastH = img.height;

  for (const [maxDim, quality] of attempts) {
    const scale = longest > maxDim ? maxDim / longest : 1;
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, w, h);

    let out = canvas.toDataURL('image/webp', quality);
    if (!out.startsWith('data:image/webp')) {
      out = canvas.toDataURL('image/jpeg', quality);
    }
    lastOut = out;
    lastW = w;
    lastH = h;

    const outB64 = out.split(',')[1] || '';
    if (outB64.length <= SAFE_MAX_BASE64_LEN) {
      return { dataUrl: out, width: w, height: h, originalKept: false };
    }
  }

  return { dataUrl: lastOut, width: lastW, height: lastH, originalKept: false };
}

export async function compressImageToDataUrl(file) {
  const { dataUrl } = await compressImageWithMeta(file);
  return dataUrl;
}

export const COURIER_OPTIONS = [
  { value: 'auto', label: 'Auto-Detect' },
  { value: 'shiprocket', label: 'Shiprocket' },
  { value: 'delhivery', label: 'Delhivery' },
  { value: 'bluedart', label: 'BlueDart' },
  { value: 'dtdc', label: 'DTDC' },
  { value: 'indiapost', label: 'India Post' },
  { value: 'ekart', label: 'Ekart' },
  { value: 'xpressbees', label: 'XpressBees' },
  { value: 'ecomexpress', label: 'Ecom Express' },
  { value: 'shadowfax', label: 'Shadowfax' },
  { value: 'other', label: 'Other Courier' },
];

export const SHIPMENT_STAGES = [
  { key: 'packed', label: 'Processing' },
  { key: 'picked_up', label: 'Picked Up' },
  { key: 'in_transit', label: 'In Transit' },
  { key: 'delivered', label: 'Delivered' },
];

export function getShipmentStageIndex(status, trackingStage) {
  const s = String(trackingStage || status || '').toLowerCase();
  if (s === 'delivered') return 3;
  if (s === 'in_transit' || s === 'shipped' || s === 'dispatched') return 2;
  if (s === 'picked_up') return 1;
  if (s === 'packed') return 0;
  return -1;
}

export const ORDER_STATUS_META = {
  pending: { label: 'Pending', color: '#E6C665', step: -1 },
  confirmed: { label: 'Confirmed', color: '#D4AF37', step: -1 },
  packed: { label: 'Processing', color: '#F3E2A9', step: 0 },
  picked_up: { label: 'Picked Up', color: '#38BDF8', step: 1 },
  in_transit: { label: 'In Transit', color: '#D4AF37', step: 2 },
  shipped: { label: 'In Transit', color: '#D4AF37', step: 2 },
  delivered: { label: 'Delivered', color: '#22C55E', step: 3 },
  cancelled: { label: 'Cancelled', color: '#EF4444', step: -1 },
};

export const PREORDER_LISTING_STATUS_META = {
  open: { label: 'Open for Pre-Order', color: '#22C55E' },
  closing_soon: { label: 'Closing Soon', color: '#D4AF37' },
  closed: { label: 'Closed', color: '#EF4444' },
};

export const PREORDER_BOOKING_STATUS_META = {
  advance_pending: { label: 'Advance Pending', color: '#E6C665', step: -1 },
  advance_paid: { label: 'Advance Paid', color: '#D4AF37', step: -1 },
  arrived: { label: 'Arrived — Balance Due', color: '#F3E2A9', step: -1 },
  balance_paid: { label: 'Balance Paid', color: '#38BDF8', step: -1 },
  packed: { label: 'Processing', color: '#F3E2A9', step: 0 },
  picked_up: { label: 'Picked Up', color: '#38BDF8', step: 1 },
  in_transit: { label: 'In Transit', color: '#D4AF37', step: 2 },
  dispatched: { label: 'In Transit', color: '#D4AF37', step: 2 },
  delivered: { label: 'Delivered', color: '#22C55E', step: 3 },
  cancelled: { label: 'Cancelled', color: '#EF4444', step: -1 },
};
