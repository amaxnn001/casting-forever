import React, { useEffect, useState } from 'react';
import { api } from '../api.js';

const CITIES = [
  'Gurugram',
  'Delhi NCR',
  'Noida / Greater Noida',
  'Faridabad',
  'Ghaziabad',
  'Chandigarh / Mohali',
  'Jaipur'
];

const SLOTS = [
  '10:00 AM - 12:00 PM',
  '12:30 PM - 02:30 PM',
  '03:30 PM - 05:30 PM',
  '06:00 PM - 08:00 PM'
];

const FINISHES = [
  'Champagne Gold',
  'Rose Gold Pearl',
  'Antique Bronze',
  'Museum Pearl Silver',
  'Natural Fine-Art Matte'
];

export default function BookingSection({
  services,
  packages,
  selectedServiceSlug,
  selectedPackageName,
  onBookingCreated
}) {
  const [form, setForm] = useState({
    customer_name: '',
    phone: '',
    email: '',
    city: 'Gurugram',
    location_type: 'studio',
    hospital_or_address: '',
    service_slug: selectedServiceSlug || 'baby-hand-foot-casting',
    package_name: selectedPackageName || '',
    preferred_date: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
    preferred_slot: SLOTS[0],
    baby_age_or_stage: '',
    finish_preference: FINISHES[0],
    notes: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  // Tracker state
  const [trackQuery, setTrackQuery] = useState('');
  const [tracking, setTracking] = useState(false);
  const [trackError, setTrackError] = useState('');
  const [trackedResults, setTrackedResults] = useState([]);

  // Quick Callback Inquiry state
  const [inquiry, setInquiry] = useState({ name: '', phone: '', city: 'Gurugram', message: '' });
  const [inqDone, setInqDone] = useState(false);
  const [inqErr, setInqErr] = useState('');

  useEffect(() => {
    if (selectedServiceSlug) {
      setForm((prev) => ({ ...prev, service_slug: selectedServiceSlug }));
    }
  }, [selectedServiceSlug]);

  useEffect(() => {
    if (selectedPackageName !== undefined) {
      setForm((prev) => ({ ...prev, package_name: selectedPackageName }));
    }
  }, [selectedPackageName]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const created = await api.createBooking(form);
      setConfirmedBooking(created);
      setTrackQuery(created.booking_ref);
      onBookingCreated?.(created);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTrack(e) {
    e.preventDefault();
    if (!trackQuery.trim()) return;
    setTracking(true);
    setTrackError('');
    try {
      const rows = await api.trackBooking(trackQuery.trim());
      setTrackedResults(rows);
    } catch (err) {
      setTrackedResults([]);
      setTrackError(err.message);
    } finally {
      setTracking(false);
    }
  }

  async function handleInquirySubmit(e) {
    e.preventDefault();
    setInqErr('');
    setInqDone(false);
    try {
      await api.createInquiry(inquiry);
      setInqDone(true);
      setInquiry({ name: '', phone: '', city: 'Gurugram', message: '' });
    } catch (err) {
      setInqErr(err.message);
    }
  }

  return (
    <section id="booking" className="section section-alt">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">Reserve Your Session</span>
          <h2>Book Studio, Home or Hospital Bedside Session</h2>
          <p>
            Choose your preferred city and date—our baby-safe casting specialists and photographers
            arrive fully sanitised or welcome you at our Sector 65 flagship studio.
          </p>
        </div>

        <div className="booking-grid">
          <div className="panel-card">
            <h3 style={{ fontSize: '1.8rem', marginBottom: '6px' }}>Instant Session Reservation</h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '18px' }}>
              Generates a live Booking Reference ID stored in our studio database.
            </p>

            {error && <div className="alert-error">{error}</div>}

            <form onSubmit={handleSubmit} className="form-grid">
              <div className="field">
                <label>Parent / Client Name *</label>
                <input
                  required
                  placeholder="e.g., Priya Sharma"
                  value={form.customer_name}
                  onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                />
              </div>

              <div className="field">
                <label>Phone / WhatsApp *</label>
                <input
                  required
                  placeholder="+91 98110 XXXXX"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>

              <div className="field">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>

              <div className="field">
                <label>City *</label>
                <select
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>Session Type *</label>
                <select
                  value={form.location_type}
                  onChange={(e) => setForm({ ...form, location_type: e.target.value })}
                >
                  <option value="studio">Flagship Studio (Sector 65, Gurugram)</option>
                  <option value="home">Home Visit (Doorstep Specialist)</option>
                  <option value="hospital">Partner Hospital Bedside (Fresh 48)</option>
                </select>
              </div>

              <div className="field">
                <label>Hospital Name or Home Address</label>
                <input
                  placeholder="e.g., Cloudnine Sec 47 / DLF Phase 4"
                  value={form.hospital_or_address}
                  onChange={(e) => setForm({ ...form, hospital_or_address: e.target.value })}
                />
              </div>

              <div className="field">
                <label>Primary Service *</label>
                <select
                  value={form.service_slug}
                  onChange={(e) => setForm({ ...form, service_slug: e.target.value })}
                >
                  {services.map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>Package Selection (Optional)</label>
                <select
                  value={form.package_name}
                  onChange={(e) => setForm({ ...form, package_name: e.target.value })}
                >
                  <option value="">Standard Custom Quote</option>
                  {packages.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name} (₹{p.price.toLocaleString('en-IN')})
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>Preferred Date *</label>
                <input
                  type="date"
                  required
                  value={form.preferred_date}
                  onChange={(e) => setForm({ ...form, preferred_date: e.target.value })}
                />
              </div>

              <div className="field">
                <label>Preferred Time Slot *</label>
                <select
                  value={form.preferred_slot}
                  onChange={(e) => setForm({ ...form, preferred_slot: e.target.value })}
                >
                  {SLOTS.map((sl) => (
                    <option key={sl} value={sl}>{sl}</option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label>Baby Age / Pregnancy Stage</label>
                <input
                  placeholder="e.g., 14 Days Old / 32 Weeks / Couple"
                  value={form.baby_age_or_stage}
                  onChange={(e) => setForm({ ...form, baby_age_or_stage: e.target.value })}
                />
              </div>

              <div className="field">
                <label>Preferred Casting Finish</label>
                <select
                  value={form.finish_preference}
                  onChange={(e) => setForm({ ...form, finish_preference: e.target.value })}
                >
                  {FINISHES.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>

              <div className="field full">
                <label>Special Notes / Customisation</label>
                <textarea
                  rows={3}
                  placeholder="Engraving name, twin baby request, gown preferences, or hospital room notes..."
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </div>

              <div className="field full">
                <button type="submit" className="btn btn-gold" disabled={submitting}>
                  {submitting ? 'Confirming Reservation...' : 'Confirm Booking Request'}
                </button>
              </div>
            </form>

            {confirmedBooking && (
              <div className="confirmation-box">
                <strong style={{ fontSize: '1.05rem', color: 'var(--text-main)' }}>
                  Reservation Received — Thank You, {confirmedBooking.customer_name}!
                </strong>
                <div>
                  <span className="ref-code">{confirmedBooking.booking_ref}</span>
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  Estimated Package Value:{' '}
                  <strong>₹{Number(confirmedBooking.estimated_price).toLocaleString('en-IN')}</strong>{' '}
                  • Status: <span className={`status-pill status-${confirmedBooking.status}`}>{confirmedBooking.status}</span>
                </p>
                <p style={{ fontSize: '0.82rem', marginTop: '6px' }}>
                  Save your Reference ID above to track live studio confirmation on the right.
                </p>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
            {/* Live Booking Tracker */}
            <div id="tracker" className="panel-card">
              <h3 style={{ fontSize: '1.6rem', marginBottom: '6px' }}>Track Your Booking</h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
                Enter your Reference ID (try <code>CF-2026-1041</code>) or registered phone number.
              </p>

              <form onSubmit={handleTrack} style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                <input
                  style={{
                    flex: 1,
                    padding: '10px 13px',
                    borderRadius: '10px',
                    border: '1px solid #dfd6c9',
                    background: '#fcfaf7'
                  }}
                  placeholder="CF-2026-1041 or 9818211402"
                  value={trackQuery}
                  onChange={(e) => setTrackQuery(e.target.value)}
                />
                <button type="submit" className="btn btn-dark btn-sm" disabled={tracking}>
                  {tracking ? 'Checking...' : 'Track'}
                </button>
              </form>

              {trackError && <div className="alert-error">{trackError}</div>}

              {trackedResults.map((b) => (
                <div
                  key={b.id}
                  style={{
                    background: 'var(--bg-ivory)',
                    border: '1px solid var(--border-soft)',
                    borderRadius: '12px',
                    padding: '14px',
                    marginTop: '10px',
                    fontSize: '0.86rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <strong>{b.booking_ref}</strong>
                    <span className={`status-pill status-${b.status}`}>{b.status}</span>
                  </div>
                  <div><strong>Client:</strong> {b.customer_name} ({b.city})</div>
                  <div><strong>Service:</strong> {b.package_name || b.service_slug}</div>
                  <div><strong>Schedule:</strong> {b.preferred_date} • {b.preferred_slot}</div>
                  <div><strong>Mode:</strong> {b.location_type.toUpperCase()} {b.hospital_or_address ? `— ${b.hospital_or_address}` : ''}</div>
                  <div><strong>Finish:</strong> {b.finish_preference}</div>
                </div>
              ))}
            </div>

            {/* Quick Custom Quote / Callback */}
            <div className="panel-card">
              <h3 style={{ fontSize: '1.6rem', marginBottom: '6px' }}>Request a Studio Callback</h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
                Planning twin casts, a joint family frame, or urgent hospital dispatch? Leave a quick message.
              </p>

              {inqErr && <div className="alert-error">{inqErr}</div>}
              {inqDone && (
                <div className="alert-success">
                  Callback request saved! Our senior studio coordinator will reach out within 30 minutes.
                </div>
              )}

              <form onSubmit={handleInquirySubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div className="field">
                  <input
                    required
                    placeholder="Your Name"
                    value={inquiry.name}
                    onChange={(e) => setInquiry({ ...inquiry, name: e.target.value })}
                  />
                </div>
                <div className="field">
                  <input
                    required
                    placeholder="Mobile / WhatsApp Number"
                    value={inquiry.phone}
                    onChange={(e) => setInquiry({ ...inquiry, phone: e.target.value })}
                  />
                </div>
                <div className="field">
                  <select
                    value={inquiry.city}
                    onChange={(e) => setInquiry({ ...inquiry, city: e.target.value })}
                  >
                    {CITIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <textarea
                    required
                    rows={3}
                    placeholder="Tell us what you are looking for (e.g., due date, baby age, custom frame size)..."
                    value={inquiry.message}
                    onChange={(e) => setInquiry({ ...inquiry, message: e.target.value })}
                  />
                </div>
                <button type="submit" className="btn btn-outline">
                  Send Callback Request
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
