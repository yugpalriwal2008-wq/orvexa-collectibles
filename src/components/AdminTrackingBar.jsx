import React, { useEffect, useState } from 'react';
import { Truck, ExternalLink, Check } from 'lucide-react';
import { COURIER_OPTIONS } from '../lib/format';

export default function AdminTrackingBar({ record, onSave }) {
  const [courier, setCourier] = useState(record.courier || 'auto');
  const [trackingCode, setTrackingCode] = useState(record.trackingCode || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setCourier(record.courier || 'auto');
    setTrackingCode(record.trackingCode || '');
  }, [record.id, record.courier, record.trackingCode]);

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = trackingCode.trim();
    if (!trimmed) return;
    setSaving(true);
    try {
      await onSave(record.id, { courier, trackingCode: trimmed });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="tracking-bar">
      <Truck size={15} color="var(--gold-primary)" style={{ flexShrink: 0 }} />
      <select
        className="select"
        style={{ width: 'auto', minWidth: 132 }}
        value={courier}
        onChange={(e) => setCourier(e.target.value)}
        aria-label="Courier partner"
      >
        {COURIER_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <input
        className="input mono"
        style={{ flex: 1, minWidth: 170 }}
        value={trackingCode}
        onChange={(e) => setTrackingCode(e.target.value)}
        placeholder="Paste Tracking ID / AWB number"
        aria-label="Tracking ID or AWB number"
      />
      <button
        type="submit"
        className="btn btn-primary btn-sm"
        disabled={saving || !trackingCode.trim()}
      >
        <Check size={14} />
        {saving ? 'Saving...' : 'Save Tracking ID'}
      </button>
      {record.trackingUrl && (
        <a
          href={record.trackingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline btn-sm"
          title="Open courier tracking page"
        >
          <ExternalLink size={14} /> Courier Page
        </a>
      )}
    </form>
  );
}
