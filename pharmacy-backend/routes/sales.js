const express = require("express")
const salesController = require("../controllers/salesController")

const router = express.Router()

// Temporarily remove all validation to test core functionality
router.get("/", salesController.getAllSales)
router.get("/report", salesController.getSalesReport)
router.get("/stats", salesController.getSalesStats)
router.post("/", salesController.recordSale) // No validation middleware

module.exports = router
