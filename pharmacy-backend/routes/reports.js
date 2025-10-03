const express = require("express")
const { query } = require("express-validator")
const validateRequest = require("../middleware/validateRequest")

const router = express.Router()

// Import controllers
const medicineController = require("../controllers/medicineController")
const salesController = require("../controllers/salesController")

const dateValidation = [
  query("startDate").optional().isISO8601().withMessage("Start date must be a valid date"),
  query("endDate").optional().isISO8601().withMessage("End date must be a valid date"),
]

// Inventory reports
router.get("/inventory", medicineController.getMedicineStats)
router.get("/inventory/low-stock", medicineController.getLowStockMedicines)
router.get(
  "/inventory/expiring",
  query("days").optional().isInt({ min: 1, max: 365 }),
  validateRequest,
  medicineController.getExpiringMedicines,
)

// Sales reports
router.get("/sales", dateValidation, validateRequest, salesController.getSalesReport)
router.get("/sales/stats", salesController.getSalesStats)

// Combined dashboard report
router.get("/dashboard", async (req, res) => {
  try {
    // This would typically make database calls
    // For now, we'll simulate the data
    const dashboardData = {
      inventory: {
        totalMedicines: 42,
        lowStockItems: 5,
        expiringThisMonth: 3,
        totalValue: 15420.5,
      },
      sales: {
        todayRevenue: 450.75,
        weekRevenue: 2340.25,
        monthRevenue: 12450.75,
        todaySales: 8,
      },
      alerts: [
        {
          type: "low_stock",
          message: "5 medicines are running low on stock",
          severity: "warning",
        },
        {
          type: "expiring",
          message: "3 medicines are expiring this month",
          severity: "danger",
        },
      ],
    }

    res.json({
      success: true,
      data: dashboardData,
      message: "Dashboard report generated successfully",
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to generate dashboard report",
      error: error.message,
    })
  }
})

module.exports = router
