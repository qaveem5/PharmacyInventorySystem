// API Configuration
const API_CONFIG = {
  BASE_URL: process.env.REACT_APP_API_URL || "http://localhost:3001/api",
  TIMEOUT: 10000,
  HEADERS: {
    "Content-Type": "application/json",
  },
}

// HTTP Client class
class HTTPClient {
  constructor(baseURL = API_CONFIG.BASE_URL) {
    this.baseURL = baseURL
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`
    const config = {
      headers: {
        ...API_CONFIG.HEADERS,
        ...options.headers,
      },
      ...options,
    }

    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT)

      const response = await fetch(url, {
        ...config,
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      const data = await response.json()

      if (!response.ok) {
        // Handle backend error responses
        throw new Error(data.message || `HTTP Error: ${response.status}`)
      }

      // Return the data property from backend response
      return data.success ? data.data : data
    } catch (error) {
      if (error.name === "AbortError") {
        throw new Error("Request timeout")
      }
      throw error
    }
  }

  get(endpoint, params = {}) {
    const queryString = new URLSearchParams(params).toString()
    const url = queryString ? `${endpoint}?${queryString}` : endpoint
    return this.request(url, { method: "GET" })
  }

  post(endpoint, data) {
    return this.request(endpoint, {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  put(endpoint, data) {
    return this.request(endpoint, {
      method: "PUT",
      body: JSON.stringify(data),
    })
  }

  delete(endpoint) {
    return this.request(endpoint, { method: "DELETE" })
  }
}

// Create HTTP client instance
const httpClient = new HTTPClient()

// API Service Classes
class InventoryAPI {
  async getAllMedicines(params = {}) {
    try {
      return await httpClient.get("/medicines", params)
    } catch (error) {
      throw new Error(`Failed to fetch medicines: ${error.message}`)
    }
  }

  async getMedicineById(id) {
    try {
      return await httpClient.get(`/medicines/${id}`)
    } catch (error) {
      throw new Error(`Failed to fetch medicine: ${error.message}`)
    }
  }

  async addMedicine(medicineData) {
    try {
      const newMedicine = await httpClient.post("/medicines", medicineData)
      return newMedicine
    } catch (error) {
      throw new Error(`Failed to add medicine: ${error.message}`)
    }
  }

  async updateMedicine(id, medicineData) {
    try {
      const updatedMedicine = await httpClient.put(`/medicines/${id}`, medicineData)
      return updatedMedicine
    } catch (error) {
      throw new Error(`Failed to update medicine: ${error.message}`)
    }
  }

  async deleteMedicine(id) {
    try {
      await httpClient.delete(`/medicines/${id}`)
      return { success: true, message: "Medicine deleted successfully" }
    } catch (error) {
      throw new Error(`Failed to delete medicine: ${error.message}`)
    }
  }

  async searchMedicines(query) {
    try {
      return await httpClient.get("/medicines/search", { q: query })
    } catch (error) {
      throw new Error(`Failed to search medicines: ${error.message}`)
    }
  }

  async getLowStockMedicines() {
    try {
      return await httpClient.get("/medicines/low-stock")
    } catch (error) {
      throw new Error(`Failed to fetch low stock medicines: ${error.message}`)
    }
  }

  async getExpiringMedicines(days = 30) {
    try {
      return await httpClient.get("/medicines/expiring", { days })
    } catch (error) {
      throw new Error(`Failed to fetch expiring medicines: ${error.message}`)
    }
  }

  async getMedicineStats() {
    try {
      return await httpClient.get("/medicines/stats")
    } catch (error) {
      throw new Error(`Failed to fetch medicine statistics: ${error.message}`)
    }
  }
}

class SalesAPI {
  async recordSale(saleData) {
    try {
      const sale = await httpClient.post("/sales", saleData)
      return sale
    } catch (error) {
      throw new Error(`Failed to record sale: ${error.message}`)
    }
  }

  async getAllSales(params = {}) {
    try {
      return await httpClient.get("/sales", params)
    } catch (error) {
      throw new Error(`Failed to fetch sales: ${error.message}`)
    }
  }

  async getSalesReport(startDate, endDate) {
    try {
      const params = {}
      if (startDate) params.startDate = startDate
      if (endDate) params.endDate = endDate

      return await httpClient.get("/sales/report", params)
    } catch (error) {
      throw new Error(`Failed to fetch sales report: ${error.message}`)
    }
  }

  async getSalesStats() {
    try {
      return await httpClient.get("/sales/stats")
    } catch (error) {
      throw new Error(`Failed to fetch sales statistics: ${error.message}`)
    }
  }
}

class ReportsAPI {
  async getDashboardReport() {
    try {
      return await httpClient.get("/reports/dashboard")
    } catch (error) {
      throw new Error(`Failed to fetch dashboard report: ${error.message}`)
    }
  }

  async getInventoryReport() {
    try {
      return await httpClient.get("/reports/inventory")
    } catch (error) {
      throw new Error(`Failed to fetch inventory report: ${error.message}`)
    }
  }
}

// Export API instances
export const inventoryAPI = new InventoryAPI()
export const salesAPI = new SalesAPI()
export const reportsAPI = new ReportsAPI()
export { httpClient }
