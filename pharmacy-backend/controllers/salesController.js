const Medicine = require("../models/Medicine")
const Sale = require("../models/Sale")

const salesController = {
  // Record a new sale
  recordSale: async (req, res) => {
    try {
      console.log("🛒 Incoming sale request:")
      console.log("📝 Request body:", JSON.stringify(req.body, null, 2))
      console.log("📋 Request headers:", JSON.stringify(req.headers, null, 2))

      const { items, customerName, customerPhone, paymentMethod = "cash" } = req.body

      // Validate that items exist and is an array
      if (!items || !Array.isArray(items) || items.length === 0) {
        console.log("❌ Items validation failed:", { items })
        return res.status(400).json({
          success: false,
          message: "Items array is required and must contain at least one item",
          received: { items },
        })
      }

      console.log("✅ Items array validation passed")

      // Validate medicine availability and calculate totals
      let totalAmount = 0
      const saleItems = []

      for (let i = 0; i < items.length; i++) {
        const item = items[i]
        console.log(`🔍 Processing item ${i + 1}:`, item)

        // Validate item structure
        if (!item.medicineId || !item.quantity || !item.price) {
          console.log(`❌ Item ${i + 1} missing required fields:`, item)
          return res.status(400).json({
            success: false,
            message: `Item ${i + 1} is missing required fields (medicineId, quantity, price)`,
            received: item,
          })
        }

        // Fetch medicine from database
        const medicine = await Medicine.findById(item.medicineId)

        if (!medicine || !medicine.isActive) {
          console.log(`❌ Medicine not found:`, item.medicineId)
          return res.status(404).json({
            success: false,
            message: `Medicine with ID ${item.medicineId} not found`,
          })
        }

        console.log(`✅ Found medicine: ${medicine.name}`)

        if (medicine.quantity < item.quantity) {
          console.log(`❌ Insufficient stock for ${medicine.name}`)
          return res.status(400).json({
            success: false,
            message: `Insufficient stock for ${medicine.name}. Available: ${medicine.quantity}, Requested: ${item.quantity}`,
          })
        }

        // Use the price from the item (frontend sends current price)
        const itemTotal = item.quantity * item.price
        totalAmount += itemTotal

        saleItems.push({
          medicine: item.medicineId,
          medicineName: medicine.name,
          quantity: item.quantity,
          unitPrice: item.price,
          total: itemTotal,
        })

        // Update medicine quantity in database
        await Medicine.findByIdAndUpdate(item.medicineId, {
          $inc: { quantity: -item.quantity },
        })

        console.log(`📦 Updated ${medicine.name}: ${medicine.quantity} -> ${medicine.quantity - item.quantity}`)
      }

      console.log("💰 Total amount:", totalAmount)

      // Create sale record in MongoDB
      const saleData = {
        items: saleItems,
        totalAmount: totalAmount,
        customerName: customerName || undefined,
        customerPhone: customerPhone || undefined,
        paymentMethod: paymentMethod,
        status: "completed",
      }

      console.log("💾 Creating sale with data:", JSON.stringify(saleData, null, 2))

      const newSale = new Sale(saleData)
      const savedSale = await newSale.save()

      console.log("✅ Sale saved successfully:", savedSale.saleNumber)

      res.status(201).json({
        success: true,
        data: savedSale,
        message: "Sale recorded successfully",
      })
    } catch (error) {
      console.error("❌ Sale recording error:", error)
      console.error("📊 Error stack:", error.stack)

      // Handle validation errors specifically
      if (error.name === "ValidationError") {
        const errors = Object.values(error.errors).map((err) => err.message)
        console.log("🔍 Mongoose validation errors:", errors)
        return res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: errors,
          details: error.errors,
        })
      }

      res.status(500).json({
        success: false,
        message: "Failed to record sale",
        error: error.message,
        stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
      })
    }
  },

  // Get all sales with optional filtering
  getAllSales: async (req, res) => {
    try {
      const { startDate, endDate, page = 1, limit = 50 } = req.query

      // Build query
      const query = { status: "completed" }

      // Date filtering
      if (startDate || endDate) {
        query.createdAt = {}
        if (startDate) query.createdAt.$gte = new Date(startDate)
        if (endDate) query.createdAt.$lte = new Date(endDate)
      }

      const options = {
        page: Number.parseInt(page),
        limit: Number.parseInt(limit),
        sort: { createdAt: -1 }, // Newest first
        populate: {
          path: "items.medicine",
          select: "name brand category",
        },
      }

      const sales = await Sale.paginate(query, options)

      res.json({
        success: true,
        data: sales.docs,
        pagination: {
          currentPage: sales.page,
          totalPages: sales.totalPages,
          totalItems: sales.totalDocs,
          limit: sales.limit,
        },
        message: "Sales retrieved successfully",
      })
    } catch (error) {
      console.error("❌ Get sales error:", error)
      res.status(500).json({
        success: false,
        message: "Failed to retrieve sales",
        error: error.message,
      })
    }
  },

  // Get sales report
  getSalesReport: async (req, res) => {
    try {
      const { startDate, endDate } = req.query

      // Default to last 30 days if no dates provided
      const defaultEndDate = new Date()
      const defaultStartDate = new Date()
      defaultStartDate.setDate(defaultStartDate.getDate() - 30)

      const reportStartDate = startDate ? new Date(startDate) : defaultStartDate
      const reportEndDate = endDate ? new Date(endDate) : defaultEndDate

      // Get sales report using the static method
      const reportData = await Sale.getSalesReport(reportStartDate, reportEndDate)

      // Get top selling medicines
      const topSellingMedicines = await Sale.aggregate([
        {
          $match: {
            status: "completed",
            createdAt: {
              $gte: reportStartDate,
              $lte: reportEndDate,
            },
          },
        },
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.medicine",
            medicineName: { $first: "$items.medicineName" },
            quantitySold: { $sum: "$items.quantity" },
            revenue: { $sum: "$items.total" },
          },
        },
        { $sort: { quantitySold: -1 } },
        { $limit: 10 },
      ])

      // Daily sales breakdown
      const dailyBreakdown = await Sale.aggregate([
        {
          $match: {
            status: "completed",
            createdAt: {
              $gte: reportStartDate,
              $lte: reportEndDate,
            },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
            },
            salesCount: { $sum: 1 },
            revenue: { $sum: "$totalAmount" },
            itemsSold: {
              $sum: {
                $sum: "$items.quantity",
              },
            },
          },
        },
        { $sort: { _id: 1 } },
      ])

      const report = {
        period: {
          startDate: reportStartDate.toISOString(),
          endDate: reportEndDate.toISOString(),
        },
        summary: reportData[0] || {
          totalSales: 0,
          totalRevenue: 0,
          totalItemsSold: 0,
          averageSaleValue: 0,
        },
        topSellingMedicines,
        dailyBreakdown: dailyBreakdown.map((day) => ({
          date: day._id,
          salesCount: day.salesCount,
          revenue: day.revenue,
          itemsSold: day.itemsSold,
        })),
      }

      res.json({
        success: true,
        data: report,
        message: "Sales report generated successfully",
      })
    } catch (error) {
      console.error("❌ Sales report error:", error)
      res.status(500).json({
        success: false,
        message: "Failed to generate sales report",
        error: error.message,
      })
    }
  },

  // Get sales statistics
  getSalesStats: async (req, res) => {
    try {
      const today = new Date()
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate())
      const startOfWeek = new Date(today)
      startOfWeek.setDate(today.getDate() - today.getDay())
      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)

      const [todayStats, weekStats, monthStats, allTimeStats] = await Promise.all([
        Sale.getSalesReport(startOfDay, today),
        Sale.getSalesReport(startOfWeek, today),
        Sale.getSalesReport(startOfMonth, today),
        Sale.getSalesReport(new Date(0), today), // All time
      ])

      const stats = {
        today: todayStats[0] || { salesCount: 0, totalRevenue: 0, totalItemsSold: 0 },
        thisWeek: weekStats[0] || { salesCount: 0, totalRevenue: 0, totalItemsSold: 0 },
        thisMonth: monthStats[0] || { salesCount: 0, totalRevenue: 0, totalItemsSold: 0 },
        allTime: allTimeStats[0] || { salesCount: 0, totalRevenue: 0, totalItemsSold: 0 },
      }

      res.json({
        success: true,
        data: stats,
        message: "Sales statistics retrieved successfully",
      })
    } catch (error) {
      console.error("❌ Sales stats error:", error)
      res.status(500).json({
        success: false,
        message: "Failed to retrieve sales statistics",
        error: error.message,
      })
    }
  },
}

module.exports = salesController
