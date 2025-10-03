"use client"

import { useState, useEffect } from "react"
import { inventoryAPI, salesAPI } from "../services/api"

const Sales = () => {
  const [medicines, setMedicines] = useState([])
  const [cart, setCart] = useState([])
  const [selectedMedicine, setSelectedMedicine] = useState("")
  const [quantity, setQuantity] = useState(1)
  const [customerName, setCustomerName] = useState("")
  const [customerPhone, setCustomerPhone] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState({ type: "", text: "" })

  // Fetch medicines on component mount
  useEffect(() => {
    const fetchMedicines = async () => {
      try {
        setLoading(true)
        const medicinesData = await inventoryAPI.getAllMedicines()
        setMedicines(medicinesData)
      } catch (error) {
        setMessage({ type: "error", text: `Failed to load medicines: ${error.message}` })
      } finally {
        setLoading(false)
      }
    }

    fetchMedicines()
  }, [])

  const addToCart = () => {
    if (!selectedMedicine || quantity <= 0) return

    const medicine = medicines.find((m) => m._id === selectedMedicine)
    if (!medicine) return

    // Check if medicine already in cart
    const existingItem = cart.find((item) => item.medicineId === medicine._id)
    if (existingItem) {
      setCart(
        cart.map((item) =>
          item.medicineId === medicine._id
            ? { ...item, quantity: item.quantity + quantity, total: (item.quantity + quantity) * item.unitPrice }
            : item,
        ),
      )
    } else {
      setCart([
        ...cart,
        {
          medicineId: medicine._id,
          medicineName: medicine.name,
          quantity: quantity,
          unitPrice: medicine.price,
          total: medicine.price * quantity,
        },
      ])
    }

    setSelectedMedicine("")
    setQuantity(1)
  }

  const removeFromCart = (medicineId) => {
    setCart(cart.filter((item) => item.medicineId !== medicineId))
  }

  const completeSale = async () => {
    if (cart.length === 0) {
      setMessage({ type: "error", text: "Cart is empty" })
      return
    }

    setIsProcessing(true)
    try {
      const saleData = {
        items: cart.map((item) => ({
          medicineId: item.medicineId,
          quantity: item.quantity,
          price: item.unitPrice,
        })),
        customerName: customerName || null,
        customerPhone: customerPhone || null,
        paymentMethod: "cash",
      }

      await salesAPI.recordSale(saleData)

      setMessage({ type: "success", text: "Sale completed successfully!" })
      setCart([])
      setCustomerName("")
      setCustomerPhone("")

      // Refresh medicines to update quantities
      const updatedMedicines = await inventoryAPI.getAllMedicines()
      setMedicines(updatedMedicines)

      // Clear message after 3 seconds
      setTimeout(() => setMessage({ type: "", text: "" }), 3000)
    } catch (error) {
      setMessage({ type: "error", text: error.message })
    } finally {
      setIsProcessing(false)
    }
  }

  const totalAmount = cart.reduce((sum, item) => sum + item.total, 0)

  if (loading) {
    return (
      <div className="container mt-4">
        <div className="d-flex justify-content-center">
          <div className="spinner"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mt-4">
      <h2 className="mb-4">Sales Transaction</h2>

      {message.text && (
        <div className={`alert alert-${message.type === "success" ? "success" : "danger"} mb-4`}>{message.text}</div>
      )}

      <div className="row">
        <div className="col-md-6">
          <div className="card mb-4">
            <div className="card-body">
              <h5 className="card-title">Add Medicine to Sale</h5>

              <div className="mb-3">
                <label className="form-label">Customer Name (Optional)</label>
                <input
                  type="text"
                  className="form-control"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter customer name"
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Customer Phone (Optional)</label>
                <input
                  type="tel"
                  className="form-control"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Enter customer phone"
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Select Medicine</label>
                <select
                  className="form-select"
                  value={selectedMedicine}
                  onChange={(e) => setSelectedMedicine(e.target.value)}
                >
                  <option value="">-- Select Medicine --</option>
                  {medicines
                    .filter((m) => m.quantity > 0)
                    .map((medicine) => (
                      <option key={medicine._id} value={medicine._id}>
                        {medicine.name} - ${medicine.price.toFixed(2)} (Stock: {medicine.quantity})
                      </option>
                    ))}
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label">Quantity</label>
                <input
                  type="number"
                  className="form-control"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(Number.parseInt(e.target.value) || 1)}
                />
              </div>

              <button className="btn btn-primary" onClick={addToCart} disabled={!selectedMedicine}>
                Add to Cart
              </button>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title d-flex justify-content-between align-items-center">
                <span>Sale Cart</span>
                <span className="badge bg-primary rounded-pill">{cart.length} items</span>
              </h5>

              {cart.length === 0 ? (
                <p className="text-muted">No items in cart</p>
              ) : (
                <>
                  <div className="table-responsive">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Medicine</th>
                          <th>Price</th>
                          <th>Qty</th>
                          <th>Total</th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {cart.map((item) => (
                          <tr key={item.medicineId}>
                            <td>{item.medicineName}</td>
                            <td>${item.unitPrice.toFixed(2)}</td>
                            <td>{item.quantity}</td>
                            <td>${item.total.toFixed(2)}</td>
                            <td>
                              <button
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => removeFromCart(item.medicineId)}
                              >
                                Remove
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="d-flex justify-content-between align-items-center mt-4">
                    <h4>Total: ${totalAmount.toFixed(2)}</h4>
                    <button className="btn btn-success btn-lg" onClick={completeSale} disabled={isProcessing}>
                      {isProcessing ? "Processing..." : "Complete Sale"}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Sales
