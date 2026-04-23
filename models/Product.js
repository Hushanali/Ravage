import mongoose from 'mongoose'

const ReviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
  },
  { timestamps: true }
)

const SizeSchema = new mongoose.Schema({
  size: { type: String, required: true },
  stock: { type: Number, required: true, default: 0 },
})

const ProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    description: { type: String, required: true },
    shortDescription: { type: String },
    price: { type: Number, required: true },
    comparePrice: { type: Number },
    images: [{ type: String }],
    category: {
      type: String,
      enum: ['tshirt', 'shorts', 'hoodie', 'rashguard', 'accessories'],
      required: true,
    },
    tags: [String],
    sizes: [SizeSchema],
    featured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    reviews: [ReviewSchema],
    ratings: {
      average: { type: Number, default: 0 },
      count: { type: Number, default: 0 },
    },
    material: { type: String },
    weight: { type: Number },
    sku: { type: String },
  },
  { timestamps: true }
)

// Add text index for search
ProductSchema.index({ name: 'text', description: 'text', tags: 'text' })

// Recalculate ratings after each review save
ProductSchema.methods.calculateRatings = function () {
  if (this.reviews.length === 0) {
    this.ratings = { average: 0, count: 0 }
    return
  }
  const sum = this.reviews.reduce((acc, r) => acc + r.rating, 0)
  this.ratings = {
    average: Math.round((sum / this.reviews.length) * 10) / 10,
    count: this.reviews.length,
  }
}

export const Product =
  mongoose.models.Product || mongoose.model('Product', ProductSchema)
