import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import PageMeta from '../components/PageMeta';

const FAQS = [
  {
    q: 'Are your die-cast models authentic?',
    a: 'Yes. We stock genuine retail castings sourced through trusted channels. We do not sell counterfeits or repacked items.',
  },
  {
    q: 'How do you protect card corners and display boxes during shipping?',
    a: 'Every model is wrapped in bubble cushioning and shipped inside a rigid corrugated box with padding so your cards and boxes stay crisp.',
  },
  {
    q: 'Can I request extra photos before paying?',
    a: 'Yes! Tap the WhatsApp button on any product page and we will share clear photos of the actual piece before dispatch.',
  },
  {
    q: 'Do you ship across India?',
    a: 'Yes, we ship to serviceable PIN codes across India via reliable courier partners.',
  },
  {
    q: 'What payment methods are accepted?',
    a: 'You can place orders using UPI with WhatsApp confirmation, Cash on Delivery (where eligible), or online card/UPI checkout when Razorpay is activated.',
  },
  {
    q: 'Can I cancel my order after placing it?',
    a: 'Orders can be cancelled before they are packed or dispatched. Message us quickly on WhatsApp with your Order ID and we will assist you.',
  },
];

export default function FaqPage() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <>
      <PageMeta title="FAQ" description="Frequently asked questions about ordering, shipping, authenticity, and WhatsApp support at Orvexa Collectibles." />
      <div className="shop-header">
        <div className="container">
          <span className="eyebrow blue">Help Center</span>
          <h1 className="section-title">Frequently Asked Questions</h1>
        </div>
      </div>

      <div className="container section-sm" style={{ maxWidth: 820 }}>
        <div className="stack-sm">
          {FAQS.map((item, i) => {
            const isOpen = openIdx === i;
            return (
              <div
                key={item.q}
                className="panel"
                style={{ padding: 0, overflow: 'hidden' }}
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : i)}
                  style={{
                    width: '100%',
                    padding: '20px 22px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    textAlign: 'left',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 600,
                    fontSize: '1.02rem',
                  }}
                >
                  {item.q}
                  <ChevronDown
                    size={18}
                    style={{
                      transform: isOpen ? 'rotate(180deg)' : 'none',
                      transition: 'transform 220ms ease',
                      color: 'var(--accent-orange)',
                      flexShrink: 0,
                    }}
                  />
                </button>
                {isOpen && (
                  <div
                    style={{
                      padding: '0 22px 20px',
                      color: 'var(--ink-secondary)',
                      fontSize: '0.94rem',
                      lineHeight: 1.65,
                    }}
                  >
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
