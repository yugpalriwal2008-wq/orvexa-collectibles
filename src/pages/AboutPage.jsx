import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PageMeta from '../components/PageMeta';

export default function AboutPage() {
  return (
    <>
      <PageMeta
        title="About Us"
        description="Learn about Orvexa Collectibles — an independent Indian die-cast retail showroom dedicated to authentic scale model cars."
      />

      <div className="shop-header">
        <div className="container">
          <span className="eyebrow">Our Story</span>
          <h1 className="section-title">Built by Enthusiasts. Curated for Collectors.</h1>
        </div>
      </div>

      <div className="container section-sm">
        <div className="pdp-grid" style={{ paddingTop: 12 }}>
          <div className="prose">
            <p>
              <strong>ORVEXA COLLECTIBLES</strong> started with a straightforward goal: give car
              enthusiasts and die-cast collectors across India a clean, trustworthy destination to
              buy authentic scale models without inflated hype or careless shipping.
            </p>
            <p>
              Whether you are hunting for fresh Hot Wheels mainlines, metal-base premiums, elusive
              Super Treasure Hunts, precision-scaled Mini GT castings, large-scale Bburago
              showpieces, or classic Matchbox editions, we curate every shelf with care.
            </p>

            <h2>How We Pack &amp; Deliver</h2>
            <p>
              We know that for collectors, card corners and window boxes matter just as much as the
              car inside. Every order is wrapped in protective cushioning and sealed inside a sturdy
              corrugated outer box before leaving our desk.
            </p>

            <h2>Independent Retailer Statement</h2>
            <p>
              Orvexa Collectibles is an independent retail store serving collectors throughout
              India. We are not officially affiliated with, endorsed by, or sponsored by Hot Wheels,
              Mattel, Mini GT, Bburago, Matchbox, or any automotive manufacturer. Brand names are
              referenced solely to accurately identify genuine retail models.
            </p>

            <div style={{ marginTop: 28 }}>
              <Link to="/shop" className="btn btn-primary">
                Explore the Collection
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          <div className="pdp-main-img">
            <img src="/images/cta-showcase.jpg" alt="Die-cast scale model showcase display" />
          </div>
        </div>
      </div>
    </>
  );
}
