import React from 'react';
import { PackageCheck, Truck, Navigation, CheckCircle2 } from 'lucide-react';
import { SHIPMENT_STAGES, getShipmentStageIndex } from '../lib/format';

const STAGE_ICONS = {
  packed: PackageCheck,
  picked_up: Truck,
  in_transit: Navigation,
  delivered: CheckCircle2,
};

export default function ShipmentTracker({ status, trackingStage, compact = false }) {
  const activeIdx = getShipmentStageIndex(status, trackingStage);

  return (
    <div
      className={`shipment-stepper ${compact ? 'compact' : ''}`}
      aria-label="Shipment tracking stages"
    >
      {SHIPMENT_STAGES.map((stage, idx) => {
        const Icon = STAGE_ICONS[stage.key];
        const done = activeIdx >= idx;
        const current = activeIdx === idx;
        return (
          <div
            key={stage.key}
            className={`shipment-step ${done ? 'done' : ''} ${current ? 'current' : ''}`}
          >
            {idx > 0 && (
              <div className={`shipment-line ${activeIdx >= idx ? 'done' : ''}`} aria-hidden="true" />
            )}
            <div className="shipment-dot">
              <Icon size={compact ? 12 : 14} />
            </div>
            <span className="shipment-label">{stage.label}</span>
          </div>
        );
      })}
    </div>
  );
}
