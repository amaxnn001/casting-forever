import React, { useEffect, useState } from 'react';
import { api } from './api.js';
import BookingSection from './components/BookingSection.jsx';
import AdminPortal from './components/AdminPortal.jsx';

export default function App() {
  const [services, setServices] = useState([]);
  const [packages, setPackages] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [testimonials, setTestimonials] = useState([]);

  const [serviceFilter, setServiceFilter] = useState('All');
  const [packageFilter, setPackageFilter] = useState('All');
  const [galleryFilter, setGalleryFilter] = useState('All');

  const [selectedServiceSlug, setSelectedServiceSlug] = useState('baby-hand-foot-casting');
  const [selectedPackageName, setSelectedPackageName] = useState('');

  const [lightboxItem, setLightboxItem] = useState(null);
  const [adminOpen, setAdminOpen] = useState(false);

  const [reviewForm, setReviewForm] = useState({
    parent_name: '',
    city: '',
    service_used: '3D Baby Hand & Foot Casting',
    rating: 5,
    quote: ''
  });
  const [reviewAdded, setReviewAdded] = useState(false);

  async function loadAllData() {
    const [svc, pkg, gal, test] = await Promise.all([
      api.getServices('All'),
      api.getPackages('All'),
      api.getGallery('All'),
      api.getTestimonials()
    ]);
    setServices(svc);
    setPackages(pkg);
    setGallery(gal);
    setTestimonials(test);
  }

  useEffect(() => {
    loadAllData().catch(console.error);
  }, []);

  const visibleServices =
    serviceFilter === 'All'
      ? services
      : services.filter((s) => s.category === serviceFilter);

  const visiblePackages =
    packageFilter === 'All'
      ? packages
      : packages.filter((p) => p.category === packageFilter);

  const visibleGallery =
    galleryFilter === 'All'
      ? gallery
      : gallery.filter((g) => g.category === galleryFilter);

  function jumpToBooking(serviceSlug, packageName = '') {
    if (serviceSlug) setSelectedServiceSlug(serviceSlug);
    setSelectedPackageName(packageName);
    const el = document.getElementById('booking');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }

  async function handleReviewSubmit(e) {
    e.preventDefault();
    const created = await api.createTestimonial(reviewForm);
    setTestimonials((prev) => [created, ...prev]);
    setReviewForm({
      parent_name: '',
      city: '',
      service_used: '3D Baby Hand & Foot Casting',
      rating: 5,
      quote: ''
    });
    setReviewAdded(true);
    setTimeout(() => setReviewAdded(false), 4000);
  }

  return (
    <div>
      {/* Top Announcement Bar */}
      <div className="top-banner">
        <span>100% Organic Baby-Safe Alginate</span> • Home & Hospital Bedside Visits across{' '}
        <span>Delhi NCR, Gurugram, Noida, Chandigarh & Jaipur</span> • Certified 5-Star Keepsakes
      </div>

      {/* Sticky Header */}
      <header className="navbar">
        <div className="container nav-inner">
          <a href="#top" className="brand">
            <img
              src="/images/casting-forever-emblem.webp"
              alt="Casting Forever Emblem"
              className="brand-emblem"
            />
            <div className="brand-text">
              <span className="brand-name">Casting Forever</span>
              <span className="brand-tag">3D Keepsakes & Maternity Studio</span>
            </div>
          </a>

          <nav className="nav-links">
            <a href="#services">Services</a>
            <a href="#process">Safety & Craft</a>
            <a href="#packages">Packages</a>
            <a href="#gallery">Gallery</a>
            <a href="#reviews">Reviews</a>
            <a href="#tracker">Track Order</a>
          </nav>

          <div className="nav-actions">
            <button className="btn btn-outline btn-sm" onClick={() => setAdminOpen(true)}>
              Studio Admin
            </button>
            <button
              className="btn btn-gold btn-sm"
              onClick={() => jumpToBooking('baby-hand-foot-casting', '')}
            >
              Book Session
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="top" className="hero">
        <div className="container hero-grid">
          <div>
            <div className="hero-badge">
              <img src="/images/casting-forever-emblem.webp" alt="5-Star Seal" />
              India’s Bespoke 3D Casting & Maternity Studio
            </div>

            <h1>
              Preserve Tiny Fingers, <em>Forever in Gold</em>
            </h1>

            <p className="hero-lead">
              From museum-grade 3D baby hand &amp; foot shadowboxes and intertwined couple
              sculptures to fine-art maternity, hospital Fresh 48, and newborn photography—crafted
              with 100% baby-safe organic moulds.
            </p>

            <div className="hero-ctas">
              <button
                className="btn btn-gold"
                onClick={() => jumpToBooking('baby-hand-foot-casting', 'Forever Royal Keepsake (2+2)')}
              >
                Book a Home or Studio Session
              </button>
              <a href="#packages" className="btn btn-outline">
                View Packages &amp; Pricing
              </a>
            </div>

            <div className="trust-pills">
              <div className="trust-pill">
                <strong>4,800+</strong>
                <span>Families &amp; Newborn Casts</span>
              </div>
              <div className="trust-pill">
                <strong>90 Secs</strong>
                <span>Hypoallergenic Impression</span>
              </div>
              <div className="trust-pill">
                <strong>7+ Hospitals</strong>
                <span>Bedside Fresh 48 Coverage</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-photo-card">
              <img
                src="/images/hero-casting.jpg"
                alt="Casting Forever 3D Gold Baby Hand and Foot Keepsake"
                className="main-photo"
              />
              <div className="hero-floating-crest">
                <img src="/images/casting-forever-emblem.webp" alt="Casting Forever Gold Seal" />
                <div>
                  <div className="title">5-Star Heirloom Craft</div>
                  <div className="sub">Non-Toxic • Lifetime Finish</div>
                </div>
              </div>
              <div className="hero-floating-card">
                <div>
                  <strong style={{ fontSize: '0.96rem', display: 'block' }}>
                    Maternity + Newborn + 3D Cast Trio
                  </strong>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Studio at Emerald Plaza, Sector 65, Gurugram &amp; Home Visits
                  </span>
                </div>
                <button
                  className="btn btn-dark btn-sm"
                  onClick={() => jumpToBooking('maternity-photography', 'Royal Maternity + Newborn + Casting')}
                >
                  Reserve
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Partner Hospitals & Service Cities */}
      <div className="partners-strip">
        <div className="container partners-inner">
          <span className="partners-label">Trusted Across Partner Hospitals</span>
          <div className="partners-list">
            <span>Cloudnine</span>
            <span>•</span>
            <span>Fortis La Femme</span>
            <span>•</span>
            <span>Apollo Cradle</span>
            <span>•</span>
            <span>Max Healthcare</span>
            <span>•</span>
            <span>CK Birla Hospital</span>
            <span>•</span>
            <span>Artemis</span>
            <span>•</span>
            <span>Manipal</span>
          </div>
        </div>
      </div>

      {/* Signature Services */}
      <section id="services" className="section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Signature Offerings</span>
            <h2>Every Milestone Sculpted &amp; Photographed</h2>
            <p>
              Whether you want a delicate newborn 3D cast at your hospital bedside or a full
              couture maternity and milestone shoot, every detail is handled with warmth and care.
            </p>
          </div>

          <div className="filter-tabs">
            {['All', '3D Casting', 'Photography', 'Hospital'].map((cat) => (
              <button
                key={cat}
                className={`filter-tab ${serviceFilter === cat ? 'active' : ''}`}
                onClick={() => setServiceFilter(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="cards-grid-3">
            {visibleServices.map((svc) => (
              <article key={svc.id} className="service-card">
                <div className="service-img-wrap">
                  <img src={svc.image_url} alt={svc.title} />
                  <span className="service-cat-pill">{svc.category}</span>
                </div>
                <div className="service-body">
                  <h3>{svc.title}</h3>
                  <div className="service-sub">{svc.subtitle}</div>
                  <p className="service-desc">{svc.description}</p>
                  <ul className="check-list">
                    {svc.highlights.map((h, i) => (
                      <li key={i}>
                        <span className="check-icon">✓</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="service-footer">
                    <div className="price-tag">
                      ₹{svc.price_min.toLocaleString('en-IN')} – ₹{svc.price_max.toLocaleString('en-IN')}
                      <span>{svc.duration}</span>
                    </div>
                    <button
                      className="btn btn-gold btn-sm"
                      onClick={() => jumpToBooking(svc.slug, '')}
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4-Step Craftsmanship & Safety Process */}
      <section id="process" className="section section-dark">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Safety &amp; Craftsmanship</span>
            <h2>How Casting Forever Creates Your Heirloom</h2>
            <p>
              Designed around newborn comfort—quick, warm, organic impressions transformed by our
              sculpting artisans into timeless metallic keepsakes.
            </p>
          </div>

          <div className="steps-grid">
            <div className="step-card">
              <div className="step-num">01</div>
              <h3>90-Second Safe Mould</h3>
              <p>
                We mix food-grade, seaweed-derived organic alginate with warm water. Your baby stays
                peacefully asleep while every tiny crease is captured gently.
              </p>
            </div>
            <div className="step-card">
              <div className="step-num">02</div>
              <h3>Museum-Grade Pour</h3>
              <p>
                High-density architectural stone resin is poured inside the mould to preserve
                fingernails, knuckle dimples, and palm lines without air bubbles.
              </p>
            </div>
            <div className="step-card">
              <div className="step-num">03</div>
              <h3>Hand-Gilded Finish</h3>
              <p>
                Our artisans cure, hand-sand, and coat each cast in Champagne Gold, Rose Gold,
                Antique Bronze, or Pearl Silver sealed against tarnish.
              </p>
            </div>
            <div className="step-card">
              <div className="step-num">04</div>
              <h3>Shadowbox &amp; Delivery</h3>
              <p>
                Mounted in seasoned Teak or Walnut frames with velvet backing, custom engraved brass
                nameplate, and safely delivered to your doorstep.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Packages & Pricing */}
      <section id="packages" className="section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Transparent Packages</span>
            <h2>Curated Casting &amp; Photography Collections</h2>
            <p>
              Zero hidden fees—every package includes home or studio session coordination, custom
              finishing, and archival delivery.
            </p>
          </div>

          <div className="filter-tabs">
            {['All', '3D Casting', 'Photography', 'Combo'].map((cat) => (
              <button
                key={cat}
                className={`filter-tab ${packageFilter === cat ? 'active' : ''}`}
                onClick={() => setPackageFilter(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="cards-grid-3">
            {visiblePackages.map((pkg) => (
              <div key={pkg.id} className={`package-card ${pkg.popular ? 'popular' : ''}`}>
                <span className="pkg-badge">{pkg.badge || pkg.category}</span>
                <h3>{pkg.name}</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{pkg.description}</p>
                <div className="pkg-price-row">
                  <span className="pkg-price">₹{pkg.price.toLocaleString('en-IN')}</span>
                  {pkg.original_price && (
                    <span className="pkg-strike">₹{pkg.original_price.toLocaleString('en-IN')}</span>
                  )}
                </div>
                <ul className="check-list">
                  {pkg.includes.map((inc, idx) => (
                    <li key={idx}>
                      <span className="check-icon">✓</span>
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
                <button
                  className={`btn ${pkg.popular ? 'btn-gold' : 'btn-dark'}`}
                  style={{ marginTop: 'auto', width: '100%' }}
                  onClick={() =>
                    jumpToBooking(
                      pkg.category === '3D Casting'
                        ? 'baby-hand-foot-casting'
                        : pkg.category === 'Combo'
                        ? 'maternity-photography'
                        : 'newborn-studio-shoot',
                      pkg.name
                    )
                  }
                >
                  Select This Package
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Curated Gallery */}
      <section id="gallery" className="section section-alt">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Heirloom Showcase</span>
            <h2>Real Casts &amp; Portraits Created for Families</h2>
            <p>Click any showcase piece to inspect finish specifications, city, and story.</p>
          </div>

          <div className="filter-tabs">
            {['All', 'Baby Casting', 'Couple & Family', 'Maternity & Newborn'].map((cat) => (
              <button
                key={cat}
                className={`filter-tab ${galleryFilter === cat ? 'active' : ''}`}
                onClick={() => setGalleryFilter(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="cards-grid-3">
            {visibleGallery.map((item) => (
              <div
                key={item.id}
                className="gallery-card"
                onClick={() => setLightboxItem(item)}
              >
                <img src={item.image_url} alt={item.title} />
                <div className="gallery-overlay">
                  <div className="gallery-meta">{item.finish_style}</div>
                  <h4>{item.title}</h4>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {item.city} • Click to view story
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Booking & Tracker Section */}
      <BookingSection
        services={services}
        packages={packages}
        selectedServiceSlug={selectedServiceSlug}
        selectedPackageName={selectedPackageName}
      />

      {/* Testimonials & Leave a Review */}
      <section id="reviews" className="section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Parent Love</span>
            <h2>Stories From Families Across India</h2>
            <p>Rated 4.9/5 across 4,800+ baby casting and maternity sessions.</p>
          </div>

          <div className="testimonials-grid" style={{ marginBottom: '36px' }}>
            {testimonials.map((t) => (
              <div key={t.id} className="testimonial-card">
                <div className="stars">{'★'.repeat(t.rating || 5)}</div>
                <p className="testimonial-quote">“{t.quote}”</p>
                <div className="testimonial-author">{t.parent_name}</div>
                <div className="testimonial-meta">
                  {t.city} • {t.service_used}
                </div>
              </div>
            ))}
          </div>

          <div className="panel-card" style={{ maxWidth: '760px', margin: '0 auto' }}>
            <h3 style={{ fontSize: '1.6rem', marginBottom: '6px' }}>Share Your Casting Forever Experience</h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
              Recently received your 3D keepsake or newborn gallery? Post a verified review below.
            </p>
            {reviewAdded && (
              <div className="alert-success">
                Thank you! Your review has been published to our wall of love.
              </div>
            )}
            <form onSubmit={handleReviewSubmit} className="form-grid">
              <div className="field">
                <label>Your Name *</label>
                <input
                  required
                  placeholder="e.g., Ritu & Ankit Kapoor"
                  value={reviewForm.parent_name}
                  onChange={(e) => setReviewForm({ ...reviewForm, parent_name: e.target.value })}
                />
              </div>
              <div className="field">
                <label>City *</label>
                <input
                  required
                  placeholder="e.g., Gurugram"
                  value={reviewForm.city}
                  onChange={(e) => setReviewForm({ ...reviewForm, city: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Service Used *</label>
                <input
                  required
                  value={reviewForm.service_used}
                  onChange={(e) => setReviewForm({ ...reviewForm, service_used: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Rating</label>
                <select
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                >
                  <option value={5}>5 Stars — Extraordinary</option>
                  <option value={4}>4 Stars — Great</option>
                </select>
              </div>
              <div className="field full">
                <label>Your Experience *</label>
                <textarea
                  required
                  rows={2}
                  placeholder="Tell expecting or new parents what you loved most..."
                  value={reviewForm.quote}
                  onChange={(e) => setReviewForm({ ...reviewForm, quote: e.target.value })}
                />
              </div>
              <div className="field full">
                <button type="submit" className="btn btn-dark btn-sm" style={{ alignSelf: 'flex-start' }}>
                  Publish Review
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                <img
                  src="/images/casting-forever-emblem.webp"
                  alt="Casting Forever Crest"
                  className="brand-emblem"
                />
                <div>
                  <div className="serif" style={{ fontSize: '1.5rem', color: '#fff', fontWeight: 700 }}>
                    Casting Forever
                  </div>
                  <div style={{ fontSize: '0.7rem', letterSpacing: '0.16em', color: 'var(--gold-light)' }}>
                    3D KEEPSAKES &amp; STUDIO
                  </div>
                </div>
              </div>
              <p style={{ fontSize: '0.88rem', color: '#bfb29f', maxWidth: '340px' }}>
                Preserving life’s smallest fingers, couple clasps, and motherhood milestones with
                organic baby-safe moulds and fine-art photography.
              </p>
            </div>

            <div>
              <h4>Studio Address</h4>
              <ul>
                <li>Emerald Plaza, Sector 65</li>
                <li>Golf Course Extension Road</li>
                <li>Gurugram, Haryana 122102</li>
                <li>Open Tue–Sun: 10 AM – 7:30 PM</li>
              </ul>
            </div>

            <div>
              <h4>Cities We Serve</h4>
              <ul>
                <li>Gurugram &amp; South Delhi</li>
                <li>Noida &amp; Greater Noida</li>
                <li>Faridabad &amp; Ghaziabad</li>
                <li>Chandigarh, Mohali &amp; Jaipur</li>
              </ul>
            </div>

            <div>
              <h4>Concierge Desk</h4>
              <ul>
                <li>+91 98110 45678</li>
                <li>+91 92051 88155</li>
                <li>care@castingforever.in</li>
                <li>
                  <button
                    className="btn btn-outline btn-sm"
                    style={{ color: 'var(--gold-light)', borderColor: 'rgba(231,200,125,0.4)', marginTop: '6px' }}
                    onClick={() => setAdminOpen(true)}
                  >
                    Open Studio Admin
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© 2026 Casting Forever Studio. All rights reserved.</span>
            <span>Crafted with 100% Organic Baby-Safe Alginate • Full-Stack Live Database</span>
          </div>
        </div>
      </footer>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div className="modal-backdrop" onClick={() => setLightboxItem(null)}>
          <div className="modal-panel" style={{ maxWidth: '720px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <div className="gallery-meta">{lightboxItem.finish_style}</div>
                <h3 style={{ fontSize: '1.75rem' }}>{lightboxItem.title}</h3>
              </div>
              <button className="close-btn" onClick={() => setLightboxItem(null)}>×</button>
            </div>
            <img
              src={lightboxItem.image_url}
              alt={lightboxItem.title}
              style={{ width: '100%', maxHeight: '380px', objectFit: 'cover', borderRadius: '14px', marginBottom: '16px' }}
            />
            <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', marginBottom: '18px' }}>
              {lightboxItem.story} — <strong>{lightboxItem.city}</strong>
            </p>
            <button
              className="btn btn-gold"
              onClick={() => {
                setLightboxItem(null);
                jumpToBooking('baby-hand-foot-casting', '');
              }}
            >
              Book a Similar Keepsake
            </button>
          </div>
        </div>
      )}

      {/* Admin Portal Modal */}
      {adminOpen && (
        <AdminPortal
          onClose={() => setAdminOpen(false)}
          onDataChanged={loadAllData}
        />
      )}
    </div>
  );
}
