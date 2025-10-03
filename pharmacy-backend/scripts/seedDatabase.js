const mongoose = require("mongoose")
const Medicine = require("../models/Medicine")
require("dotenv").config()

// Set seeding mode to bypass validation
process.env.SEEDING_MODE = "true"

// Calculate future dates dynamically
const getRandomFutureDate = (minMonths = 6, maxMonths = 24) => {
  const today = new Date()
  const randomMonths = Math.floor(Math.random() * (maxMonths - minMonths + 1)) + minMonths
  const futureDate = new Date(today)
  futureDate.setMonth(futureDate.getMonth() + randomMonths)
  return futureDate
}

// Updated sample medicines with future expiry dates
const sampleMedicines = [
  {
    name: "Paracetamol",
    brand: "Generic",
    quantity: 120,
    price: 5.99,
    expiryDate: getRandomFutureDate(12, 18), // 12-18 months from now
    lowStockThreshold: 50,
    batchNumber: "PC-2024-001",
    category: "Pain Relief",
    description: "Pain relief and fever reducer",
  },
  {
    name: "Amoxicillin 500mg",
    brand: "Pfizer",
    quantity: 25,
    price: 12.5,
    expiryDate: getRandomFutureDate(8, 15), // 8-15 months from now
    lowStockThreshold: 30,
    batchNumber: "AM-2024-045",
    category: "Antibiotic",
    description: "Broad-spectrum antibiotic",
  },
  {
    name: "Ibuprofen 200mg",
    brand: "Advil",
    quantity: 80,
    price: 8.75,
    expiryDate: getRandomFutureDate(10, 20), // 10-20 months from now
    lowStockThreshold: 40,
    batchNumber: "IB-2024-078",
    category: "Pain Relief",
    description: "Anti-inflammatory pain reliever",
  },
  {
    name: "Lisinopril 10mg",
    brand: "Zestril",
    quantity: 42,
    price: 15.2,
    expiryDate: getRandomFutureDate(6, 12), // 6-12 months from now
    lowStockThreshold: 20,
    batchNumber: "LS-2024-022",
    category: "Cardiovascular",
    description: "ACE inhibitor for blood pressure",
  },
  {
    name: "Atorvastatin 20mg",
    brand: "Lipitor",
    quantity: 18,
    price: 22.4,
    expiryDate: getRandomFutureDate(3, 8), // 3-8 months from now (will show as expiring soon)
    lowStockThreshold: 25,
    batchNumber: "AT-2024-015",
    category: "Cardiovascular",
    description: "Cholesterol-lowering medication",
  },
  {
    name: "Metformin 500mg",
    brand: "Glucophage",
    quantity: 65,
    price: 7.3,
    expiryDate: getRandomFutureDate(15, 24), // 15-24 months from now
    lowStockThreshold: 30,
    batchNumber: "MF-2024-033",
    category: "Diabetes",
    description: "Type 2 diabetes medication",
  },
  {
    name: "Aspirin 325mg",
    brand: "Bayer",
    quantity: 200,
    price: 3.99,
    expiryDate: getRandomFutureDate(18, 30), // 18-30 months from now
    lowStockThreshold: 75,
    batchNumber: "AS-2024-089",
    category: "Pain Relief",
    description: "Blood thinner and pain reliever",
  },
  {
    name: "Omeprazole 20mg",
    brand: "Prilosec",
    quantity: 35,
    price: 18.5,
    expiryDate: getRandomFutureDate(9, 16), // 9-16 months from now
    lowStockThreshold: 20,
    batchNumber: "OM-2024-067",
    category: "Digestive",
    description: "Proton pump inhibitor for acid reflux",
  },
]

const seedDatabase = async () => {
  try {
    console.log("🌱 Starting database seeding...")
    console.log(`📍 Connecting to: ${process.env.MONGODB_URI}`)

    // Connect to MongoDB with IPv4 forced
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000, // 10 second timeout
      socketTimeoutMS: 45000, // 45 second socket timeout
      family: 4, // Force IPv4
      directConnection: true, // Direct connection
    })

    console.log("🍃 Connected to MongoDB")
    console.log(`📊 Database: ${mongoose.connection.name}`)
    console.log(`🌐 Host: ${mongoose.connection.host}`)

    // Check if medicines already exist
    const existingCount = await Medicine.countDocuments()

    if (existingCount > 0) {
      console.log(`⚠️  Found ${existingCount} existing medicines`)
      console.log("🗑️  Clearing existing medicines...")
      await Medicine.deleteMany({})
    }

    // Insert sample medicines using insertMany (bypasses some validations)
    console.log("📦 Inserting sample medicines...")
    console.log("📅 Using dynamically generated future expiry dates")

    // Use insertMany with ordered: false to continue on individual errors
    const medicines = await Medicine.insertMany(sampleMedicines, {
      ordered: false,
      runValidators: false, // Skip mongoose validations
    })

    console.log(`✅ Successfully inserted ${medicines.length} medicines:`)
    medicines.forEach((medicine, index) => {
      const expiryDate = new Date(medicine.expiryDate).toLocaleDateString()
      const isExpiringSoon = medicine.expiryDate <= new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      const expiryStatus = isExpiringSoon ? "⚠️  (Expiring Soon)" : "✅"

      console.log(
        `   ${index + 1}. ${medicine.name} (${medicine.brand}) - $${medicine.price} - Expires: ${expiryDate} ${expiryStatus}`,
      )
    })

    console.log("\n🎉 Database seeded successfully!")
    console.log("💡 You can now view the data in MongoDB Compass")
    console.log("🔄 Refresh your 'medicines' collection in Compass to see the data")
    console.log("🚀 Start your backend server with: npm run dev")

    // Reset seeding mode
    delete process.env.SEEDING_MODE

    process.exit(0)
  } catch (error) {
    console.error("❌ Error seeding database:", error.message)

    if (error.name === "ValidationError") {
      console.log("\n🔍 Validation errors found:")
      Object.values(error.errors).forEach((err) => {
        console.log(`   - ${err.path}: ${err.message}`)
      })
    }

    // Reset seeding mode
    delete process.env.SEEDING_MODE
    process.exit(1)
  }
}

// Handle graceful shutdown
process.on("SIGINT", async () => {
  console.log("\n⏹️  Seeding interrupted")
  delete process.env.SEEDING_MODE
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.close()
  }
  process.exit(0)
})

seedDatabase()
