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

export function compressImageToDataUrl(file, maxDim = 1200, quality = 0.84) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const longest = Math.max(img.width, img.height);
        const scale = longest > maxDim ? maxDim / longest : 1;
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const out = canvas.toDataURL('image/webp', quality);
        resolve(out.length > 50 ? out : canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Could not decode image file.'));
      img.src = ev.target.result;
    };
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

export const ORDER_STATUS_META = {
  pending: { label: 'Pending Confirmation', color: '#E6C665', step: 0 },
  confirmed: { label: 'Confirmed', color: '#D4AF37', step: 1 },
  packed: { label: 'Packed Securely', color: '#F3E2A9', step: 2 },
  shipped: { label: 'Dispatched', color: '#C8A02E', step: 3 },
  delivered: { label: 'Delivered', color: '#22C55E', step: 4 },
  cancelled: { label: 'Cancelled', color: '#EF4444', step: -1 },
};

export const PREORDER_LISTING_STATUS_META = {
  open: { label: 'Open for Pre-Order', color: '#22C55E' },
  closing_soon: { label: 'Closing Soon', color: '#D4AF37' },
  closed: { label: 'Closed', color: '#EF4444' },
};

export const PREORDER_BOOKING_STATUS_META = {
  advance_pending: { label: 'Advance Pending', color: '#E6C665', step: 0 },
  advance_paid: { label: 'Advance Paid', color: '#D4AF37', step: 1 },
  arrived: { label: 'Arrived — Balance Due', color: '#F3E2A9', step: 2 },
  balance_paid: { label: 'Balance Paid', color: '#38BDF8', step: 3 },
  dispatched: { label: 'Dispatched', color: '#C8A02E', step: 4 },
  delivered: { label: 'Delivered', color: '#22C55E', step: 5 },
  cancelled: { label: 'Cancelled', color: '#EF4444', step: -1 },
};
