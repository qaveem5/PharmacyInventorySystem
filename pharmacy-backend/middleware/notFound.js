const notFound = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
    availableEndpoints: {
      medicines: "/api/medicines",
      sales: "/api/sales",
      reports: "/api/reports",
      health: "/health",
    },
  })
}

module.exports = notFound
