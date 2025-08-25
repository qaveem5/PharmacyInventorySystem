const express = require("express")
const { body, param, query } = require("express-validator")
const medicineController = require("../controllers/medicineController")
const validateRequest = require("../middleware/validateRequest")

const router = express.Router()

// Validation rules
const medicineValidation = [
  body("name").trim().isLength({ min: 2, max: 100 }).withMessage("Medicine name must be between 2 and 100 characters"),
  body("brand").optional().trim().isLength({ max: 50 }).withMessage("Brand name cannot exceed 50 characters"),
  body("quantity").isInt({ min: 0 }).withMessage("Quantity must be a positive integer"),
  body("price").isFloat({ min: 0 }).withMessage("Price must be a positive number"),
  body("expiryDate").isISO8601().withMessage("Expiry date must be a valid date"),
  body("lowStockThreshold").isInt({ min: 1 }).withMessage("Low stock threshold must be a positive integer"),
  body("batchNumber").optional().trim().isLength({ max: 20 }).withMessage("Batch number cannot exceed 20 characters"),
  body("category").optional().trim().isLength({ max: 30 }).withMessage("Category cannot exceed 30 characters"),
  body("description").optional().trim().isLength({ max: 500 }).withMessage("Description cannot exceed 500 characters"),
]

const idValidation = [param("id").isMongoId().withMessage("Invalid medicine ID")]

// Routes
router.get("/", medicineController.getAllMedicines)
router.get("/stats", medicineController.getMedicineStats)
router.get("/:id", idValidation, validateRequest, medicineController.getMedicineById)
router.post("/", medicineValidation, validateRequest, medicineController.createMedicine)
router.put("/:id", [...idValidation, ...medicineValidation], validateRequest, medicineController.updateMedicine)
router.delete("/:id", idValidation, validateRequest, medicineController.deleteMedicine)

module.exports = router
