"use client"

import React from "react"
import MedicineCard from "../components/inventory/MedicineCard"
import SearchBar from "../components/common/SearchBar"
import { Link } from "react-router-dom"
import { useInventory } from "../context/InventoryContext"

const InventoryPage = () => {
  const {
    medicines,
    loading,
    error,
    searchTerm,
    filterBy,
    sortBy,
    viewMode,
    setSearchTerm,
    setFilter,
    setSort,
    setViewMode,
    filteredMedicines,
    stats,
  } = useInventory()

  // Generate search suggestions from medicine names, brands, and categories
  const searchSuggestions = React.useMemo(() => {
    const suggestions = new Set()
    medicines.forEach((medicine) => {
      if (medicine.name) suggestions.add(medicine.name)
      if (medicine.brand) suggestions.add(medicine.brand)
      if (medicine.category) suggestions.add(medicine.category)
    })
    return Array.from(suggestions).sort()
  }, [medicines])

  // Quick filter buttons
  const quickFilters = [
    { key: "all", label: "All Items", count: medicines.length },
    { key: "low-stock", label: "Low Stock", count: stats.lowStockItems },
    { key: "expiring", label: "Expiring Soon", count: stats.expiringThisMonth },
  ]

  const GridIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
      <path d="M1 2.5A1.5 1.5 0 0 1 2.5 1h3A1.5 1.5 0 0 1 7 2.5v3A1.5 1.5 0 0 1 5.5 7h-3A1.5 1.5 0 0 1 1 5.5v-3zM2.5 2a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5h-3zm6.5.5A1.5 1.5 0 0 1 10.5 1h3A1.5 1.5 0 0 1 15 2.5v3A1.5 1.5 0 0 1 13.5 7h-3A1.5 1.5 0 0 1 9 5.5v-3zm1.5-.5a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5h-3zM1 10.5A1.5 1.5 0 0 1 2.5 9h3A1.5 1.5 0 0 1 7 10.5v3A1.5 1.5 0 0 1 5.5 15h-3A1.5 1.5 0 0 1 1 13.5v-3zm1.5-.5a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5h-3zm6.5.5A1.5 1.5 0 0 1 10.5 9h3a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 13.5v-3zm1.5-.5a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-3a.5.5 0 0 0-.5-.5h-3z" />
    </svg>
  )

  const TableIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
      <path d="M0 2a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V2zm15 2h-4v3h4V4zm0 4h-4v3h4V8zm0 4h-4v3h3a1 1 0 0 0 1-1v-2zm-5 3v-3H6v3h4zm-5 0v-3H1v2a1 1 0 0 0 1 1h3zm-4-4h4V8H1v3zm0-4h4V4H1v3zm5-3v3h4V4H6zm4 4H6v3h4V8z" />
    </svg>
  )

  if (loading) {
    return (
      <div className="inventory-page">
        <div className="container-fluid px-4 py-4">
          <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "400px" }}>
            <div className="text-center">
              <div className="spinner mb-3"></div>
              <p>Loading inventory...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="inventory-page">
        <div className="container-fluid px-4 py-4">
          <div className="alert alert-danger">
            <h4>Error Loading Inventory</h4>
            <p>{error}</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="inventory-page">
      <div className="container-fluid px-4 py-4">
        {/* Header Section */}
        <div className="inventory-header">
          <div className="header-content">
            <div className="header-text">
              <h1 className="page-title">Medicine Inventory</h1>
              <p className="page-subtitle">Comprehensive management of your pharmacy stock</p>
            </div>
            <div className="header-stats">
              <div className="stat-item">
                <span className="stat-number">{stats.totalMedicines}</span>
                <span className="stat-label">Total Items</span>
              </div>
              <div className="stat-item">
                <span className="stat-number text-warning">{stats.lowStockItems}</span>
                <span className="stat-label">Low Stock</span>
              </div>
              <div className="stat-item">
                <span className="stat-number text-danger">{stats.expiringThisMonth}</span>
                <span className="stat-label">Expiring Soon</span>
              </div>
            </div>
          </div>

          <div className="header-actions">
            <Link to="/add-medicine" className="btn btn-primary btn-add-medicine">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z" />
              </svg>
              Add New Medicine
            </Link>
          </div>
        </div>

        {/* Enhanced Search and Filter Section */}
        <div className="inventory-controls">
          <div className="controls-left">
            <div className="search-container">
              <SearchBar
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="Search by name, brand, or category..."
                suggestions={searchSuggestions}
              />
            </div>

            {/* Quick Filter Buttons */}
            <div className="quick-filters">
              {quickFilters.map((filter) => (
                <button
                  key={filter.key}
                  className={`quick-filter-btn ${filterBy === filter.key ? "active" : ""}`}
                  onClick={() => setFilter(filter.key)}
                >
                  <span className="filter-label">{filter.label}</span>
                  <span className="filter-count">{filter.count}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="controls-right">
            <div className="sort-container">
              <label className="filter-label">Sort by</label>
              <select className="form-select filter-select" value={sortBy} onChange={(e) => setSort(e.target.value)}>
                <option value="name">Name A-Z</option>
                <option value="quantity">Quantity High-Low</option>
                <option value="price">Price High-Low</option>
                <option value="expiry">Expiry Date</option>
              </select>
            </div>

            <div className="view-toggle">
              <button
                className={`view-btn ${viewMode === "grid" ? "active" : ""}`}
                onClick={() => setViewMode("grid")}
                title="Grid View"
              >
                <GridIcon />
              </button>
              <button
                className={`view-btn ${viewMode === "table" ? "active" : ""}`}
                onClick={() => setViewMode("table")}
                title="Table View"
              >
                <TableIcon />
              </button>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="inventory-results">
          <div className="results-header">
            <span className="results-count">
              Showing {filteredMedicines.length} of {medicines.length} medicines
              {searchTerm && <span className="search-term"> for "{searchTerm}"</span>}
            </span>
            {searchTerm && (
              <button className="btn btn-sm btn-outline-secondary" onClick={() => setSearchTerm("")}>
                Clear Search
              </button>
            )}
          </div>

          {filteredMedicines.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" fill="#e0e7ff" viewBox="0 0 16 16">
                  <path d="M11 1a1 1 0 0 1 1 1v1h1a1 1 0 0 1 1 1v1H2V4a1 1 0 0 1 1-1h1V2a1 1 0 0 1 1-1h6zm0 2H5v1h6V3zm-7 8a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" />
                  <path d="M0 6.5A1.5 1.5 0 0 1 1.5 5h13A1.5 1.5 0 0 1 16 6.5v7a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 0 13.5v-7zM1.5 6a.5.5 0 0 0-.5.5v7a.5.5 0 0 0 .5.5h13a.5.5 0 0 0 .5-.5v-7a.5.5 0 0 0-.5-.5h-13z" />
                </svg>
              </div>
              <h4>No medicines found</h4>
              <p>
                {searchTerm
                  ? `No medicines match "${searchTerm}". Try adjusting your search.`
                  : "Try adjusting your filters or add new medicines to your inventory."}
              </p>
              {searchTerm && (
                <button className="btn btn-primary mt-3" onClick={() => setSearchTerm("")}>
                  Show All Medicines
                </button>
              )}
            </div>
          ) : (
            <div className={`medicines-container ${viewMode}`}>
              {viewMode === "grid" ? (
                <div className="medicines-grid">
                  {filteredMedicines.map((medicine) => (
                    <MedicineCard key={medicine._id || medicine.id} medicine={medicine} />
                  ))}
                </div>
              ) : (
                <div className="medicines-table-container">
                  <table className="medicines-table">
                    <thead>
                      <tr>
                        <th>Medicine</th>
                        <th>Brand</th>
                        <th>Category</th>
                        <th>Quantity</th>
                        <th>Price</th>
                        <th>Expiry Date</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredMedicines.map((medicine) => {
                        const isLowStock = medicine.quantity <= medicine.lowStockThreshold
                        const isExpiring =
                          new Date(medicine.expiryDate) <= new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)

                        return (
                          <tr key={medicine._id || medicine.id} className="table-row">
                            <td className="medicine-name">
                              <div className="name-cell">
                                <span className="name">{medicine.name}</span>
                                <span className="batch">Batch: {medicine.batchNumber}</span>
                              </div>
                            </td>
                            <td>{medicine.brand}</td>
                            <td>
                              <span className="category-badge">{medicine.category}</span>
                            </td>
                            <td>
                              <span className={`quantity ${isLowStock ? "low-stock" : ""}`}>
                                {medicine.quantity} units
                              </span>
                            </td>
                            <td className="price">${medicine.price.toFixed(2)}</td>
                            <td className={isExpiring ? "expiring" : ""}>
                              {new Date(medicine.expiryDate).toLocaleDateString()}
                            </td>
                            <td>
                              <div className="status-badges">
                                {isLowStock && <span className="badge badge-warning">Low Stock</span>}
                                {isExpiring && <span className="badge badge-danger">Expiring</span>}
                                {!isLowStock && !isExpiring && <span className="badge badge-success">Good</span>}
                              </div>
                            </td>
                            <td>
                              <Link
                                to={`/edit-medicine/${medicine._id || medicine.id}`}
                                className="btn btn-sm btn-outline-primary"
                              >
                                Edit
                              </Link>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default InventoryPage
