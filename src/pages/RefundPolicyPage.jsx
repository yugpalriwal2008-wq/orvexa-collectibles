import React from 'react';
import PageMeta from '../components/PageMeta';

export default function RefundPolicyPage() {
  return (
    <>
      <PageMeta title="Return & Refund Policy" description="Fair return, damage claim, and refund terms for die-cast collectibles ordered from Orvexa Collectibles." />
      <div className="shop-header">
        <div className="container">
          <span className="eyebrow">Policies</span>
          <h1 className="section-title">Return &amp; Refund Policy</h1>
        </div>
      </div>
      <div className="container section-sm">
        <div className="prose">
          <h2>Mandatory Unboxing Video</h2>
          <p>
            To protect both collectors and our store against transit damage, please record a{' '}
            <strong>continuous, uncut unboxing video</strong> starting from the sealed outer shipping
            box before opening any package. Claims without an unboxing video may not qualify for
            replacement or refund.
          </p>

          <h2>Eligible Returns &amp; Replacements</h2>
          <ul>
            <li>Wrong item received compared to your order confirmation.</li>
            <li>Severe transit damage verified via uncut unboxing video reported within 48 hours of delivery.</li>
            <li>Missing item from a multi-car order.</li>
          </ul>

          <h2>Non-Returnable Scenarios</h2>
          <p>
            Opened blister cards, minor factory paint variations typical of mass-produced die-cast
            models, and change-of-mind cancellations after dispatch are not eligible for return.
          </p>

          <h2>Refund Processing</h2>
          <p>
            Approved refunds are processed back to your original UPI account or payment method
            within <strong>5–7 business days</strong> after inspection or confirmation.
          </p>
        </div>
      </div>
    </>
  );
}
