import React, { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function AdminPortal({ onClose, onDataChanged }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cf_user') || 'null');
    } catch {
      return null;
    }
  });

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [tab, setTab] = useState('bookings');

  const [overview, setOverview] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');

  const [newPkg, setNewPkg] = useState({
    name: '',
    category: '3D Casting',
    price: '',
    original_price: '',
    badge: 'New Offer',
    description: '',
    includesText: 'Custom 3D cast\nShadowbox frame\nEngraved brass plaque'
  });

  const [newGallery, setNewGallery] = useState({
    title: '',
    category: 'Baby Casting',
    finish_style: 'Champagne Gold • Walnut Frame',
    city: 'Gurugram',
    image_url: '/images/baby-casting-frame.jpg',
    story: ''
  });

  const [actionMsg, setActionMsg] = useState('');

  async function loadAdminData(filter = statusFilter) {
    try {
      const [ov, bk, inq] = await Promise.all([
        api.adminOverview(),
        api.adminBookings(filter),
        api.adminInquiries()
      ]);
      setOverview(ov);
      setBookings(bk);
      setInquiries(inq);
    } catch (err) {
      if (err.message.toLowerCase().includes('token') || err.message.toLowerCase().includes('admin')) {
        handleLogout();
      }
    }
  }

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAdminData(statusFilter);
    }
  }, [user, statusFilter]);

  async function handleLogin(e) {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await api.login({ email, password });
      if (res.user.role !== 'admin') {
        setAuthError('This account is a customer account. Please use Studio Admin credentials.');
        return;
      }
      localStorage.setItem('cf_token', res.token);
      localStorage.setItem('cf_user', JSON.stringify(res.user));
      setUser(res.user);
    } catch (err) {
      setAuthError(err.message);
    }
  }

  function fillDemoAdmin() {
    setEmail('admin@castingforever.in');
    setPassword('Casting@2026');
  }

  function handleLogout() {
    localStorage.removeItem('cf_token');
    localStorage.removeItem('cf_user');
    setUser(null);
    setOverview(null);
  }

  async function handleBookingStatus(id, status) {
    await api.adminUpdateBooking(id, status);
    setActionMsg(`Booking #${id} marked as ${status}.`);
    loadAdminData();
  }

  async function handleDeleteBooking(id) {
    await api.adminDeleteBooking(id);
    setActionMsg(`Booking #${id} removed.`);
    loadAdminData();
  }

  async function handleInquiryStatus(id, status) {
    await api.adminUpdateInquiry(id, status);
    setActionMsg(`Inquiry #${id} marked as ${status}.`);
    loadAdminData();
  }

  async function handleAddPackage(e) {
    e.preventDefault();
    const includes = newPkg.includesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    await api.adminCreatePackage({
      name: newPkg.name,
      category: newPkg.category,
      price: Number(newPkg.price),
      original_price: newPkg.original_price ? Number(newPkg.original_price) : null,
      badge: newPkg.badge,
      description: newPkg.description,
      includes,
      popular: false
    });
    setActionMsg(`Package "${newPkg.name}" published live!`);
    setNewPkg({
      name: '',
      category: '3D Casting',
      price: '',
      original_price: '',
      badge: 'New Offer',
      description: '',
      includesText: 'Custom 3D cast\nShadowbox frame\nEngraved brass plaque'
    });
    onDataChanged?.();
  }

  async function handleAddGallery(e) {
    e.preventDefault();
    await api.adminCreateGallery(newGallery);
    setActionMsg(`Gallery item "${newGallery.title}" added live!`);
    setNewGallery({
      title: '',
      category: 'Baby Casting',
      finish_style: 'Champagne Gold • Walnut Frame',
      city: 'Gurugram',
      image_url: '/images/baby-casting-frame.jpg',
      story: ''
    });
    onDataChanged?.();
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="eyebrow" style={{ marginBottom: 0 }}>Casting Forever Backend Console</span>
            <h3 style={{ fontSize: '1.8rem' }}>Studio Operations & Booking Manager</h3>
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {user && (
              <button className="btn btn-outline btn-sm" onClick={handleLogout}>
                Sign Out
              </button>
            )}
            <button className="close-btn" onClick={onClose} aria-label="Close">
              ×
            </button>
          </div>
        </div>

        {!user ? (
          <div style={{ maxWidth: '440px', margin: '12px auto' }}>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
              Sign in to manage customer bookings, confirm studio/hospital slots, reply to callback
              inquiries, and publish new packages or gallery showcases.
            </p>
            {authError && <div className="alert-error">{authError}</div>}
            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="field">
                <label>Admin Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@castingforever.in"
                />
              </div>
              <div className="field">
                <label>Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button type="submit" className="btn btn-gold">
                  Sign In to Studio Portal
                </button>
                <button type="button" className="btn btn-outline" onClick={fillDemoAdmin}>
                  Fill Demo Admin Credentials
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div>
            {overview && (
              <div className="kpi-grid">
                <div className="kpi-box">
                  <span>Total Bookings</span>
                  <strong>{overview.totalBookings}</strong>
                </div>
                <div className="kpi-box">
                  <span>Pending / Confirmed</span>
                  <strong>
                    {overview.pendingBookings} / {overview.confirmedBookings}
                  </strong>
                </div>
                <div className="kpi-box">
                  <span>Open Inquiries</span>
                  <strong>{overview.openInquiries}</strong>
                </div>
                <div className="kpi-box">
                  <span>Pipeline Value</span>
                  <strong>₹{Number(overview.revenueEstimate).toLocaleString('en-IN')}</strong>
                </div>
              </div>
            )}

            {actionMsg && <div className="alert-success">{actionMsg}</div>}

            <div className="filter-tabs" style={{ justifyContent: 'flex-start', marginBottom: '18px' }}>
              <button className={`filter-tab ${tab === 'bookings' ? 'active' : ''}`} onClick={() => setTab('bookings')}>
                Bookings ({bookings.length})
              </button>
              <button className={`filter-tab ${tab === 'inquiries' ? 'active' : ''}`} onClick={() => setTab('inquiries')}>
                Inquiries ({inquiries.length})
              </button>
              <button className={`filter-tab ${tab === 'catalog' ? 'active' : ''}`} onClick={() => setTab('catalog')}>
                Add Package / Gallery
              </button>
            </div>

            {tab === 'bookings' && (
              <div>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
                  {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((s) => (
                    <button
                      key={s}
                      className={`btn btn-sm ${statusFilter === s ? 'btn-dark' : 'btn-outline'}`}
                      onClick={() => setStatusFilter(s)}
                    >
                      {s.toUpperCase()}
                    </button>
                  ))}
                </div>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Ref</th>
                        <th>Client</th>
                        <th>Service / Package</th>
                        <th>Schedule & Mode</th>
                        <th>Value</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((b) => (
                        <tr key={b.id}>
                          <td><strong>{b.booking_ref}</strong></td>
                          <td>
                            {b.customer_name}
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{b.phone} • {b.city}</div>
                          </td>
                          <td>
                            {b.package_name || b.service_slug}
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{b.finish_preference}</div>
                          </td>
                          <td>
                            {b.preferred_date}
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              {b.preferred_slot} ({b.location_type})
                            </div>
                          </td>
                          <td>₹{Number(b.estimated_price).toLocaleString('en-IN')}</td>
                          <td>
                            <span className={`status-pill status-${b.status}`}>{b.status}</span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                              <select
                                value={b.status}
                                onChange={(e) => handleBookingStatus(b.id, e.target.value)}
                                style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #d7cec0' }}
                              >
                                <option value="pending">pending</option>
                                <option value="confirmed">confirmed</option>
                                <option value="completed">completed</option>
                                <option value="cancelled">cancelled</option>
                              </select>
                              <button
                                className="btn btn-outline btn-sm"
                                onClick={() => handleDeleteBooking(b.id)}
                                style={{ padding: '4px 10px' }}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'inquiries' && (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Client</th>
                      <th>City</th>
                      <th>Message</th>
                      <th>Status</th>
                      <th>Update</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inquiries.map((inq) => (
                      <tr key={inq.id}>
                        <td>
                          <strong>{inq.name}</strong>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{inq.phone}</div>
                        </td>
                        <td>{inq.city}</td>
                        <td style={{ maxWidth: '320px' }}>{inq.message}</td>
                        <td>
                          <span className={`status-pill status-${inq.status}`}>{inq.status}</span>
                        </td>
                        <td>
                          <select
                            value={inq.status}
                            onChange={(e) => handleInquiryStatus(inq.id, e.target.value)}
                            style={{ padding: '5px 8px', borderRadius: '6px', border: '1px solid #d7cec0' }}
                          >
                            <option value="new">new</option>
                            <option value="contacted">contacted</option>
                            <option value="resolved">resolved</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'catalog' && (
              <div className="form-grid">
                <form onSubmit={handleAddPackage} className="panel-card" style={{ padding: '18px' }}>
                  <h4 style={{ fontSize: '1.35rem', marginBottom: '12px' }}>Publish New Package</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="field">
                      <label>Package Name</label>
                      <input
                        required
                        value={newPkg.name}
                        onChange={(e) => setNewPkg({ ...newPkg, name: e.target.value })}
                        placeholder="e.g., Twin Miracle 4-Cast Royal"
                      />
                    </div>
                    <div className="field">
                      <label>Category</label>
                      <select
                        value={newPkg.category}
                        onChange={(e) => setNewPkg({ ...newPkg, category: e.target.value })}
                      >
                        <option value="3D Casting">3D Casting</option>
                        <option value="Photography">Photography</option>
                        <option value="Combo">Combo</option>
                      </select>
                    </div>
                    <div className="field">
                      <label>Offer Price (₹)</label>
                      <input
                        type="number"
                        required
                        value={newPkg.price}
                        onChange={(e) => setNewPkg({ ...newPkg, price: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label>Description</label>
                      <input
                        required
                        value={newPkg.description}
                        onChange={(e) => setNewPkg({ ...newPkg, description: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label>Inclusions (one per line)</label>
                      <textarea
                        rows={3}
                        value={newPkg.includesText}
                        onChange={(e) => setNewPkg({ ...newPkg, includesText: e.target.value })}
                      />
                    </div>
                    <button type="submit" className="btn btn-gold btn-sm">Publish Package</button>
                  </div>
                </form>

                <form onSubmit={handleAddGallery} className="panel-card" style={{ padding: '18px' }}>
                  <h4 style={{ fontSize: '1.35rem', marginBottom: '12px' }}>Add Gallery Showcase</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div className="field">
                      <label>Showcase Title</label>
                      <input
                        required
                        value={newGallery.title}
                        onChange={(e) => setNewGallery({ ...newGallery, title: e.target.value })}
                        placeholder="e.g., Vivaan’s First Foot Impression"
                      />
                    </div>
                    <div className="field">
                      <label>Category</label>
                      <select
                        value={newGallery.category}
                        onChange={(e) => setNewGallery({ ...newGallery, category: e.target.value })}
                      >
                        <option value="Baby Casting">Baby Casting</option>
                        <option value="Couple & Family">Couple & Family</option>
                        <option value="Maternity & Newborn">Maternity & Newborn</option>
                      </select>
                    </div>
                    <div className="field">
                      <label>Studio Photo Asset</label>
                      <select
                        value={newGallery.image_url}
                        onChange={(e) => setNewGallery({ ...newGallery, image_url: e.target.value })}
                      >
                        <option value="/images/baby-casting-frame.jpg">Baby Casting Frame</option>
                        <option value="/images/couple-hand-casting.jpg">Couple Hand Sculpture</option>
                        <option value="/images/maternity-newborn.jpg">Maternity & Newborn</option>
                        <option value="/images/hero-casting.jpg">Champagne Hero Shadowbox</option>
                      </select>
                    </div>
                    <div className="field">
                      <label>Finish & Frame</label>
                      <input
                        required
                        value={newGallery.finish_style}
                        onChange={(e) => setNewGallery({ ...newGallery, finish_style: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label>City</label>
                      <input
                        required
                        value={newGallery.city}
                        onChange={(e) => setNewGallery({ ...newGallery, city: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label>Client Story</label>
                      <textarea
                        rows={2}
                        required
                        value={newGallery.story}
                        onChange={(e) => setNewGallery({ ...newGallery, story: e.target.value })}
                      />
                    </div>
                    <button type="submit" className="btn btn-dark btn-sm">Add to Gallery</button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
