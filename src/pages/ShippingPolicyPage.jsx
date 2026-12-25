import React from 'react';
import { useStore } from '../context/StoreContext';
import PageMeta from '../components/PageMeta';
import { formatINR } from '../lib/format';

export default function ShippingPolicyPage() {
  const { settings } = useStore();
  return (
    <>
      <PageMeta title="Shipping Policy" description="Delivery charges, dispatch timelines, and protective packaging details across India." />
      <div className="shop-header">
        <div className="container">
          <span className="eyebrow">Policies</span>
          <h1 className="section-title">Shipping Policy</h1>
        </div>
      </div>
      <div className="container section-sm">
        <div className="prose">
          <h2>Shipping Charges</h2>
          <ul>
            <li>
              <strong>Standard Pan-India Shipping:</strong> {formatINR(settings.shippingFlatFee)} flat
              rate per order.
            </li>
            <li>
              <strong>Free Shipping:</strong> Automatically unlocked on orders of{' '}
              {formatINR(settings.freeShippingThreshold)} or more.
            </li>
            <li>
              <strong>Cash on Delivery (COD):</strong> Additional{' '}
              {formatINR(settings.codFee)} handling fee applies where serviceable.
            </li>
          </ul>

          <h2>Dispatch &amp; Delivery Timelines</h2>
          <p>
            Confirmed orders are typically packed and dispatched within <strong>1–2 business days</strong>.
            Estimated delivery is <strong>3–5 business days</strong> for major metro cities and{' '}
            <strong>5–8 business days</strong> for other serviceable PIN codes across India.
          </p>

          <h2>Collector-Grade Packaging</h2>
          <p>
            Every die-cast model is wrapped individually in protective bubble wrap and placed inside
            a sturdy corrugated outer shipping box with void fill to prevent shifting during transit.
            We never ship carded collectibles in thin polybags.
          </p>

          <h2>Tracking Your Shipment</h2>
          <p>
            Once dispatched, your courier AWB tracking code is added to your order record and can be
            checked anytime on our <strong>Track Your Order</strong> page using your Order ID and
            mobile number.
          </p>
        </div>
      </div>
    </>
  );
}
