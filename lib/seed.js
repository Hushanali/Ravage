/**
 * Seed script — run with:  node lib/seed.js
 * Creates an admin user and sample products.
 * Requires MONGODB_URI in .env.local
 */

require('dotenv').config({ path: '.env.local' })
const mongoose = require('mongoose')
const bcrypt   = require('bcryptjs')

const MONGODB_URI = process.env.MONGODB_URI
if (!MONGODB_URI) { console.error('MONGODB_URI missing'); process.exit(1) }

/* ── Inline schemas (avoids ES module issues in plain Node) ── */
const UserSchema = new mongoose.Schema({
  name: String, email: { type: String, unique: true },
  password: String, role: { type: String, default: 'user' }, provider: String,
})
const ProductSchema = new mongoose.Schema({
  name: String, slug: { type: String, unique: true }, description: String,
  shortDescription: String, price: Number, comparePrice: Number,
  images: [String], category: String, tags: [String],
  sizes: [{ size: String, stock: Number }],
  featured: Boolean, isActive: { type: Boolean, default: true },
  material: String, ratings: { average: Number, count: Number }, reviews: [],
}, { timestamps: true })

const User    = mongoose.models.User    || mongoose.model('User',    UserSchema)
const Product = mongoose.models.Product || mongoose.model('Product', ProductSchema)

const SAMPLE_PRODUCTS = [
  {
    name: 'Combat Series Tee', slug: 'combat-series-tee',
    description: 'The Combat Series Tee is engineered for peak performance inside the gym and outside the cage. Made from moisture-wicking polyester blend fabric that keeps you cool and dry through the toughest training sessions.\n\nDesigned with a fitted cut that allows full range of motion for striking, grappling, and conditioning work. Reinforced stitching at key stress points ensures this tee lasts as long as your fighting career.',
    shortDescription: 'Moisture-wicking performance tee for serious fighters.',
    price: 1299, comparePrice: 1599, category: 'tshirt',
    material: '85% Polyester, 15% Elastane', featured: true,
    tags: ['mma', 'training', 'performance', 'gym'],
    images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600'],
    sizes: [
      { size: 'S', stock: 15 }, { size: 'M', stock: 25 },
      { size: 'L', stock: 20 }, { size: 'XL', stock: 10 }, { size: 'XXL', stock: 5 },
    ],
    ratings: { average: 4.8, count: 127 },
  },
  {
    name: 'Blackout Warrior Tee', slug: 'blackout-warrior-tee',
    description: 'Pure aggression. Pure performance. The Blackout Warrior Tee is built for fighters who demand the best from their gear. Ultra-soft cotton blend with anti-odour technology keeps you fresh through back-to-back sessions.',
    shortDescription: 'Premium cotton tee with anti-odour tech.',
    price: 1499, category: 'tshirt',
    material: '60% Cotton, 40% Polyester', featured: true,
    tags: ['mma', 'fighter', 'blackout', 'premium'],
    images: ['https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600'],
    sizes: [
      { size: 'XS', stock: 8 }, { size: 'S', stock: 18 }, { size: 'M', stock: 30 },
      { size: 'L', stock: 22 }, { size: 'XL', stock: 12 },
    ],
    ratings: { average: 4.6, count: 89 },
  },
  {
    name: 'Submission Shorts', slug: 'submission-shorts',
    description: 'Competition-grade fight shorts built for BJJ, MMA, and Muay Thai. Four-way stretch fabric gives you unreachable range of motion while the reinforced waistband stays locked in during the most intense scrambles.',
    shortDescription: 'Competition-grade fight shorts with 4-way stretch.',
    price: 2199, comparePrice: 2699, category: 'shorts',
    material: '100% Polyester with Stretch Panels', featured: true,
    tags: ['bjj', 'mma', 'fight shorts', 'competition'],
    images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600'],
    sizes: [
      { size: 'S', stock: 10 }, { size: 'M', stock: 15 },
      { size: 'L', stock: 12 }, { size: 'XL', stock: 8 },
    ],
    ratings: { average: 4.9, count: 64 },
  },
  {
    name: 'Predator Hoodie', slug: 'predator-hoodie',
    description: 'Train in comfort. Intimidate in style. The Predator Hoodie is your go-to for warm-ups, cool-downs, and everything in between. Heavy-weight fleece interior traps heat while you warm up, kangaroo pocket for essentials.',
    shortDescription: 'Heavy-weight fleece hoodie for training.',
    price: 2999, category: 'hoodie',
    material: '80% Cotton, 20% Polyester Fleece', featured: false,
    tags: ['hoodie', 'training', 'warmup', 'winter'],
    images: ['https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=600'],
    sizes: [
      { size: 'S', stock: 8 }, { size: 'M', stock: 12 },
      { size: 'L', stock: 15 }, { size: 'XL', stock: 10 }, { size: 'XXL', stock: 6 },
    ],
    ratings: { average: 4.7, count: 43 },
  },
  {
    name: 'Iron Jaw Rash Guard', slug: 'iron-jaw-rash-guard',
    description: 'Designed for no-gi grappling and BJJ. The Iron Jaw Rash Guard features UPF 50+ protection, flatlock stitching to prevent mat rash, and a compression fit that stays put through the tightest positions.',
    shortDescription: 'Compression rash guard with UPF 50+ for BJJ.',
    price: 1799, category: 'rashguard',
    material: '90% Polyester, 10% Spandex', featured: true,
    tags: ['bjj', 'nogi', 'rashguard', 'grappling'],
    images: ['https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=600'],
    sizes: [
      { size: 'XS', stock: 5 }, { size: 'S', stock: 12 }, { size: 'M', stock: 20 },
      { size: 'L', stock: 15 }, { size: 'XL', stock: 8 },
    ],
    ratings: { average: 4.8, count: 56 },
  },
  {
    name: 'Fury Strike Tee', slug: 'fury-strike-tee',
    description: 'The Fury Strike Tee combines aggressive RAVAGE aesthetics with technical performance fabric. Graphic front print, drop-tail hem, and anti-shrink treatment keep it looking and feeling fresh wash after wash.',
    shortDescription: 'Graphic performance tee with drop-tail hem.',
    price: 1399, category: 'tshirt',
    material: '100% Ringspun Cotton', featured: false,
    tags: ['graphic', 'streetwear', 'mma', 'lifestyle'],
    images: ['https://images.unsplash.com/photo-1527719327859-c6ce80353573?w=600'],
    sizes: [
      { size: 'S', stock: 20 }, { size: 'M', stock: 35 },
      { size: 'L', stock: 28 }, { size: 'XL', stock: 15 }, { size: 'XXL', stock: 10 },
    ],
    ratings: { average: 4.5, count: 102 },
  },
]

async function seed() {
  console.log('⚡ Connecting to MongoDB...')
  await mongoose.connect(MONGODB_URI)

  // Admin user
  const adminEmail = 'admin@ravage.com'
  const existing   = await User.findOne({ email: adminEmail })
  if (!existing) {
    const hashed = await bcrypt.hash('admin123', 12)
    await User.create({
      name: 'RAVAGE Admin', email: adminEmail,
      password: hashed, role: 'admin', provider: 'credentials',
    })
    console.log('✅ Admin created — admin@ravage.com / admin123')
  } else {
    console.log('ℹ️  Admin already exists')
  }

  // Products
  for (const p of SAMPLE_PRODUCTS) {
    await Product.findOneAndUpdate({ slug: p.slug }, p, { upsert: true, new: true })
    console.log(`✅ Product: ${p.name}`)
  }

  console.log('\n🥊 RAVAGE database seeded successfully!\n')
  process.exit(0)
}

seed().catch((err) => { console.error(err); process.exit(1) })
