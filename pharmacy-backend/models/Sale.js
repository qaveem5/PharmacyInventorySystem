const mongoose = require("mongoose")
const mongoosePaginate = require("mongoose-paginate-v2")

const saleItemSchema = new mongoose.Schema({
  medicine: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Medicine",
    required: true,
  },
  medicineName: {
    type: String,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, "Quantity must be at least 1"],
  },
  unitPrice: {
    type: Number,
    required: true,
    min: [0, "Unit price cannot be negative"],
  },
  total: {
    type: Number,
    required: true,
    min: [0, "Total cannot be negative"],
  },
})

const saleSchema = new mongoose.Schema(
  {
    saleNumber: {
      type: String,
      unique: true,
      index: true,
    },
    items: [saleItemSchema],
    totalAmount: {
      type: Number,
      required: true,
      min: [0, "Total amount cannot be negative"],
    },
    customerName: {
      type: String,
      trim: true,
      maxlength: [100, "Customer name cannot exceed 100 characters"],
    },
    customerPhone: {
      type: String,
      trim: true,
      validate: {
        validator: (phone) => {
          // Allow empty/null phone numbers
          if (!phone) return true
          // More flexible phone validation - allows various formats
          return /^[0-9+\-\s$$$$]{7,20}$/.test(phone)
        },
        message: "Phone number must be 7-20 characters and contain only numbers, +, -, spaces, and parentheses",
      },
    },
    paymentMethod: {
      type: String,
      enum: ["cash", "card", "insurance", "other"],
      default: "cash",
    },
    status: {
      type: String,
      enum: ["completed", "refunded", "cancelled"],
      default: "completed",
    },
    notes: {
      type: String,
      maxlength: [500, "Notes cannot exceed 500 characters"],
    },
    createdBy: {
      type: String,
      default: "system", // In future, this would be user ID
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
)

// Generate sale number before saving
saleSchema.pre("save", async function (next) {
  if (!this.saleNumber) {
    const date = new Date()
    const year = date.getFullYear()
    const month = (date.getMonth() + 1).toString().padStart(2, "0")
    const day = date.getDate().toString().padStart(2, "0")

    // Find the last sale of the day
    const lastSale = await this.constructor
      .findOne({
        saleNumber: new RegExp(`^SALE-${year}${month}${day}-`),
      })
      .sort({ saleNumber: -1 })

    let sequence = 1
    if (lastSale) {
      const lastSequence = Number.parseInt(lastSale.saleNumber.split("-")[2])
      sequence = lastSequence + 1
    }

    this.saleNumber = `SALE-${year}${month}${day}-${sequence.toString().padStart(3, "0")}`
  }
  next()
})

// Static methods for reports
saleSchema.statics.getSalesReport = function (startDate, endDate) {
  const matchStage = {
    status: "completed",
    createdAt: {
      $gte: startDate,
      $lte: endDate,
    },
  }

  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalSales: { $sum: 1 },
        totalRevenue: { $sum: "$totalAmount" },
        totalItemsSold: {
          $sum: {
            $sum: "$items.quantity",
          },
        },
        averageSaleValue: { $avg: "$totalAmount" },
      },
    },
  ])
}

// Add pagination plugin
saleSchema.plugin(mongoosePaginate)

module.exports = mongoose.model("Sale", saleSchema)
