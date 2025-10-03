"use client"

import { useState, useEffect, useCallback } from "react"
import { reportsAPI, salesAPI } from "../services/api"

const Reports = () => {
  const [reportData, setReportData] = useState(null)
  const [salesReport, setSalesReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
  })

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const [dashboardData, salesData] = await Promise.all([
        reportsAPI.getDashboardReport(),
        salesAPI.getSalesReport(dateRange.startDate, dateRange.endDate),
      ])

      setReportData(dashboardData)
      setSalesReport(salesData)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [dateRange.startDate, dateRange.endDate])

  useEffect(() => {
    fetchReports()
  }, [fetchReports])

  const handleDateRangeChange = (field, value) => {
    setDateRange((prev) => ({ ...prev, [field]: value }))
  }

  // Enhanced Icons with gradients
  const ChartIcon = () => (
    <div className="icon-wrapper bg-gradient-primary">
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
        <path d="M4 11H2v3h2v-3zm5-4H7v7h2V7zm5-5v12h-2V2h2zm-2-1a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1h-2zM6 7a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7zm-5 4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1v-3z" />
      </svg>
    </div>
  )

  const TrendIcon = () => (
    <div className="icon-wrapper bg-gradient-info">
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
        <path
          fillRule="evenodd"
          d="M1.5 1.5A.5.5 0 0 1 2 1h12a.5.5 0 0 1 .5.5v13a.5.5 0 0 1-.5.5H2a.5.5 0 0 1-.5-.5v-13zM2 2v12h12V2H2z"
        />
        <path d="m8.5 7.5.5-.5L10.5 8.5 13 6l.5.5L10.5 9.5 8.5 7.5 6 10l-.5-.5L8.5 7.5z" />
      </svg>
    </div>
  )

  const StarIcon = () => (
    <div className="icon-wrapper bg-gradient-warning">
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
        <path d="M7.657 6.247c.11-.33.576-.33.686 0l.645 1.937a2.89 2.89 0 0 0 1.829 1.828l1.936.645c.33.11.33.576 0 .686l-1.937.645a2.89 2.89 0 0 0-1.828 1.829l-.645 1.936a.361.361 0 0 1-.686 0l-.645-1.937a2.89 2.89 0 0 0-1.828-1.828l-1.937-.645a.361.361 0 0 1 0-.686l1.937-.645a2.89 2.89 0 0 0 1.828-1.828l.645-1.937zM3.794 1.148a.217.217 0 0 1 .412 0l.387 1.162c.173.518.579.924 1.097 1.097l1.162.387a.217.217 0 0 1 0 .412l-1.162.387A1.734 1.734 0 0 0 4.593 5.69l-.387 1.162a.217.217 0 0 1-.412 0L3.407 5.69A1.734 1.734 0 0 0 2.31 4.593l-1.162-.387a.217.217 0 0 1 0-.412l1.162-.387A1.734 1.734 0 0 0 3.407 2.31l.387-1.162zM10.863.099a.145.145 0 0 1 .274 0l.258.774c.115.346.386.617.732.732l.774.258a.145.145 0 0 1 0 .274l-.774.258a1.156 1.156 0 0 0-.732.732l-.258.774a.145.145 0 0 1-.274 0l-.258-.774a1.156 1.156 0 0 0-.732-.732L9.1 2.137a.145.145 0 0 1 0-.274l.774-.258c.346-.115.617-.386.732-.732L10.863.1z" />
      </svg>
    </div>
  )

  const AlertIcon = () => (
    <div className="icon-wrapper bg-gradient-danger">
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
        <path d="M7.938 2.016A.13.13 0 0 1 8.002 2a.13.13 0 0 1 .063.016.146.146 0 0 1 .054.057l6.857 11.667c.036.06.035.124.002.183a.163.163 0 0 1-.054.06.116.116 0 0 1-.066.017H1.146a.115.115 0 0 1-.066-.017.163.163 0 0 1-.054-.06.176.176 0 0 1 .002-.183L7.884 2.073a.147.147 0 0 1 .054-.057zm1.044-.45a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767L8.982 1.566z" />
        <path d="M7.002 12a1 1 0 1 1 2 0 1 1 0 0 1-2 0zM7.1 5.995a.905.905 0 1 1 1.8 0l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995z" />
      </svg>
    </div>
  )

  if (loading) {
    return (
      <div className="reports-container">
        <div className="container">
          <div className="reports-header">
            <div className="header-content">
              <div className="header-text">
                <h2>Reports & Analytics</h2>
                <p>Loading comprehensive reports...</p>
              </div>
            </div>
          </div>
          <div className="loading-container">
            <div className="loading-spinner">
              <div className="spinner-ring"></div>
            </div>
            <p className="loading-text">Crunching the numbers...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="reports-container">
        <div className="container">
          <div className="reports-header">
            <div className="header-content">
              <div className="header-text">
                <h2>Reports & Analytics</h2>
                <p>Comprehensive insights into your pharmacy operations</p>
              </div>
            </div>
          </div>
          <div className="error-container">
            <div className="error-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" fill="currentColor" viewBox="0 0 16 16">
                <path d="M7.938 2.016A.13.13 0 0 1 8.002 2a.13.13 0 0 1 .063.016.146.146 0 0 1 .054.057l6.857 11.667c.036.06.035.124.002.183a.163.163 0 0 1-.054.06.116.116 0 0 1-.066.017H1.146a.115.115 0 0 1-.066-.017.163.163 0 0 1-.054-.06.176.176 0 0 1 .002-.183L7.884 2.073a.147.147 0 0 1 .054-.057zm1.044-.45a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767L8.982 1.566z"/>
                <path d="M7.002 12a1 1 0 1 1 2 0 1 1 0 0 1-2 0zM7.1 5.995a.905.905 0 1 1 1.8 0l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995z"/>
              </svg>
            </div>
            <h3 className="error-title">Oops! Something went wrong</h3>
            <p className="error-message">{error}</p>
            <button className="btn btn-primary btn-retry" onClick={fetchReports}>
              Try Again
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="reports-container">
      <div className="container">
        {/* Enhanced Header */}
        <div className="reports-header">
          <div className="header-content">
            <div className="header-text">
              <div className="header-badge">Analytics Dashboard</div>
              <h1>Reports & Analytics</h1>
              <p>Comprehensive insights into your pharmacy operations and performance metrics</p>
            </div>
            <div className="header-actions">
              <button className="btn btn-refresh" onClick={fetchReports}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                >
                  <path fillRule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2v1z" />
                  <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466z" />
                </svg>
                Refresh Data
              </button>
            </div>
          </div>
        </div>

        {/* Date Range Controls */}
        <div className="reports-controls">
          <div className="controls-content">
            <div className="controls-header">
              <ChartIcon />
              <div className="controls-title">
                <h3>Sales Report Period</h3>
                <p>Select date range to analyze sales performance</p>
              </div>
            </div>
            <div className="date-controls">
              <div className="date-input-group">
                <label>Start Date</label>
                <div className="input-with-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                    <path d="M11 6.5a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5v-1z"/>
                    <path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5zM2 2a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1H2z"/>
                    <path d="M2.5 4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5H3a.5.5 0 0 1-.5-.5V4z"/>
                  </svg>
                  <input
                    type="date"
                    className="form-control"
                    value={dateRange.startDate}
                    onChange={(e) => handleDateRangeChange("startDate", e.target.value)}
                  />
                </div>
              </div>
              <div className="date-input-group">
                <label>End Date</label>
                <div className="input-with-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                    <path d="M11 6.5a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5v-1z"/>
                    <path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5zM2 2a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1H2z"/>
                    <path d="M2.5 4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5H3a.5.5 0 0 1-.5-.5V4z"/>
                  </svg>
                  <input
                    type="date"
                    className="form-control"
                    value={dateRange.endDate}
                    onChange={(e) => handleDateRangeChange("endDate", e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Metrics Grid */}
        <div className="metrics-grid">
          <div className="metric-card revenue">
            <div className="metric-background">
              <div className="metric-wave"></div>
            </div>
            <div className="metric-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" viewBox="0 0 16 16">
                <path d="M4 10.781c.148 1.667 1.513 2.85 3.591 3.003V15h1.043v-1.216c2.27-.179 3.678-1.438 3.678-3.3 0-1.59-.947-2.51-2.956-3.028l-.722-.187V3.467c1.122.11 1.879.714 2.07 1.616h1.47c-.166-1.6-1.54-2.748-3.54-2.875V1H7.591v1.233c-1.939.23-3.27 1.472-3.27 3.156 0 1.454.966 2.483 2.661 2.917l.61.162v4.031c-1.149-.17-1.94-.8-2.131-1.718H4zm3.391-3.836c-1.043-.263-1.6-.825-1.6-1.616 0-.944.704-1.641 1.8-1.828v3.495l-.2-.05zm1.591 1.872c1.287.323 1.852.859 1.852 1.769 0 1.097-.826 1.828-2.2 1.939V8.73l.348.086z" />
              </svg>
            </div>
            <div className="metric-content">
              <div className="metric-value">${salesReport?.summary?.totalRevenue?.toFixed(2) || "0.00"}</div>
              <div className="metric-label">Total Revenue</div>
              <div className="metric-period">
                {new Date(dateRange.startDate).toLocaleDateString()} - {new Date(dateRange.endDate).toLocaleDateString()}
              </div>
              <div className="metric-trend positive">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                  <path fillRule="evenodd" d="M8 12a.5.5 0 0 0 .5-.5V5.707l2.146 2.147a.5.5 0 0 0 .708-.708l-3-3a.5.5 0 0 0-.708 0l-3 3a.5.5 0 1 0 .708.708L7.5 5.707V11.5a.5.5 0 0 0 .5.5z"/>
                </svg>
                12.5% increase
              </div>
            </div>
          </div>

          <div className="metric-card sales">
            <div className="metric-background">
              <div className="metric-wave"></div>
            </div>
            <div className="metric-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" viewBox="0 0 16 16">
                <path d="M0 1.5A.5.5 0 0 1 .5 1H2a.5.5 0 0 1 .485.379L2.89 3H14.5a.5.5 0 0 1 .491.592l-1.5 8A.5.5 0 0 1 13 12H4a.5.5 0 0 1-.491-.408L2.01 3.607 1.61 2H.5a.5.5 0 0 1-.5-.5zM3.102 4l1.313 7h8.17l1.313-7H3.102zM5 12a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm-7 1a1 1 0 1 1 0 2 1 1 0 0 1 0-2zm7 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2z" />
              </svg>
            </div>
            <div className="metric-content">
              <div className="metric-value">{salesReport?.summary?.totalSales || 0}</div>
              <div className="metric-label">Total Sales</div>
              <div className="metric-period">Transactions completed</div>
              <div className="metric-trend positive">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                  <path fillRule="evenodd" d="M8 12a.5.5 0 0 0 .5-.5V5.707l2.146 2.147a.5.5 0 0 0 .708-.708l-3-3a.5.5 0 0 0-.708 0l-3 3a.5.5 0 1 0 .708.708L7.5 5.707V11.5a.5.5 0 0 0 .5.5z"/>
                </svg>
                8.2% increase
              </div>
            </div>
          </div>

          <div className="metric-card items">
            <div className="metric-background">
              <div className="metric-wave"></div>
            </div>
            <div className="metric-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" viewBox="0 0 16 16">
                <path d="M11 1a1 1 0 0 1 1 1v1h1a1 1 0 0 1 1 1v1H2V4a1 1 0 0 1 1-1h1V2a1 1 0 0 1 1-1h6zm0 2H5v1h6V3zm-7 8a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" />
                <path d="M0 6.5A1.5 1.5 0 0 1 1.5 5h13A1.5 1.5 0 0 1 16 6.5v7a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 0 13.5v-7zM1.5 6a.5.5 0 0 0-.5.5v7a.5.5 0 0 0 .5.5h13a.5.5 0 0 0 .5-.5v-7a.5.5 0 0 0-.5-.5h-13z" />
              </svg>
            </div>
            <div className="metric-content">
              <div className="metric-value">{salesReport?.summary?.totalItemsSold || 0}</div>
              <div className="metric-label">Items Sold</div>
              <div className="metric-period">Units dispensed</div>
              <div className="metric-trend positive">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                  <path fillRule="evenodd" d="M8 12a.5.5 0 0 0 .5-.5V5.707l2.146 2.147a.5.5 0 0 0 .708-.708l-3-3a.5.5 0 0 0-.708 0l-3 3a.5.5 0 1 0 .708.708L7.5 5.707V11.5a.5.5 0 0 0 .5.5z"/>
                </svg>
                5.7% increase
              </div>
            </div>
          </div>

          <div className="metric-card average">
            <div className="metric-background">
              <div className="metric-wave"></div>
            </div>
            <div className="metric-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" viewBox="0 0 16 16">
                <path d="M1 2.828c.885-.37 2.154-.769 3.388-.893 1.33-.134 2.458.063 3.112.752v9.746c-.935-.53-2.12-.603-3.213-.493-1.18.12-2.37.461-3.287.811V2.828zm7.5-.141c.654-.689 1.782-.886 3.112-.752 1.234.124 2.503.523 3.388.893v9.923c-.918-.35-2.107-.692-3.287-.81-1.094-.111-2.278-.039-3.213.492V2.687zM8 1.783C7.015.936 5.587.81 4.287.94c-1.514.153-3.042.672-3.994 1.105A.5.5 0 0 0 0 2.5v11a.5.5 0 0 0 .707.455c.882-.4 2.303-.881 3.68-1.02 1.409-.142 2.59.087 3.223.877a.5.5 0 0 0 .78 0c.633-.79 1.814-1.019 3.222-.877 1.378.139 2.8.62 3.681 1.02A.5.5 0 0 0 16 13.5v-11a.5.5 0 0 0-.293-.455c-.952-.433-2.48-.952-3.994-1.105C10.413.809 8.985.936 8 1.783z" />
              </svg>
            </div>
            <div className="metric-content">
              <div className="metric-value">${salesReport?.summary?.averageSaleValue?.toFixed(2) || "0.00"}</div>
              <div className="metric-label">Avg Sale Value</div>
              <div className="metric-period">Per transaction</div>
              <div className="metric-trend positive">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                  <path fillRule="evenodd" d="M8 12a.5.5 0 0 0 .5-.5V5.707l2.146 2.147a.5.5 0 0 0 .708-.708l-3-3a.5.5 0 0 0-.708 0l-3 3a.5.5 0 1 0 .708.708L7.5 5.707V11.5a.5.5 0 0 0 .5.5z"/>
                </svg>
                3.4% increase
              </div>
            </div>
          </div>
        </div>

        {/* Charts and Analytics */}
        <div className="row">
          {/* Daily Sales Chart */}
          <div className="col-lg-8 mb-4">
            <div className="chart-card">
              <div className="chart-header">
                <div className="chart-title">
                  <TrendIcon />
                  <div>
                    <h3>Daily Sales Trend</h3>
                    <p>Revenue overview for the selected period</p>
                  </div>
                </div>
                <div className="chart-legend">
                  <div className="legend-item">
                    <div className="legend-color revenue-color"></div>
                    <span>Revenue</span>
                  </div>
                </div>
              </div>
              <div className="chart-content">
                {salesReport?.dailyBreakdown?.length > 0 ? (
                  <div className="daily-chart">
                    {salesReport.dailyBreakdown.map((day, index) => {
                      const maxRevenue = Math.max(...salesReport.dailyBreakdown.map((d) => d.revenue))
                      const barHeight = maxRevenue > 0 ? (day.revenue / maxRevenue) * 100 : 0

                      return (
                        <div key={day.date} className="chart-bar-container">
                          <div className="chart-bar-wrapper">
                            <div
                              className="chart-bar"
                              style={{ height: `${Math.max(barHeight, 5)}%` }}
                              title={`${day.date}: $${day.revenue.toFixed(2)}`}
                            >
                              <div className="chart-bar-fill"></div>
                            </div>
                          </div>
                          <div className="chart-label">
                            <div className="chart-date">{new Date(day.date).getDate()}</div>
                            <div className="chart-day">{new Date(day.date).toLocaleDateString('en', { weekday: 'short' })}</div>
                            <div className="chart-value">${day.revenue.toFixed(0)}</div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="no-data">
                    <div className="no-data-icon">
                      <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M1 2.828c.885-.37 2.154-.769 3.388-.893 1.33-.134 2.458.063 3.112.752v9.746c-.935-.53-2.12-.603-3.213-.493-1.18.12-2.37.461-3.287.811V2.828zm7.5-.141c.654-.689 1.782-.886 3.112-.752 1.234.124 2.503.523 3.388.893v9.923c-.918-.35-2.107-.692-3.287-.81-1.094-.111-2.278-.039-3.213.492V2.687zM8 1.783C7.015.936 5.587.81 4.287.94c-1.514.153-3.042.672-3.994 1.105A.5.5 0 0 0 0 2.5v11a.5.5 0 0 0 .707.455c.882-.4 2.303-.881 3.68-1.02 1.409-.142 2.59.087 3.223.877a.5.5 0 0 0 .78 0c.633-.79 1.814-1.019 3.222-.877 1.378.139 2.8.62 3.681 1.02A.5.5 0 0 0 16 13.5v-11a.5.5 0 0 0-.293-.455c-.952-.433-2.48-.952-3.994-1.105C10.413.809 8.985.936 8 1.783z"/>
                      </svg>
                    </div>
                    <h4>No Data Available</h4>
                    <p>No sales data available for the selected period</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Top Selling Medicines */}
          <div className="col-lg-4 mb-4">
            <div className="chart-card">
              <div className="chart-header">
                <div className="chart-title">
                  <StarIcon />
                  <div>
                    <h3>Top Selling Medicines</h3>
                    <p>Best performing products</p>
                  </div>
                </div>
              </div>
              <div className="chart-content">
                {salesReport?.topSellingMedicines?.length > 0 ? (
                  <div className="top-medicines-list">
                    {salesReport.topSellingMedicines.slice(0, 5).map((medicine, index) => (
                      <div key={medicine._id} className="top-medicine-item">
                        <div className={`medicine-rank rank-${index + 1}`}>#{index + 1}</div>
                        <div className="medicine-info">
                          <div className="medicine-name">{medicine.medicineName}</div>
                          <div className="medicine-stats">
                            <span className="quantity-sold">{medicine.quantitySold} units</span>
                            <span className="revenue">${medicine.revenue.toFixed(2)}</span>
                          </div>
                        </div>
                        <div className="medicine-badge">
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M3.612 15.443c-.386.198-.824-.149-.746-.592l.83-4.73L.173 6.765c-.329-.314-.158-.888.283-.95l4.898-.696L7.538.792c.197-.39.73-.39.927 0l2.184 4.327 4.898.696c.441.062.612.636.283.95l-3.523 3.356.83 4.73c.078.443-.36.79-.746.592L8 13.187l-4.389 2.256z"/>
                          </svg>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="no-data">
                    <div className="no-data-icon">
                      <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M2.5 1a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1H3v9a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V4h.5a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1H2.5zm3 4a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 .5-.5zM8 5a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7A.5.5 0 0 1 8 5zm3 .5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 1 0z"/>
                      </svg>
                    </div>
                    <h4>No Sales Data</h4>
                    <p>No sales data available for the selected period</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Inventory Alerts */}
        <div className="row">
          <div className="col-12">
            <div className="alerts-card">
              <div className="alerts-header">
                <AlertIcon />
                <div>
                  <h3>Inventory Alerts</h3>
                  <p>Monitor your stock levels and expirations</p>
                </div>
              </div>
              <div className="alerts-content">
                <div className="row">
                  <div className="col-md-6">
                    <div className="alert-item warning">
                      <div className="alert-icon">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 16 16">
                          <path d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767L8.982 1.566zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995A.905.905 0 0 1 8 5zm.002 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"/>
                        </svg>
                      </div>
                      <div className="alert-content">
                        <div className="alert-title">
                          <span className="alert-badge warning">{reportData?.inventory?.lowStockItems || 0}</span>
                          Low Stock Items
                        </div>
                        {reportData?.inventory?.lowStockItems > 0 ? (
                          <p className="alert-description">
                            {reportData.inventory.lowStockItems} medicines are running low on stock and need to be
                            restocked soon.
                          </p>
                        ) : (
                          <p className="alert-description success">All medicines are adequately stocked.</p>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="alert-item danger">
                      <div className="alert-icon">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 16 16">
                          <path d="M6.5 0a.5.5 0 0 0 0 1H7v1.07A7.001 7.001 0 0 0 8 16a7 7 0 0 0 5.29-11.584.531.531 0 0 0 .013-.012l.354-.354.353.354a.5.5 0 1 0 .707-.707l-1.414-1.415a.5.5 0 1 0-.707.707l.354.354-.354.354a.717.717 0 0 0-.012.012A6.973 6.973 0 0 0 9 2.071V1h.5a.5.5 0 0 0 0-1h-3zm2 5.6V9a.5.5 0 0 1-.5.5H4.5a.5.5 0 0 1 0-1h3V5.6a.5.5 0 0 1 1 0z"/>
                        </svg>
                      </div>
                      <div className="alert-content">
                        <div className="alert-title">
                          <span className="alert-badge danger">{reportData?.inventory?.expiringThisMonth || 0}</span>
                          Expiring Soon
                        </div>
                        {reportData?.inventory?.expiringThisMonth > 0 ? (
                          <p className="alert-description">
                            {reportData.inventory.expiringThisMonth} medicines are expiring within 30 days and should be
                            prioritized for sale.
                          </p>
                        ) : (
                          <p className="alert-description success">No medicines expiring in the next 30 days.</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Reports