const Medicine = require("../models/Medicine")
const Sale = require("../models/Sale")

const reportsController = {
  // Get dashboard report
  getDashboardReport: async (req, res) => {
    try {
      console.log("📊 Generating dashboard report...")

      // Get medicine statistics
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

      // Get sales statistics from database
      const today = new Date()
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate())
      const startOfWeek = new Date(today)
      startOfWeek.setDate(today.getDate() - today.getDay())
      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)

      const [todayStats, weekStats, monthStats] = await Promise.all([
        Sale.getSalesReport(startOfDay, today),
        Sale.getSalesReport(startOfWeek, today),
        Sale.getSalesReport(startOfMonth, today),
      ])

      const dashboardData = {
        inventory: {
          totalMedicines,
          lowStockItems: lowStockItems.length,
          expiringThisMonth: expiringThisMonth.length,
          totalValue: totalValueResult[0]?.totalValue || 0,
        },
        sales: {
          todayRevenue: todayStats[0]?.totalRevenue || 0,
          weekRevenue: weekStats[0]?.totalRevenue || 0,
          monthRevenue: monthStats[0]?.totalRevenue || 0,
          todaySales: todayStats[0]?.totalSales || 0,
        },
        alerts: [
          ...(lowStockItems.length > 0
            ? [
                {
                  type: "low_stock",
                  message: `${lowStockItems.length} medicines are running low on stock`,
                  severity: "warning",
                },
              ]
            : []),
          ...(expiringThisMonth.length > 0
            ? [
                {
                  type: "expiring",
                  message: `${expiringThisMonth.length} medicines are expiring this month`,
                  severity: "danger",
                },
              ]
            : []),
        ],
      }

      console.log("✅ Dashboard report generated successfully")

      res.json({
        success: true,
        data: dashboardData,
        message: "Dashboard report generated successfully",
      })
    } catch (error) {
      console.error("❌ Dashboard report error:", error)
      res.status(500).json({
        success: false,
        message: "Failed to generate dashboard report",
        error: error.message,
      })
    }
  },
}

module.exports = reportsController
