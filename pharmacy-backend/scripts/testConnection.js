const mongoose = require("mongoose")
require("dotenv").config()

const testConnection = async () => {
  try {
    console.log("🔍 Testing MongoDB connection...")
    console.log(`📍 Connecting to: ${process.env.MONGODB_URI}`)

    // Add connection options to handle potential issues
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000, // 10 second timeout
      socketTimeoutMS: 45000, // 45 second socket timeout
      family: 4, // Force IPv4
      directConnection: true, // Direct connection
    })

    console.log("✅ MongoDB connection successful!")
    console.log(`📊 Database: ${mongoose.connection.name}`)
    console.log(`🌐 Host: ${mongoose.connection.host}`)
    console.log(`🔌 Port: ${mongoose.connection.port}`)

    // List collections (should show medicines and sales)
    const collections = await mongoose.connection.db.listCollections().toArray()
    console.log(`📁 Collections: ${collections.map((c) => c.name).join(", ") || "None"}`)

    // Check if medicines collection has data
    const Medicine = mongoose.model("Medicine", new mongoose.Schema({}, { strict: false }))
    const medicineCount = await Medicine.countDocuments()
    console.log(`💊 Medicines in database: ${medicineCount}`)

    await mongoose.connection.close()
    console.log("🔐 Connection closed")
  } catch (error) {
    console.error("❌ Connection failed:", error.message)

    if (error.code === "ECONNREFUSED") {
      console.log("\n🔄 Trying alternative connection methods...")

      const alternatives = [
        "mongodb://localhost:27017/pharmacy_inventory",
        "mongodb://127.0.0.1:27017/pharmacy_inventory?directConnection=true",
      ]

      for (const uri of alternatives) {
        try {
          console.log(`\n📍 Testing: ${uri}`)
          await mongoose.connect(uri, {
            family: 4,
            serverSelectionTimeoutMS: 5000,
            directConnection: true,
          })
          console.log("✅ Alternative connection successful!")
          console.log(`💡 Update your .env with: MONGODB_URI=${uri}`)
          await mongoose.connection.close()
          return
        } catch (altError) {
          console.log(`❌ Failed: ${altError.message}`)
        }
      }

      console.log("\n💡 All connection attempts failed. Try:")
      console.log("   1. Run Command Prompt as Administrator")
      console.log("   2. Check Windows Firewall settings")
      console.log("   3. Restart MongoDB service")
    }
  }

  process.exit(0)
}

testConnection()
