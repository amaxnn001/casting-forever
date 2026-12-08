import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'casting_forever.db');
export const db = new DatabaseSync(dbPath);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      price_min INTEGER NOT NULL,
      price_max INTEGER NOT NULL,
      duration TEXT NOT NULL,
      highlights_json TEXT NOT NULL,
      image_url TEXT NOT NULL,
      featured INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS packages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price INTEGER NOT NULL,
      original_price INTEGER,
      badge TEXT,
      description TEXT NOT NULL,
      includes_json TEXT NOT NULL,
      popular INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS gallery_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      finish_style TEXT NOT NULL,
      city TEXT NOT NULL,
      image_url TEXT NOT NULL,
      story TEXT NOT NULL,
      featured INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_ref TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      city TEXT NOT NULL,
      location_type TEXT NOT NULL DEFAULT 'studio',
      hospital_or_address TEXT,
      service_slug TEXT NOT NULL,
      package_name TEXT,
      preferred_date TEXT NOT NULL,
      preferred_slot TEXT NOT NULL,
      baby_age_or_stage TEXT,
      finish_preference TEXT,
      notes TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      estimated_price INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      parent_name TEXT NOT NULL,
      city TEXT NOT NULL,
      service_used TEXT NOT NULL,
      rating INTEGER NOT NULL DEFAULT 5,
      quote TEXT NOT NULL,
      verified INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      city TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  seedInitialData();
}

function seedInitialData() {
  const userCount = db.prepare('SELECT COUNT(*) as c FROM users').get().c;
  if (userCount === 0) {
    const adminHash = bcrypt.hashSync('Casting@2026', 10);
    const demoHash = bcrypt.hashSync('Parent@2026', 10);
    const insertUser = db.prepare(
      'INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)'
    );
    insertUser.run('Casting Forever Admin', 'admin@castingforever.in', '+91 98110 45678', adminHash, 'admin');
    insertUser.run('Ananya Sharma', 'ananya@example.com', '+91 98765 43210', demoHash, 'customer');
  }

  const serviceCount = db.prepare('SELECT COUNT(*) as c FROM services').get().c;
  if (serviceCount === 0) {
    const insertService = db.prepare(`
      INSERT INTO services (slug, title, subtitle, category, description, price_min, price_max, duration, highlights_json, image_url, featured)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const services = [
      {
        slug: 'baby-hand-foot-casting',
        title: '3D Baby Hand & Foot Casting',
        subtitle: 'Non-toxic, dermatologically safe keepsake sculptures',
        category: '3D Casting',
        description:
          'Capture every microscopic wrinkle, dimple, and tiny curl of your baby’s hands and feet in museum-grade 3D detail. Our organic seaweed-derived alginate sets in under 90 seconds—completely safe even for premature newborns and home or hospital visits.',
        price_min: 6500,
        price_max: 14500,
        duration: '45 mins impression + 10 days crafting',
        highlights: [
          '100% food-grade, hypoallergenic organic alginate',
          'Antique Gold, Champagne Pearl, Rose Gold & Silver finishes',
          'Teak / Walnut deep shadowbox with custom engraved brass plaque',
          'Home & Partner Hospital bedside visit across Delhi NCR & major cities'
        ],
        image_url: '/images/baby-casting-frame.jpg',
        featured: 1
      },
      {
        slug: 'couple-family-casting',
        title: 'Couple & Family Hand Casting',
        subtitle: 'Intertwined hands sculpted to last generations',
        category: '3D Casting',
        description:
          'Celebrate weddings, anniversaries, parents’ blessings, or multi-generation family bonds with lifelike 3D clasped hand sculptures mounted on Italian marble or seasoned walnut pedestals.',
        price_min: 8900,
        price_max: 21000,
        duration: '60 mins sculpting session',
        highlights: [
          'Captures wedding rings, skin lines & natural clasp',
          '2-hand couple clasp up to 5-member family unity cast',
          'Metallic bronze, matte champagne or museum white patina',
          'Optional glass display dome & personalised brass engraving'
        ],
        image_url: '/images/couple-hand-casting.jpg',
        featured: 1
      },
      {
        slug: 'maternity-photography',
        title: 'Luxury Maternity Photography',
        subtitle: 'Timeless editorial portraits celebrating motherhood',
        category: 'Photography',
        description:
          'Curated studio and outdoor maternity sessions featuring designer couture gowns, flattering fine-art lighting, and partner/sibling frames—designed to make every expecting mother feel radiant and confident.',
        price_min: 12000,
        price_max: 42000,
        duration: '2 to 3 hours studio or outdoor',
        highlights: [
          'Complimentary access to 35+ designer maternity gowns & drapes',
          'Female lead photographer & dedicated styling assistant',
          'Artistic silhouette, floral bath & warm golden-hour setups',
          'Hand-retouched high-res gallery + fine-art heirloom album'
        ],
        image_url: '/images/maternity-newborn.jpg',
        featured: 1
      },
      {
        slug: 'newborn-studio-shoot',
        title: 'Newborn Studio & Homecoming',
        subtitle: 'Safe, cozy fine-art portraits for 5 to 45 day babies',
        category: 'Photography',
        description:
          'Gentle, baby-led newborn photography in our temperature-controlled, sanitised studio or the comfort of your home. Soft organic wraps, heirloom wooden props, and unhurried feeding/cuddle breaks.',
        price_min: 16000,
        price_max: 38000,
        duration: '3 hours unhurried baby-led session',
        highlights: [
          'Trained infant safety specialists & sanitised organic wraps',
          '4 to 6 themed setups including parents & sibling portraits',
          'Option to combine Newborn Shoot + 3D Hand & Foot Casting',
          'Fine-art matted prints & handcrafted linen photobook'
        ],
        image_url: '/images/hero-casting.jpg',
        featured: 1
      },
      {
        slug: 'fresh-48-hospital',
        title: 'Fresh 48 & Hospital Birth Story',
        subtitle: 'Raw, emotional first moments inside partner hospitals',
        category: 'Hospital',
        description:
          'Document your baby’s very first 48 hours—tiny hospital tags, first yawns, grandparents’ tears, and quiet bedside cuddles—across partner hospitals including Cloudnine, Fortis, Apollo, Max & CK Birla.',
        price_min: 8500,
        price_max: 18500,
        duration: '60 mins bedside documentary',
        highlights: [
          'On-call hospital dispatch within 24 hours of delivery',
          'Discreet, flash-free natural light documentary photography',
          'Bedside newborn 3D foot impression add-on available',
          '48-hour sneak-peek reel & announcement e-cards'
        ],
        image_url: '/images/maternity-newborn.jpg',
        featured: 1
      },
      {
        slug: 'toddler-milestone-shoot',
        title: 'Toddler, Cake Smash & Milestone',
        subtitle: 'Playful 6-month sitter, 1st birthday & family portraits',
        category: 'Photography',
        description:
          'From wobbly sitter smiles at 6 months to joyful first-birthday cake smashes and sibling laughter, we build bespoke pastel or storybook sets tailored to your little one’s personality.',
        price_min: 9500,
        price_max: 26000,
        duration: '90 mins themed studio play',
        highlights: [
          'Custom pastel balloon, floral or vintage wooden sets',
          'Baby-safe artisan smash cake & warm bubble bath splash',
          'Wardrobe styling for baby and parents included',
          'Same-week preview gallery with wall-frame options'
        ],
        image_url: '/images/hero-casting.jpg',
        featured: 1
      }
    ];

    for (const s of services) {
      insertService.run(
        s.slug,
        s.title,
        s.subtitle,
        s.category,
        s.description,
        s.price_min,
        s.price_max,
        s.duration,
        JSON.stringify(s.highlights),
        s.image_url,
        s.featured
      );
    }
  }

  const pkgCount = db.prepare('SELECT COUNT(*) as c FROM packages').get().c;
  if (pkgCount === 0) {
    const insertPkg = db.prepare(`
      INSERT INTO packages (name, category, price, original_price, badge, description, includes_json, popular)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const pkgs = [
      {
        name: 'Tiny Impressions Classic',
        category: '3D Casting',
        price: 7500,
        original_price: 9000,
        badge: 'Best Starter',
        description: 'Pure 3D hand & foot keepsake shadowbox for newborns and infants up to 12 months.',
        includes: [
          '1 Baby Hand + 1 Baby Foot 3D Cast',
          'Champagne Gold or Pearl Silver finish',
          '10×12 inch Teak/Walnut glass shadowbox',
          'Custom engraved brass name & birth-date plaque',
          'Home or Studio impression session included'
        ],
        popular: 0
      },
      {
        name: 'Forever Royal Keepsake (2+2)',
        category: '3D Casting',
        price: 12900,
        original_price: 15500,
        badge: 'Most Loved',
        description: 'Complete 2 hands + 2 feet 3D gallery frame paired with a cherished newborn portrait print.',
        includes: [
          '2 Baby Hands + 2 Baby Feet 3D Casts',
          'Choice of Rose Gold, Antique Gold, or Dual-Tone',
          '14×18 inch Museum Velvet Shadowbox + Photo Slot',
          'Parent mini-portrait print mounted inside frame',
          'Free doorstep delivery & wall-mount kit'
        ],
        popular: 1
      },
      {
        name: 'Eternal Bond Couple / Family Cast',
        category: '3D Casting',
        price: 11500,
        original_price: 14000,
        badge: 'Anniversary & Parents',
        description: 'Lifelike intertwined 3D hand sculpture celebrating couples, parents & newborns together.',
        includes: [
          'Up to 3 intertwined hands (Couple or Parent+Baby)',
          'Italian Marble or Seasoned Walnut Pedestal',
          'Museum-grade protective crystal acrylic dome',
          'Custom laser-engraved message plate',
          'Complimentary home casting visit'
        ],
        popular: 0
      },
      {
        name: 'Fresh 48 Hospital Story',
        category: 'Photography',
        price: 9900,
        original_price: 12000,
        badge: 'Partner Hospitals',
        description: 'Heartfelt bedside photography during your baby’s first 48 hours in the hospital.',
        includes: [
          '60-minute natural light bedside documentary shoot',
          '25+ artistically edited high-resolution photos',
          'Baby announcement digital story reel (48-hr delivery)',
          'Partner coverage at Fortis, Cloudnine, Apollo, Max & CK Birla'
        ],
        popular: 0
      },
      {
        name: 'Royal Maternity + Newborn + Casting',
        category: 'Combo',
        price: 34900,
        original_price: 43500,
        badge: 'Signature Trio',
        description: 'Our flagship journey from pregnancy glow to newborn cuddles and a forever 3D keepsake frame.',
        includes: [
          'Full 3-gown Studio Maternity Shoot (25 retouched photos)',
          '3-hour Newborn Studio Session (4 themed setups + family)',
          'Forever 3D Baby Hand & Foot Framed Cast (1+1)',
          '12×12 handcrafted Italian linen heirloom album',
          'Priority weekend scheduling & complimentary home cast option'
        ],
        popular: 1
      },
      {
        name: 'Toddler Milestone & Cake Smash',
        category: 'Photography',
        price: 14500,
        original_price: 17500,
        badge: '6M - 3Y',
        description: 'Joyful themed milestone portraits with custom props, family frames, and optional cake smash.',
        includes: [
          '90-minute studio shoot with 3 bespoke themes',
          'Designer outfits & organic floral/pastel props',
          '30 hand-retouched digital portraits + 1 framed 12×18 print',
          'Optional baby-safe smash cake & bubble splash setup'
        ],
        popular: 0
      }
    ];

    for (const p of pkgs) {
      insertPkg.run(
        p.name,
        p.category,
        p.price,
        p.original_price,
        p.badge,
        p.description,
        JSON.stringify(p.includes),
        p.popular
      );
    }
  }

  const galleryCount = db.prepare('SELECT COUNT(*) as c FROM gallery_items').get().c;
  if (galleryCount === 0) {
    const insertGallery = db.prepare(`
      INSERT INTO gallery_items (title, category, finish_style, city, image_url, story, featured)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const items = [
      {
        title: 'Aarav’s 18-Day Champagne Gold Cast',
        category: 'Baby Casting',
        finish_style: 'Champagne Gold • Walnut Shadowbox',
        city: 'Gurugram',
        image_url: '/images/baby-casting-frame.jpg',
        story: 'Captured at Cloudnine Hospital Sector 47 when Aarav was just 18 days old, preserving every tiny knuckle dimple.',
        featured: 1
      },
      {
        title: 'Meera & Kabir — Eternal Intertwined Clasp',
        category: 'Couple & Family',
        finish_style: 'Antique Bronze • Italian Marble Base',
        city: 'South Delhi',
        image_url: '/images/couple-hand-casting.jpg',
        story: 'Commissioned for their 10th wedding anniversary in Vasant Vihar, featuring engraved wedding vows on brass.',
        featured: 1
      },
      {
        title: 'Rhea’s Golden Hour Maternity & Newborn Story',
        category: 'Maternity & Newborn',
        finish_style: 'Fine-Art Ivory Silk Series',
        city: 'Noida',
        image_url: '/images/maternity-newborn.jpg',
        story: 'A two-part journey photographed at our Sector 65 studio—maternity at 33 weeks followed by newborn portraits at day 14.',
        featured: 1
      },
      {
        title: 'Vihaan’s Royal 2+2 Heirloom Showcase',
        category: 'Baby Casting',
        finish_style: 'Rose Gold Pearl • Ivory Velvet Mat',
        city: 'Jaipur',
        image_url: '/images/hero-casting.jpg',
        story: 'Full 2 hands + 2 feet 3D keepsake framed alongside Vihaan’s first studio portrait and birth stats.',
        featured: 1
      },
      {
        title: 'Three Generations Unity Cast',
        category: 'Couple & Family',
        finish_style: 'Satin Gold • Acrylic Museum Dome',
        city: 'Chandigarh',
        image_url: '/images/couple-hand-casting.jpg',
        story: 'Grandmother, mother, and newborn baby’s hands sculpted together in one unforgettable family heirloom.',
        featured: 1
      },
      {
        title: 'Kiara’s Fresh 48 & Keepsake Bundle',
        category: 'Maternity & Newborn',
        finish_style: 'Warm Champagne Studio Series',
        city: 'Gurugram',
        image_url: '/images/baby-casting-frame.jpg',
        story: 'Bedside hospital photos at CK Birla combined with a timeless champagne-gold foot and hand shadowbox.',
        featured: 1
      }
    ];

    for (const g of items) {
      insertGallery.run(g.title, g.category, g.finish_style, g.city, g.image_url, g.story, g.featured);
    }
  }

  const testCount = db.prepare('SELECT COUNT(*) as c FROM testimonials').get().c;
  if (testCount === 0) {
    const insertTestimonial = db.prepare(`
      INSERT INTO testimonials (parent_name, city, service_used, rating, quote, verified)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const testimonials = [
      {
        parent_name: 'Neha & Rohit Malhotra',
        city: 'Gurugram (DLF Phase 4)',
        service_used: 'Forever Royal Keepsake (2+2) + Newborn Shoot',
        rating: 5,
        quote:
          'The Casting Forever team came to our home when our daughter was 12 days old. They were so gentle and patient that she didn’t even wake up during the hand casting! The walnut gold frame is the centerpiece of our living room.'
      },
      {
        parent_name: 'Dr. Kavita Iyer',
        city: 'South Delhi',
        service_used: 'Fresh 48 Hospital Story + Baby Foot Cast',
        rating: 5,
        quote:
          'As a doctor, hygiene and safety were my top concerns. Casting Forever used sealed organic alginate right at Cloudnine bedside and delivered breathtaking photos within 48 hours.'
      },
      {
        parent_name: 'Siddharth & Pooja Verma',
        city: 'Noida',
        service_used: 'Royal Maternity + Newborn Trio',
        rating: 5,
        quote:
          'From the designer maternity gowns to the cozy studio temperature for our newborn, every detail felt five-star. Worth every single rupee for memories we will cherish forever.'
      },
      {
        parent_name: 'Harpreet Kaur Gill',
        city: 'Chandigarh',
        service_used: '3-Generation Family Hand Cast',
        rating: 5,
        quote:
          'We gifted a three-generation hand casting sculpture to my parents on their 35th anniversary with our baby’s tiny hand in the center. Everyone was in tears when they saw the detail.'
      }
    ];

    for (const t of testimonials) {
      insertTestimonial.run(t.parent_name, t.city, t.service_used, t.rating, t.quote, 1);
    }
  }

  const bookingCount = db.prepare('SELECT COUNT(*) as c FROM bookings').get().c;
  if (bookingCount === 0) {
    const insertBooking = db.prepare(`
      INSERT INTO bookings (booking_ref, customer_name, phone, email, city, location_type, hospital_or_address, service_slug, package_name, preferred_date, preferred_slot, baby_age_or_stage, finish_preference, notes, status, estimated_price)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertBooking.run(
      'CF-2026-1041',
      'Priya Kapoor',
      '+91 98182 11402',
      'priya.kapoor@example.com',
      'Gurugram',
      'hospital',
      'Cloudnine Hospital, Sector 47',
      'baby-hand-foot-casting',
      'Forever Royal Keepsake (2+2)',
      '2026-12-12',
      '11:00 AM - 01:00 PM',
      'Newborn (6 days)',
      'Champagne Gold',
      'Bedside casting requested in private suite 402.',
      'confirmed',
      12900
    );

    insertBooking.run(
      'CF-2026-1042',
      'Arjun & Tanya Sethi',
      '+91 99104 88321',
      'arjun.sethi@example.com',
      'Delhi NCR',
      'studio',
      'Casting Forever Flagship Studio, Sector 65',
      'maternity-photography',
      'Royal Maternity + Newborn + Casting',
      '2026-12-15',
      '03:30 PM - 06:00 PM',
      '32 Weeks Pregnant',
      'Rose Gold Pearl',
      'Would like ivory and wine maternity gowns reserved.',
      'pending',
      34900
    );

    insertBooking.run(
      'CF-2026-1038',
      'Rohan Deshmukh',
      '+91 97112 66409',
      'rohan.d@example.com',
      'Noida',
      'home',
      'Sector 50, ATS Greens',
      'couple-family-casting',
      'Eternal Bond Couple / Family Cast',
      '2026-12-06',
      '05:00 PM - 06:30 PM',
      'Couple + 4m Baby',
      'Antique Bronze',
      'Anniversary surprise keepsake with acrylic dome.',
      'completed',
      11500
    );
  }

  const inqCount = db.prepare('SELECT COUNT(*) as c FROM inquiries').get().c;
  if (inqCount === 0) {
    db.prepare(
      'INSERT INTO inquiries (name, phone, email, city, message, status) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(
      'Meenakshi Nair',
      '+91 98711 23456',
      'meenakshi@example.com',
      'Jaipur',
      'Hi! Do you travel to Jaipur for a twin newborn 2+2 casting + photoshoot combo in January?',
      'new'
    );
  }
}
