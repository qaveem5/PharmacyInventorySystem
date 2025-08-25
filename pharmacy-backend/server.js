const express = require("express")
const cors = require("cors")
const helmet = require("helmet")
const morgan = require("morgan")
require("dotenv").config()

// Import database connection
const connectDB = require("./config/database")

// Import routes
const medicineRoutes = require("./routes/medicines")
const salesRoutes = require("./routes/sales")
const reportsRoutes = require("./routes/reports")

const app = express()
const PORT = process.env.PORT || 3001

// Connect to MongoDB
connectDB()

// Security middleware
app.use(helmet())

// CORS configuration
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  }),
)

// Body parsing middleware
app.use(express.json({ limit: "10mb" }))
app.use(express.urlencoded({ extended: true }))

// Logging middleware
app.use(morgan("combined"))

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: "Connected",
  })
})

// API routes
app.use("/api/medicines", medicineRoutes)
app.use("/api/sales", salesRoutes)
app.use("/api/reports", reportsRoutes)

// Root endpoint
app.get("/", (req, res) => {
  res.json({
    message: "Pharmacy Inventory Management API",
    version: "1.0.0",
    database: "MongoDB",
    endpoints: {
      medicines: "/api/medicines",
      sales: "/api/sales",
      reports: "/api/reports",
      health: "/health",
    },
  })
})

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`)
  console.log(`📊 Environment: ${process.env.NODE_ENV || "development"}`)
  console.log(`🌐 Frontend URL: ${process.env.FRONTEND_URL || "http://localhost:3000"}`)
  console.log(`🍃 Database: MongoDB`)
})

module.exports = app
