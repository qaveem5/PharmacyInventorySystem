"use client"

import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { reportsAPI } from "../services/api"

const DashboardPage = () => {
  const [stats, setStats] = useState({
    totalMedicines: 0,
    lowStockItems: 0,
    expiringThisMonth: 0,
    totalSales: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        const dashboardData = await reportsAPI.getDashboardReport()

        setStats({
          totalMedicines: dashboardData.inventory.totalMedicines,
          lowStockItems: dashboardData.inventory.lowStockItems,
          expiringThisMonth: dashboardData.inventory.expiringThisMonth,
          totalSales: dashboardData.sales.monthRevenue,
        })
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  // Pharmacy icons for stats
  const PillIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="currentColor" viewBox="0 0 16 16">
      <path d="M11 1a1 1 0 0 1 1 1v1h1a1 1 0 0 1 1 1v1H2V4a1 1 0 0 1 1-1h1V2a1 1 0 0 1 1-1h6zm0 2H5v1h6V3zm-7 8a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" />
      <path d="M0 6.5A1.5 1.5 0 0 1 1.5 5h13A1.5 1.5 0 0 1 16 6.5v7a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 0 13.5v-7zM1.5 6a.5.5 0 0 0-.5.5v7a.5.5 0 0 0 .5.5h13a.5.5 0 0 0 .5-.5v-7a.5.5 0 0 0-.5-.5h-13z" />
    </svg>
  )

  const WarningIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="currentColor" viewBox="0 0 16 16">
      <path d="M7.938 2.016A.13.13 0 0 1 8.002 2a.13.13 0 0 1 .063.016.146.146 0 0 1 .054.057l6.857 11.667c.036.06.035.124.002.183a.163.163 0 0 1-.054.06.116.116 0 0 1-.066.017H1.146a.115.115 0 0 1-.066-.017.163.163 0 0 1-.054-.06.176.176 0 0 1 .002-.183L7.884 2.073a.147.147 0 0 1 .054-.057zm1.044-.45a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767L8.982 1.566z" />
      <path d="M7.002 12a1 1 0 1 1 2 0 1 1 0 0 1-2 0zM7.1 5.995a.905.905 0 1 1 1.8 0l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995z" />
    </svg>
  )

  const ExpiryIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="currentColor" viewBox="0 0 16 16">
      <path d="M8 3.5a.5.5 0 0 0-1 0V9a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 8.71V3.5z" />
      <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm7-8A7 7 0 1 1 1 8a7 7 0 0 1 14 0z" />
    </svg>
  )

  const SalesIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="currentColor" viewBox="0 0 16 16">
      <path d="M0 1.5A.5.5 0 0 1 .5 1H2a.5.5 0 0 1 .485.379L2.89 3H14.5a.5.5 0 0 1 .491.592l-1.5 8A.5.5 0 0 1 13 12H4a.5.5 0 0 1-.491-.408L2.01 3.607 1.61 2H.5a.5.5 0 0 1-.5-.5zM3.102 4l1.313 7h8.17l1.313-7H3.102zM5 12a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm-7 1a1 1 0 1 1 0 2 1 1 0 0 1 0-2zm7 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2z" />
    </svg>
  )

  if (loading) {
    return (
      <div className="container">
        <div className="dashboard-header">
          <h1>Pharmacy Dashboard</h1>
          <p className="text-muted">Loading dashboard data...</p>
        </div>
        <div className="d-flex justify-content-center">
          <div className="spinner"></div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container">
        <div className="dashboard-header">
          <h1>Pharmacy Dashboard</h1>
          <div className="alert alert-danger">Error loading dashboard data: {error}</div>
        </div>
      </div>
    )
  }

  return (
    <div className="container">
      <div className="dashboard-header">
        <h1>Pharmacy Dashboard</h1>
        <p className="text-muted">Overview of your pharmacy operations</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card primary">
          <div className="card-body p-4">
            <div className="d-flex align-items-center">
              <div className="stat-icon">
                <PillIcon />
              </div>
              <div className="ms-3">
                <div className="stat-value">{stats.totalMedicines}</div>
                <div className="stat-label">Total Medicines</div>
              </div>
            </div>
          </div>
        </div>

        <div className="stat-card warning">
          <div className="card-body p-4">
            <div className="d-flex align-items-center">
              <div className="stat-icon">
                <WarningIcon />
              </div>
              <div className="ms-3">
                <div className="stat-value">{stats.lowStockItems}</div>
                <div className="stat-label">Low Stock Items</div>
              </div>
            </div>
          </div>
        </div>

        <div className="stat-card danger">
          <div className="card-body p-4">
            <div className="d-flex align-items-center">
              <div className="stat-icon">
                <ExpiryIcon />
              </div>
              <div className="ms-3">
                <div className="stat-value">{stats.expiringThisMonth}</div>
                <div className="stat-label">Expiring Soon</div>
              </div>
            </div>
          </div>
        </div>

        <div className="stat-card success">
          <div className="card-body p-4">
            <div className="d-flex align-items-center">
              <div className="stat-icon">
                <SalesIcon />
              </div>
              <div className="ms-3">
                <div className="stat-value">${stats.totalSales.toFixed(2)}</div>
                <div className="stat-label">Monthly Sales</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="action-buttons">
        <Link to="/inventory" className="btn btn-primary">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            fill="currentColor"
            viewBox="0 0 16 16"
            className="me-2"
          >
            <path d="M11 1a1 1 0 0 1 1 1v1h1a1 1 0 0 1 1 1v1H2V4a1 1 0 0 1 1-1h1V2a1 1 0 0 1 1-1h6zm0 2H5v1h6V3zm-7 8a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" />
            <path d="M0 6.5A1.5 1.5 0 0 1 1.5 5h13A1.5 1.5 0 0 1 16 6.5v7a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 0 13.5v-7zM1.5 6a.5.5 0 0 0-.5.5v7a.5.5 0 0 0 .5.5h13a.5.5 0 0 0 .5-.5v-7a.5.5 0 0 0-.5-.5h-13z" />
          </svg>
          Manage Inventory
        </Link>
        <Link to="/sales" className="btn btn-success">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            fill="currentColor"
            viewBox="0 0 16 16"
            className="me-2"
          >
            <path d="M0 1.5A.5.5 0 0 1 .5 1H2a.5.5 0 0 1 .485.379L2.89 3H14.5a.5.5 0 0 1 .491.592l-1.5 8A.5.5 0 0 1 13 12H4a.5.5 0 0 1-.491-.408L2.01 3.607 1.61 2H.5a.5.5 0 0 1-.5-.5zM3.102 4l1.313 7h8.17l1.313-7H3.102zM5 12a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm-7 1a1 1 0 1 1 0 2 1 1 0 0 1 0-2zm7 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2z" />
          </svg>
          Record Sale
        </Link>
      </div>
    </div>
  )
}

export default DashboardPage
