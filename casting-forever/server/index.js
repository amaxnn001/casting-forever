import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { fileURLToPath } from 'node:url';
import { db, initDatabase } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const PORT = process.env.PORT || 5050;
const JWT_SECRET = process.env.JWT_SECRET || 'casting-forever-luxury-secret-2026';

initDatabase();

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Serve public images/assets directly
app.use('/images', express.static(path.join(rootDir, 'public', 'images')));

// Auth middleware
function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

// Health & metadata
app.get('/api/health', (_req, res) => {
  const counts = {
    services: db.prepare('SELECT COUNT(*) as c FROM services').get().c,
    packages: db.prepare('SELECT COUNT(*) as c FROM packages').get().c,
    gallery: db.prepare('SELECT COUNT(*) as c FROM gallery_items').get().c,
    bookings: db.prepare('SELECT COUNT(*) as c FROM bookings').get().c,
    testimonials: db.prepare('SELECT COUNT(*) as c FROM testimonials').get().c
  };
  res.json({
    ok: true,
    brand: 'Casting Forever',
    database: 'SQLite connected',
    counts
  });
});

// Public catalog endpoints
app.get('/api/services', (req, res) => {
  const { category } = req.query;
  const rows = category && category !== 'All'
    ? db.prepare('SELECT * FROM services WHERE category = ? ORDER BY id ASC').all(category)
    : db.prepare('SELECT * FROM services ORDER BY id ASC').all();

  res.json(
    rows.map((r) => ({
      ...r,
      highlights: JSON.parse(r.highlights_json || '[]')
    }))
  );
});

app.get('/api/packages', (req, res) => {
  const { category } = req.query;
  const rows = category && category !== 'All'
    ? db.prepare('SELECT * FROM packages WHERE category = ? ORDER BY price ASC').all(category)
    : db.prepare('SELECT * FROM packages ORDER BY popular DESC, price ASC').all();

  res.json(
    rows.map((r) => ({
      ...r,
      includes: JSON.parse(r.includes_json || '[]')
    }))
  );
});

app.get('/api/gallery', (req, res) => {
  const { category } = req.query;
  const rows = category && category !== 'All'
    ? db.prepare('SELECT * FROM gallery_items WHERE category = ? ORDER BY id DESC').all(category)
    : db.prepare('SELECT * FROM gallery_items ORDER BY id DESC').all();
  res.json(rows);
});

app.get('/api/testimonials', (_req, res) => {
  const rows = db.prepare('SELECT * FROM testimonials WHERE verified = 1 ORDER BY id DESC').all();
  res.json(rows);
});

app.post('/api/testimonials', (req, res) => {
  const { parent_name, city, service_used, rating, quote } = req.body;
  if (!parent_name || !city || !service_used || !quote) {
    return res.status(400).json({ error: 'Please complete all review fields.' });
  }
  const safeRating = Math.min(5, Math.max(1, Number(rating) || 5));
  const result = db
    .prepare(
      'INSERT INTO testimonials (parent_name, city, service_used, rating, quote, verified) VALUES (?, ?, ?, ?, ?, 1)'
    )
    .run(parent_name.trim(), city.trim(), service_used.trim(), safeRating, quote.trim());

  const created = db.prepare('SELECT * FROM testimonials WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(created);
});

// Booking creation & tracking
app.post('/api/bookings', (req, res) => {
  const {
    customer_name,
    phone,
    email = '',
    city,
    location_type = 'studio',
    hospital_or_address = '',
    service_slug,
    package_name = '',
    preferred_date,
    preferred_slot,
    baby_age_or_stage = '',
    finish_preference = 'Champagne Gold',
    notes = ''
  } = req.body;

  if (!customer_name || !phone || !city || !service_slug || !preferred_date || !preferred_slot) {
    return res.status(400).json({
      error: 'Name, phone, city, service, preferred date, and time slot are required.'
    });
  }

  // Estimate price from selected package or service min price
  let estimated_price = 7500;
  if (package_name) {
    const pkg = db.prepare('SELECT price FROM packages WHERE name = ?').get(package_name);
    if (pkg) estimated_price = pkg.price;
  } else {
    const svc = db.prepare('SELECT price_min FROM services WHERE slug = ?').get(service_slug);
    if (svc) estimated_price = svc.price_min;
  }

  const rand = Math.floor(1000 + Math.random() * 9000);
  const booking_ref = `CF-2026-${rand}`;

  const stmt = db.prepare(`
    INSERT INTO bookings (
      booking_ref, customer_name, phone, email, city, location_type,
      hospital_or_address, service_slug, package_name, preferred_date,
      preferred_slot, baby_age_or_stage, finish_preference, notes, status, estimated_price
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)
  `);

  const info = stmt.run(
    booking_ref,
    customer_name.trim(),
    phone.trim(),
    email.trim(),
    city.trim(),
    location_type,
    hospital_or_address.trim(),
    service_slug,
    package_name.trim(),
    preferred_date,
    preferred_slot,
    baby_age_or_stage.trim(),
    finish_preference.trim(),
    notes.trim(),
    estimated_price
  );

  const created = db.prepare('SELECT * FROM bookings WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(created);
});

app.get('/api/bookings/track/:query', (req, res) => {
  const q = decodeURIComponent(req.params.query || '').trim();
  if (!q) {
    return res.status(400).json({ error: 'Enter a booking reference or phone number.' });
  }
  const normalizedPhone = q.replace(/\s+/g, '');
  const rows = db
    .prepare(
      `SELECT id, booking_ref, customer_name, city, location_type, hospital_or_address,
              service_slug, package_name, preferred_date, preferred_slot, baby_age_or_stage,
              finish_preference, status, estimated_price, created_at
       FROM bookings
       WHERE UPPER(booking_ref) = UPPER(?)
          OR REPLACE(phone, ' ', '') LIKE ?
       ORDER BY id DESC`
    )
    .all(q, `%${normalizedPhone}%`);

  if (rows.length === 0) {
    return res.status(404).json({ error: 'No booking found with that reference or phone number.' });
  }
  res.json(rows);
});

// Callback / Custom Quote Inquiries
app.post('/api/inquiries', (req, res) => {
  const { name, phone, email = '', city = 'Delhi NCR', message } = req.body;
  if (!name || !phone || !message) {
    return res.status(400).json({ error: 'Name, phone, and message are required.' });
  }
  const info = db
    .prepare('INSERT INTO inquiries (name, phone, email, city, message, status) VALUES (?, ?, ?, ?, ?, ?)')
    .run(name.trim(), phone.trim(), email.trim(), city.trim(), message.trim(), 'new');
  const created = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(created);
});

// Auth routes
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  const user = db.prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?)').get(email.trim());
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  const token = jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role }
  });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, phone = '', password } = req.body;
  if (!name || !email || !password || password.length < 6) {
    return res.status(400).json({ error: 'Name, email, and password (min 6 chars) are required.' });
  }
  const existing = db.prepare('SELECT id FROM users WHERE LOWER(email) = LOWER(?)').get(email.trim());
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }
  const hash = bcrypt.hashSync(password, 10);
  const info = db
    .prepare('INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)')
    .run(name.trim(), email.trim(), phone.trim(), hash, 'customer');

  const user = db.prepare('SELECT id, name, email, phone, role FROM users WHERE id = ?').get(info.lastInsertRowid);
  const token = jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
  res.status(201).json({ token, user });
});

// Admin protected routes
app.get('/api/admin/overview', authenticate, requireAdmin, (_req, res) => {
  const totalBookings = db.prepare('SELECT COUNT(*) as c FROM bookings').get().c;
  const pendingBookings = db.prepare("SELECT COUNT(*) as c FROM bookings WHERE status = 'pending'").get().c;
  const confirmedBookings = db.prepare("SELECT COUNT(*) as c FROM bookings WHERE status = 'confirmed'").get().c;
  const completedBookings = db.prepare("SELECT COUNT(*) as c FROM bookings WHERE status = 'completed'").get().c;
  const revenueEstimate = db
    .prepare("SELECT COALESCE(SUM(estimated_price), 0) as total FROM bookings WHERE status != 'cancelled'")
    .get().total;
  const openInquiries = db.prepare("SELECT COUNT(*) as c FROM inquiries WHERE status = 'new'").get().c;

  res.json({
    totalBookings,
    pendingBookings,
    confirmedBookings,
    completedBookings,
    revenueEstimate,
    openInquiries
  });
});

app.get('/api/admin/bookings', authenticate, requireAdmin, (req, res) => {
  const { status } = req.query;
  const rows = status && status !== 'all'
    ? db.prepare('SELECT * FROM bookings WHERE status = ? ORDER BY id DESC').all(status)
    : db.prepare('SELECT * FROM bookings ORDER BY id DESC').all();
  res.json(rows);
});

app.patch('/api/admin/bookings/:id', authenticate, requireAdmin, (req, res) => {
  const { status } = req.body;
  const allowed = ['pending', 'confirmed', 'completed', 'cancelled'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: 'Invalid booking status.' });
  }
  const info = db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run(status, req.params.id);
  if (info.changes === 0) {
    return res.status(404).json({ error: 'Booking not found.' });
  }
  const updated = db.prepare('SELECT * FROM bookings WHERE id = ?').get(req.params.id);
  res.json(updated);
});

app.delete('/api/admin/bookings/:id', authenticate, requireAdmin, (req, res) => {
  const info = db.prepare('DELETE FROM bookings WHERE id = ?').run(req.params.id);
  if (info.changes === 0) {
    return res.status(404).json({ error: 'Booking not found.' });
  }
  res.json({ deleted: true });
});

app.get('/api/admin/inquiries', authenticate, requireAdmin, (_req, res) => {
  const rows = db.prepare('SELECT * FROM inquiries ORDER BY id DESC').all();
  res.json(rows);
});

app.patch('/api/admin/inquiries/:id', authenticate, requireAdmin, (req, res) => {
  const { status } = req.body;
  if (!['new', 'contacted', 'resolved'].includes(status)) {
    return res.status(400).json({ error: 'Invalid inquiry status.' });
  }
  db.prepare('UPDATE inquiries SET status = ? WHERE id = ?').run(status, req.params.id);
  const updated = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(req.params.id);
  res.json(updated);
});

app.post('/api/admin/packages', authenticate, requireAdmin, (req, res) => {
  const { name, category, price, original_price, badge, description, includes, popular } = req.body;
  if (!name || !category || !price || !description) {
    return res.status(400).json({ error: 'Name, category, price, and description are required.' });
  }
  const info = db
    .prepare(
      `INSERT INTO packages (name, category, price, original_price, badge, description, includes_json, popular)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      name.trim(),
      category.trim(),
      Number(price),
      original_price ? Number(original_price) : null,
      badge || 'Custom',
      description.trim(),
      JSON.stringify(Array.isArray(includes) ? includes : []),
      popular ? 1 : 0
    );
  const created = db.prepare('SELECT * FROM packages WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ ...created, includes: JSON.parse(created.includes_json) });
});

app.delete('/api/admin/packages/:id', authenticate, requireAdmin, (req, res) => {
  const info = db.prepare('DELETE FROM packages WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Package not found.' });
  res.json({ deleted: true });
});

app.post('/api/admin/gallery', authenticate, requireAdmin, (req, res) => {
  const { title, category, finish_style, city, image_url, story } = req.body;
  if (!title || !category || !finish_style || !city || !story) {
    return res.status(400).json({ error: 'All gallery item fields are required.' });
  }
  const info = db
    .prepare(
      'INSERT INTO gallery_items (title, category, finish_style, city, image_url, story, featured) VALUES (?, ?, ?, ?, ?, ?, 1)'
    )
    .run(
      title.trim(),
      category.trim(),
      finish_style.trim(),
      city.trim(),
      image_url || '/images/baby-casting-frame.png',
      story.trim()
    );
  const created = db.prepare('SELECT * FROM gallery_items WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json(created);
});

app.delete('/api/admin/gallery/:id', authenticate, requireAdmin, (req, res) => {
  const info = db.prepare('DELETE FROM gallery_items WHERE id = ?').run(req.params.id);
  if (info.changes === 0) return res.status(404).json({ error: 'Gallery item not found.' });
  res.json({ deleted: true });
});

// Serve built Vite frontend if present
const distDir = path.join(rootDir, 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Casting Forever server running at http://localhost:${PORT}`);
});
