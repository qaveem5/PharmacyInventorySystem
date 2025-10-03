const Medicine = require("../models/Medicine")

const medicineController = {
  // Get all medicines with optional filtering and pagination
  getAllMedicines: async (req, res) => {
    try {
      const { q, category, lowStock, expiring, page = 1, limit = 50, sort = "name" } = req.query

      // Build query
      const query = { isActive: true }

      // Search filter
      if (q) {
        query.$or = [
          { name: { $regex: q, $options: "i" } },
          { brand: { $regex: q, $options: "i" } },
          { category: { $regex: q, $options: "i" } },
        ]
      }

      // Category filter
      if (category && category !== "all") {
        query.category = category
      }

      // Low stock filter
      if (lowStock === "true") {
        query.$expr = { $lte: ["$quantity", "$lowStockThreshold"] }
      }

      // Expiring filter
      if (expiring === "true") {
        const thirtyDaysFromNow = new Date()
        thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30)
        query.expiryDate = { $lte: thirtyDaysFromNow }
      }

      // Sorting
      let sortOption = {}
      switch (sort) {
        case "name":
          sortOption = { name: 1 }
          break
        case "quantity":
          sortOption = { quantity: -1 }
          break
        case "price":
          sortOption = { price: -1 }
          break
        case "expiry":
          sortOption = { expiryDate: 1 }
          break
        default:
          sortOption = { name: 1 }
      }

      const medicines = await Medicine.find(query)
        .sort(sortOption)
        .limit(Number.parseInt(limit))
        .skip((Number.parseInt(page) - 1) * Number.parseInt(limit))

      const total = await Medicine.countDocuments(query)

      res.json({
        success: true,
        data: medicines,
        pagination: {
          currentPage: Number.parseInt(page),
          totalPages: Math.ceil(total / Number.parseInt(limit)),
          totalItems: total,
          limit: Number.parseInt(limit),
        },
        message: "Medicines retrieved successfully",
      })
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Failed to retrieve medicines",
        error: error.message,
      })
    }
  },

  // Get medicine by ID
  getMedicineById: async (req, res) => {
    try {
      const { id } = req.params
      const medicine = await Medicine.findById(id)

      if (!medicine || !medicine.isActive) {
        return res.status(404).json({
          success: false,
          message: "Medicine not found",
        })
      }

      res.json({
        success: true,
        data: medicine,
        message: "Medicine retrieved successfully",
      })
    } catch (error) {
      if (error.name === "CastError") {
        return res.status(400).json({
          success: false,
          message: "Invalid medicine ID",
        })
      }

      res.status(500).json({
        success: false,
        message: "Failed to retrieve medicine",
        error: error.message,
      })
    }
  },

  // Create new medicine
  createMedicine: async (req, res) => {
    try {
      const medicineData = req.body

      const newMedicine = new Medicine(medicineData)
      await newMedicine.save()

      res.status(201).json({
        success: true,
        data: newMedicine,
        message: "Medicine created successfully",
      })
    } catch (error) {
      if (error.name === "ValidationError") {
        const errors = Object.values(error.errors).map((err) => err.message)
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors,
        })
      }

      if (error.code === 11000) {
        return res.status(409).json({
          success: false,
          message: "Medicine with this name and batch number already exists",
        })
      }

      res.status(500).json({
        success: false,
        message: "Failed to create medicine",
        error: error.message,
      })
    }
  },

  // Update medicine
  updateMedicine: async (req, res) => {
    try {
      const { id } = req.params
      const updateData = req.body

      const updatedMedicine = await Medicine.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true,
      })

      if (!updatedMedicine || !updatedMedicine.isActive) {
        return res.status(404).json({
          success: false,
          message: "Medicine not found",
        })
      }

      res.json({
        success: true,
        data: updatedMedicine,
        message: "Medicine updated successfully",
      })
    } catch (error) {
      if (error.name === "ValidationError") {
        const errors = Object.values(error.errors).map((err) => err.message)
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors,
        })
      }

      res.status(500).json({
        success: false,
        message: "Failed to update medicine",
        error: error.message,
      })
    }
  },

  // Delete medicine (soft delete)
  deleteMedicine: async (req, res) => {
    try {
      const { id } = req.params

      const medicine = await Medicine.findByIdAndUpdate(id, { isActive: false }, { new: true })

      if (!medicine) {
        return res.status(404).json({
          success: false,
          message: "Medicine not found",
        })
      }

      res.json({
        success: true,
        message: "Medicine deleted successfully",
      })
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Failed to delete medicine",
        error: error.message,
      })
    }
  },

  // Get medicine statistics
  getMedicineStats: async (req, res) => {
    try {
      const [totalMedicines, lowStockItems, expiringThisMonth, totalValueResult] = await Promise.all([
        Medicine.countDocuments({ isActive: true }),
        Medicine.find({
          $expr: { $lte: ["$quantity", "$lowStockThreshold"] },
          isActive: true,
        }),
        Medicine.find({
          expiryDate: { $lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
          isActive: true,
        }),
        Medicine.aggregate([
          { $match: { isActive: true } },
          {
            $group: {
              _id: null,
              totalValue: { $sum: { $multiply: ["$price", "$quantity"] } },
            },
          },
        ]),
      ])

      const stats = {
        totalMedicines,
        lowStockItems: lowStockItems.length,
        expiringThisMonth: expiringThisMonth.length,
        totalValue: totalValueResult[0]?.totalValue || 0,
      }

      res.json({
        success: true,
        data: stats,
        message: "Medicine statistics retrieved successfully",
      })
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Failed to retrieve medicine statistics",
        error: error.message,
      })
    }
  },

  // Get low stock medicines
  getLowStockMedicines: async (req, res) => {
    try {
      const lowStockMedicines = await Medicine.find({
        $expr: { $lte: ["$quantity", "$lowStockThreshold"] },
        isActive: true,
      })

      res.json({
        success: true,
        data: lowStockMedicines,
        total: lowStockMedicines.length,
        message: "Low stock medicines retrieved successfully",
      })
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Failed to retrieve low stock medicines",
        error: error.message,
      })
    }
  },

  // Get expiring medicines
  getExpiringMedicines: async (req, res) => {
    try {
      const days = Number.parseInt(req.query.days) || 30
      const cutoffDate = new Date()
      cutoffDate.setDate(cutoffDate.getDate() + days)

      const expiringMedicines = await Medicine.find({
        expiryDate: { $lte: cutoffDate },
        isActive: true,
      })

      res.json({
        success: true,
        data: expiringMedicines,
        total: expiringMedicines.length,
        days: days,
        message: `Medicines expiring within ${days} days retrieved successfully`,
      })
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Failed to retrieve expiring medicines",
        error: error.message,
      })
    }
  },
}

module.exports = medicineController
