import React from 'react';

function renderInlineBold(text) {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={i} style={{ color: 'var(--ink-primary)', fontWeight: 600 }}>
        {part.slice(2, -2)}
      </strong>
    ) : (
      part
    )
  );
}

export default function FormattedText({ text, style }) {
  const raw = String(text || '').trim();
  if (!raw) return null;
  const lines = raw.split(/\r?\n/);
  const blocks = [];
  let bullets = [];

  function flushBullets(key) {
    if (!bullets.length) return;
    blocks.push(
      <ul
        key={`ul-${key}`}
        style={{
          margin: '8px 0 14px 18px',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          color: '#c9c4b9',
          fontSize: '0.94rem',
          lineHeight: 1.6,
        }}
      >
        {bullets.map((b, idx) => (
          <li key={idx}>{renderInlineBold(b)}</li>
        ))}
      </ul>
    );
    bullets = [];
  }

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flushBullets(idx);
      return;
    }
    if (/^[-•*]\s+/.test(trimmed)) {
      bullets.push(trimmed.replace(/^[-•*]\s+/, ''));
    } else {
      flushBullets(idx);
      blocks.push(
        <p
          key={`p-${idx}`}
          style={{
            color: '#c9c4b9',
            marginBottom: 10,
            lineHeight: 1.68,
            fontSize: '0.95rem',
          }}
        >
          {renderInlineBold(trimmed)}
        </p>
      );
    }
  });
  flushBullets('end');

  return <div style={{ marginTop: 20, ...(style || {}) }}>{blocks}</div>;
}
