const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    image: {
      type: String,      // Cloudinary URL
      default: '',
    },
    imagePublicId: {
      type: String,      // Cloudinary public_id — needed to delete old image
      default: '',
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    featured: {
      type: Boolean,
      default: false,
    },
    available: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Index for fast public queries
menuItemSchema.index({ categoryId: 1, available: 1 });
menuItemSchema.index({ featured: 1 });

module.exports = mongoose.model('MenuItem', menuItemSchema);
