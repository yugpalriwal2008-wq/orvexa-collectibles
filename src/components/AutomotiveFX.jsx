import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { playExhaustBlip, playRevBlip, unlockAudio } from '../lib/carSound';

const CAR_EMOJIS = ['🏎️'];

function buildLaunchCars(burstId) {
  const count = 14;
  return Array.from({ length: count }, (_, idx) => {
    const lanePct = 4 + idx * (92 / count) + (Math.random() * 4 - 2);
    return {
      id: `${burstId}-${idx}`,
      emoji: '🏎️',
      left: `${Math.min(94, Math.max(3, lanePct))}%`,
      delay: `${(Math.random() * 1.1).toFixed(2)}s`,
      duration: `${(4.75 + Math.random() * 0.5).toFixed(2)}s`,
      size: `${(1.85 + Math.random() * 0.95).toFixed(2)}rem`,
      drift: `${Math.round(Math.random() * 56 - 28)}px`,
      tilt: `${Math.round(Math.random() * 20 - 10)}deg`,
    };
  });
}

export default function AutomotiveFX() {
  const location = useLocation();
  const [rpmKey, setRpmKey] = useState(0);
  const [cars, setCars] = useState([]);
  const [ripples, setRipples] = useState([]);

  // RPM gold light sweep on route changes
  useEffect(() => {
    setRpmKey((k) => k + 1);
  }, [location.pathname]);

  // Unlock AudioContext on first user interaction for instant mobile/Safari playback
  useEffect(() => {
    const onFirstGesture = () => {
      unlockAudio();
      document.removeEventListener('pointerdown', onFirstGesture, true);
      document.removeEventListener('touchstart', onFirstGesture, true);
      document.removeEventListener('keydown', onFirstGesture, true);
    };
    document.addEventListener('pointerdown', onFirstGesture, { capture: true, passive: true });
    document.addEventListener('touchstart', onFirstGesture, { capture: true, passive: true });
    document.addEventListener('keydown', onFirstGesture, { capture: true, passive: true });
    return () => {
      document.removeEventListener('pointerdown', onFirstGesture, true);
      document.removeEventListener('touchstart', onFirstGesture, true);
      document.removeEventListener('keydown', onFirstGesture, true);
    };
  }, []);

  // Order confirmation rising F1 emoji burst (~5s bottom to top)
  useEffect(() => {
    let cleanupTimer = null;
    const handleLaunch = () => {
      const burstId = Date.now();
      const batch = buildLaunchCars(burstId);
      setCars((prev) => [...prev.slice(-14), ...batch]);
      if (cleanupTimer) clearTimeout(cleanupTimer);
      cleanupTimer = setTimeout(() => {
        setCars((prev) => prev.filter((c) => !c.id.startsWith(`${burstId}-`)));
      }, 7200);
    };
    window.addEventListener('orvexa:car-launch', handleLaunch);
    return () => {
      window.removeEventListener('orvexa:car-launch', handleLaunch);
      if (cleanupTimer) clearTimeout(cleanupTimer);
    };
  }, []);

  // Global car sound + gold exhaust ripple on EVERY button / interactive element click
  useEffect(() => {
    const handleClick = (e) => {
      const target = e.target?.closest?.(
        'button, a, select, summary, input[type="radio"], input[type="checkbox"], input[type="submit"], input[type="button"], [role="button"], .btn, .icon-btn, .tag, .category-card, .payment-option'
      );
      if (!target) return;
      if (target.dataset?.noCarSfx === 'true') return;
      if (target.disabled) return;

      const isPrimary =
        target.classList?.contains('btn-primary') ||
        target.classList?.contains('btn-blue') ||
        target.classList?.contains('btn-whatsapp') ||
        target.classList?.contains('wa-fab') ||
        target.getAttribute('type') === 'submit';

      if (isPrimary) {
        playRevBlip();
      } else {
        playExhaustBlip();
      }

      if (typeof e.clientX === 'number' && typeof e.clientY === 'number' && e.clientX > 0) {
        const id = `${Date.now()}-${Math.random()}`;
        setRipples((prev) => [...prev.slice(-5), { id, x: e.clientX, y: e.clientY, primary: isPrimary }]);
        setTimeout(() => {
          setRipples((prev) => prev.filter((r) => r.id !== id));
        }, 480);
      }
    };

    document.addEventListener('click', handleClick, { capture: true, passive: true });
    return () => document.removeEventListener('click', handleClick, true);
  }, []);

  return (
    <>
      <div key={rpmKey} className="rpm-sweep-bar" aria-hidden="true" />

      {ripples.map((r) => (
        <span
          key={r.id}
          className={`orvexa-click-ring ${r.primary ? 'primary' : ''}`}
          style={{ left: r.x, top: r.y }}
          aria-hidden="true"
        />
      ))}

      {cars.length > 0 && (
        <div className="car-launch-overlay" aria-hidden="true">
          {cars.map((car) => (
            <span
              key={car.id}
              className="car-launch-item"
              style={{
                left: car.left,
                fontSize: car.size,
                animationDelay: car.delay,
                animationDuration: car.duration,
                '--car-drift': car.drift,
                '--car-tilt': car.tilt,
              }}
            >
              {car.emoji}
            </span>
          ))}
        </div>
      )}
    </>
  );
}
