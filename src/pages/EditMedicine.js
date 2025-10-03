"use client"

import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useInventory } from "../context/InventoryContext"
import { useFormValidation, medicineValidationSchema } from "../utils/validation"
import { inventoryAPI } from "../services/api"

const EditMedicine = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const { updateMedicine, deleteMedicine } = useInventory()
  const [submitStatus, setSubmitStatus] = useState({ type: "", message: "" })
  const [loading, setLoading] = useState(true)
  const [medicine, setMedicine] = useState(null)

  const categories = [
    "Pain Relief",
    "Antibiotic",
    "Cardiovascular",
    "Diabetes",
    "Respiratory",
    "Digestive",
    "Neurological",
    "Dermatological",
    "Vitamins & Supplements",
    "Other",
  ]

  // Initialize form validation with empty values first
  const { values, errors, touched, isSubmitting, handleChange, handleBlur, handleSubmit, resetForm } =
    useFormValidation(medicineValidationSchema, {
      name: "",
      brand: "",
      quantity: "",
      price: "",
      expiryDate: "",
      lowStockThreshold: "",
      batchNumber: "",
      category: "",
      description: "",
    })

  // Fetch medicine data on component mount
  useEffect(() => {
    const fetchMedicine = async () => {
      try {
        setLoading(true)
        const medicineData = await inventoryAPI.getMedicineById(id)
        setMedicine(medicineData)

        // Update form values with fetched data
        Object.keys(medicineData).forEach((key) => {
          if (key === "expiryDate") {
            // Format date for input field
            const date = new Date(medicineData[key])
            const formattedDate = date.toISOString().split("T")[0]
            handleChange(key, formattedDate)
          } else if (key in values) {
            handleChange(key, medicineData[key] || "")
          }
        })
      } catch (error) {
        setSubmitStatus({
          type: "error",
          message: `Failed to load medicine: ${error.message}`,
        })
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchMedicine()
    }
  }, [id])

  const onSubmit = async (formData) => {
    setSubmitStatus({ type: "", message: "" })

    try {
      const result = await updateMedicine(id, formData)

      if (result.success) {
        setSubmitStatus({
          type: "success",
          message: "Medicine updated successfully!",
        })

        // Navigate back to inventory after successful update
        setTimeout(() => {
          navigate("/inventory")
        }, 2000)
      } else {
        setSubmitStatus({
          type: "error",
          message: result.error || "Failed to update medicine",
        })
      }
    } catch (error) {
      setSubmitStatus({
        type: "error",
        message: "An unexpected error occurred",
      })
    }
  }

  const handleFormSubmit = (e) => {
    e.preventDefault()
    handleSubmit(onSubmit)
  }

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this medicine? This action cannot be undone.")) {
      try {
        const result = await deleteMedicine(id)

        if (result.success) {
          setSubmitStatus({
            type: "success",
            message: "Medicine deleted successfully!",
          })

          setTimeout(() => {
            navigate("/inventory")
          }, 1500)
        } else {
          setSubmitStatus({
            type: "error",
            message: result.error || "Failed to delete medicine",
          })
        }
      } catch (error) {
        setSubmitStatus({
          type: "error",
          message: "Failed to delete medicine",
        })
      }
    }
  }

  if (loading) {
    return (
      <div className="container mt-4">
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "400px" }}>
          <div className="text-center">
            <div className="spinner mb-3"></div>
            <p>Loading medicine details...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!medicine) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">
          <h4>Medicine Not Found</h4>
          <p>The requested medicine could not be found.</p>
          <button className="btn btn-primary" onClick={() => navigate("/inventory")}>
            Back to Inventory
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mt-4">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="form-container">
            <div className="form-header">
              <h2>Edit Medicine</h2>
              <p>Update the details of {medicine.name}</p>
            </div>

            {submitStatus.message && (
              <div className={`alert alert-${submitStatus.type === "success" ? "success" : "danger"} mb-4`}>
                {submitStatus.message}
              </div>
            )}

            <form onSubmit={handleFormSubmit} noValidate>
              <div className="row">
                {/* Medicine Name */}
                <div className="col-md-6 mb-3">
                  <label className="form-label">
                    Medicine Name <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className={`form-control ${errors.name && touched.name ? "is-invalid" : ""}`}
                    value={values.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    onBlur={() => handleBlur("name")}
                    placeholder="Enter medicine name"
                  />
                  {errors.name && touched.name && <div className="invalid-feedback">{errors.name}</div>}
                </div>

                {/* Brand */}
                <div className="col-md-6 mb-3">
                  <label className="form-label">Brand</label>
                  <input
                    type="text"
                    className={`form-control ${errors.brand && touched.brand ? "is-invalid" : ""}`}
                    value={values.brand}
                    onChange={(e) => handleChange("brand", e.target.value)}
                    onBlur={() => handleBlur("brand")}
                    placeholder="Enter brand name"
                  />
                  {errors.brand && touched.brand && <div className="invalid-feedback">{errors.brand}</div>}
                </div>
              </div>

              <div className="row">
                {/* Category */}
                <div className="col-md-6 mb-3">
                  <label className="form-label">Category</label>
                  <select
                    className={`form-select ${errors.category && touched.category ? "is-invalid" : ""}`}
                    value={values.category}
                    onChange={(e) => handleChange("category", e.target.value)}
                    onBlur={() => handleBlur("category")}
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                  {errors.category && touched.category && <div className="invalid-feedback">{errors.category}</div>}
                </div>

                {/* Batch Number */}
                <div className="col-md-6 mb-3">
                  <label className="form-label">Batch Number</label>
                  <input
                    type="text"
                    className={`form-control ${errors.batchNumber && touched.batchNumber ? "is-invalid" : ""}`}
                    value={values.batchNumber}
                    onChange={(e) => handleChange("batchNumber", e.target.value)}
                    onBlur={() => handleBlur("batchNumber")}
                    placeholder="e.g., PC-2023-001"
                  />
                  {errors.batchNumber && touched.batchNumber && (
                    <div className="invalid-feedback">{errors.batchNumber}</div>
                  )}
                  <div className="form-text">Format: XX-YYYY-XXX (optional)</div>
                </div>
              </div>

              <div className="row">
                {/* Quantity */}
                <div className="col-md-4 mb-3">
                  <label className="form-label">
                    Quantity <span className="text-danger">*</span>
                  </label>
                  <input
                    type="number"
                    className={`form-control ${errors.quantity && touched.quantity ? "is-invalid" : ""}`}
                    value={values.quantity}
                    onChange={(e) => handleChange("quantity", e.target.value)}
                    onBlur={() => handleBlur("quantity")}
                    min="0"
                    placeholder="Enter quantity"
                  />
                  {errors.quantity && touched.quantity && <div className="invalid-feedback">{errors.quantity}</div>}
                </div>

                {/* Price */}
                <div className="col-md-4 mb-3">
                  <label className="form-label">
                    Price ($) <span className="text-danger">*</span>
                  </label>
                  <input
                    type="number"
                    className={`form-control ${errors.price && touched.price ? "is-invalid" : ""}`}
                    value={values.price}
                    onChange={(e) => handleChange("price", e.target.value)}
                    onBlur={() => handleBlur("price")}
                    min="0.01"
                    step="0.01"
                    placeholder="0.00"
                  />
                  {errors.price && touched.price && <div className="invalid-feedback">{errors.price}</div>}
                </div>

                {/* Low Stock Threshold */}
                <div className="col-md-4 mb-3">
                  <label className="form-label">
                    Low Stock Threshold <span className="text-danger">*</span>
                  </label>
                  <input
                    type="number"
                    className={`form-control ${errors.lowStockThreshold && touched.lowStockThreshold ? "is-invalid" : ""}`}
                    value={values.lowStockThreshold}
                    onChange={(e) => handleChange("lowStockThreshold", e.target.value)}
                    onBlur={() => handleBlur("lowStockThreshold")}
                    min="1"
                    placeholder="10"
                  />
                  {errors.lowStockThreshold && touched.lowStockThreshold && (
                    <div className="invalid-feedback">{errors.lowStockThreshold}</div>
                  )}
                  <div className="form-text">Alert when stock falls below this number</div>
                </div>
              </div>

              {/* Expiry Date */}
              <div className="mb-3">
                <label className="form-label">
                  Expiry Date <span className="text-danger">*</span>
                </label>
                <input
                  type="date"
                  className={`form-control ${errors.expiryDate && touched.expiryDate ? "is-invalid" : ""}`}
                  value={values.expiryDate}
                  onChange={(e) => handleChange("expiryDate", e.target.value)}
                  onBlur={() => handleBlur("expiryDate")}
                />
                {errors.expiryDate && touched.expiryDate && <div className="invalid-feedback">{errors.expiryDate}</div>}
              </div>

              {/* Description */}
              <div className="mb-4">
                <label className="form-label">Description</label>
                <textarea
                  className={`form-control ${errors.description && touched.description ? "is-invalid" : ""}`}
                  rows="3"
                  value={values.description}
                  onChange={(e) => handleChange("description", e.target.value)}
                  onBlur={() => handleBlur("description")}
                  placeholder="Enter medicine description (optional)"
                />
                {errors.description && touched.description && (
                  <div className="invalid-feedback">{errors.description}</div>
                )}
              </div>

              {/* Form Actions */}
              <div className="d-flex justify-content-between">
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => navigate("/inventory")}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-danger"
                    onClick={handleDelete}
                    disabled={isSubmitting}
                  >
                    Delete Medicine
                  </button>
                </div>
                <div className="d-flex gap-2">
                  <button type="button" className="btn btn-outline-primary" onClick={resetForm} disabled={isSubmitting}>
                    Reset Changes
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <span className="spinner me-2"></span>
                        Updating Medicine...
                      </>
                    ) : (
                      "Update Medicine"
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EditMedicine
