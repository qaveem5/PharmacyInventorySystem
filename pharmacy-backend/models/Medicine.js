const mongoose = require("mongoose")
const mongoosePaginate = require("mongoose-paginate-v2")

const medicineSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Medicine name is required"],
      trim: true,
      maxlength: [100, "Medicine name cannot exceed 100 characters"],
      index: true,
    },
    brand: {
      type: String,
      trim: true,
      maxlength: [50, "Brand name cannot exceed 50 characters"],
    },
    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [0, "Quantity cannot be negative"],
      validate: {
        validator: Number.isInteger,
        message: "Quantity must be a whole number",
      },
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price cannot be negative"],
      max: [999999.99, "Price cannot exceed $999,999.99"],
    },
    expiryDate: {
      type: Date,
      required: [true, "Expiry date is required"],
      validate: {
        validator: (date) => {
          // Allow past dates for seeding, but check if we're in seeding mode
          if (process.env.SEEDING_MODE === "true") {
            return true // Skip validation during seeding
          }
          return date > new Date()
        },
        message: "Expiry date must be in the future",
      },
    },
    lowStockThreshold: {
      type: Number,
      required: [true, "Low stock threshold is required"],
      min: [1, "Low stock threshold must be at least 1"],
      validate: {
        validator: Number.isInteger,
        message: "Low stock threshold must be a whole number",
      },
    },
    batchNumber: {
      type: String,
      trim: true,
      maxlength: [20, "Batch number cannot exceed 20 characters"],
      index: true,
    },
    category: {
      type: String,
      trim: true,
      maxlength: [30, "Category cannot exceed 30 characters"],
      enum: {
        values: [
          "Pain Relief",
          "Antibiotic",
          "Cardiovascular",
          "Diabetes",
          "Respiratory",
          "Digestive",
          "Neurological",
          "Dermatological",
          "Vitamins & Supplements",
          "Other",
        ],
        message: "Invalid category",
      },
      default: "Other",
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
)

// Virtual for checking if medicine is low stock
medicineSchema.virtual("isLowStock").get(function () {
  return this.quantity <= this.lowStockThreshold
})

// Virtual for checking if medicine is expiring soon (within 30 days)
medicineSchema.virtual("isExpiringSoon").get(function () {
  const thirtyDaysFromNow = new Date()
  thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30)
  return this.expiryDate <= thirtyDaysFromNow
})

// Compound index for unique medicine per batch
medicineSchema.index({ name: 1, batchNumber: 1 }, { unique: true })

// Text index for search functionality
medicineSchema.index({
  name: "text",
  brand: "text",
  category: "text",
  description: "text",
})

// Pre-save middleware
medicineSchema.pre("save", function (next) {
  // Generate batch number if not provided
  if (!this.batchNumber) {
    const prefix = this.name.substring(0, 2).toUpperCase()
    const year = new Date().getFullYear()
    const random = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, "0")
    this.batchNumber = `${prefix}-${year}-${random}`
  }
  next()
})

// Static methods
medicineSchema.statics.findLowStock = function () {
  return this.find({
    $expr: { $lte: ["$quantity", "$lowStockThreshold"] },
    isActive: true,
  })
}

medicineSchema.statics.findExpiring = function (days = 30) {
  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() + days)

  return this.find({
    expiryDate: { $lte: cutoffDate },
    isActive: true,
  })
}

// Add pagination plugin
medicineSchema.plugin(mongoosePaginate)

module.exports = mongoose.model("Medicine", medicineSchema)
