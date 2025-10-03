"use client"

import { createContext, useContext, useReducer, useEffect } from "react"
import { inventoryAPI } from "../services/api"

// Initial state
const initialState = {
  medicines: [],
  loading: false,
  error: null,
  searchTerm: "",
  filterBy: "all",
  sortBy: "name",
  viewMode: "grid",
}

// Action types
const INVENTORY_ACTIONS = {
  SET_LOADING: "SET_LOADING",
  SET_ERROR: "SET_ERROR",
  SET_MEDICINES: "SET_MEDICINES",
  ADD_MEDICINE: "ADD_MEDICINE",
  UPDATE_MEDICINE: "UPDATE_MEDICINE",
  DELETE_MEDICINE: "DELETE_MEDICINE",
  SET_SEARCH_TERM: "SET_SEARCH_TERM",
  SET_FILTER: "SET_FILTER",
  SET_SORT: "SET_SORT",
  SET_VIEW_MODE: "SET_VIEW_MODE",
  CLEAR_ERROR: "CLEAR_ERROR",
}

// Reducer function
const inventoryReducer = (state, action) => {
  switch (action.type) {
    case INVENTORY_ACTIONS.SET_LOADING:
      return { ...state, loading: action.payload }

    case INVENTORY_ACTIONS.SET_ERROR:
      return { ...state, error: action.payload, loading: false }

    case INVENTORY_ACTIONS.SET_MEDICINES:
      return { ...state, medicines: action.payload, loading: false, error: null }

    case INVENTORY_ACTIONS.ADD_MEDICINE:
      return {
        ...state,
        medicines: [...state.medicines, action.payload],
        loading: false,
        error: null,
      }

    case INVENTORY_ACTIONS.UPDATE_MEDICINE:
      return {
        ...state,
        medicines: state.medicines.map((medicine) => (medicine.id === action.payload.id ? action.payload : medicine)),
        loading: false,
        error: null,
      }

    case INVENTORY_ACTIONS.DELETE_MEDICINE:
      return {
        ...state,
        medicines: state.medicines.filter((medicine) => medicine.id !== action.payload),
        loading: false,
        error: null,
      }

    case INVENTORY_ACTIONS.SET_SEARCH_TERM:
      return { ...state, searchTerm: action.payload }

    case INVENTORY_ACTIONS.SET_FILTER:
      return { ...state, filterBy: action.payload }

    case INVENTORY_ACTIONS.SET_SORT:
      return { ...state, sortBy: action.payload }

    case INVENTORY_ACTIONS.SET_VIEW_MODE:
      return { ...state, viewMode: action.payload }

    case INVENTORY_ACTIONS.CLEAR_ERROR:
      return { ...state, error: null }

    default:
      return state
  }
}

// Create context
const InventoryContext = createContext()

// Custom hook to use inventory context
export const useInventory = () => {
  const context = useContext(InventoryContext)
  if (!context) {
    throw new Error("useInventory must be used within an InventoryProvider")
  }
  return context
}

// Provider component
export const InventoryProvider = ({ children }) => {
  const [state, dispatch] = useReducer(inventoryReducer, initialState)

  // Action creators
  const actions = {
    // Async actions for API calls
    fetchMedicines: async () => {
      dispatch({ type: INVENTORY_ACTIONS.SET_LOADING, payload: true })
      try {
        const medicines = await inventoryAPI.getAllMedicines()
        dispatch({ type: INVENTORY_ACTIONS.SET_MEDICINES, payload: medicines })
      } catch (error) {
        dispatch({ type: INVENTORY_ACTIONS.SET_ERROR, payload: error.message })
      }
    },

    addMedicine: async (medicineData) => {
      dispatch({ type: INVENTORY_ACTIONS.SET_LOADING, payload: true })
      try {
        const newMedicine = await inventoryAPI.addMedicine(medicineData)
        dispatch({ type: INVENTORY_ACTIONS.ADD_MEDICINE, payload: newMedicine })
        return { success: true, data: newMedicine }
      } catch (error) {
        dispatch({ type: INVENTORY_ACTIONS.SET_ERROR, payload: error.message })
        return { success: false, error: error.message }
      }
    },

    updateMedicine: async (id, medicineData) => {
      dispatch({ type: INVENTORY_ACTIONS.SET_LOADING, payload: true })
      try {
        const updatedMedicine = await inventoryAPI.updateMedicine(id, medicineData)
        dispatch({ type: INVENTORY_ACTIONS.UPDATE_MEDICINE, payload: updatedMedicine })
        return { success: true, data: updatedMedicine }
      } catch (error) {
        dispatch({ type: INVENTORY_ACTIONS.SET_ERROR, payload: error.message })
        return { success: false, error: error.message }
      }
    },

    deleteMedicine: async (id) => {
      dispatch({ type: INVENTORY_ACTIONS.SET_LOADING, payload: true })
      try {
        await inventoryAPI.deleteMedicine(id)
        dispatch({ type: INVENTORY_ACTIONS.DELETE_MEDICINE, payload: id })
        return { success: true }
      } catch (error) {
        dispatch({ type: INVENTORY_ACTIONS.SET_ERROR, payload: error.message })
        return { success: false, error: error.message }
      }
    },

    // Sync actions for UI state
    setSearchTerm: (term) => {
      dispatch({ type: INVENTORY_ACTIONS.SET_SEARCH_TERM, payload: term })
    },

    setFilter: (filter) => {
      dispatch({ type: INVENTORY_ACTIONS.SET_FILTER, payload: filter })
    },

    setSort: (sort) => {
      dispatch({ type: INVENTORY_ACTIONS.SET_SORT, payload: sort })
    },

    setViewMode: (mode) => {
      dispatch({ type: INVENTORY_ACTIONS.SET_VIEW_MODE, payload: mode })
    },

    clearError: () => {
      dispatch({ type: INVENTORY_ACTIONS.CLEAR_ERROR })
    },
  }

  // Computed values
  const computedValues = {
    // Filtered and sorted medicines (now done on frontend for better UX)
    filteredMedicines: (() => {
      const filtered = state.medicines.filter((medicine) => {
        const matchesSearch =
          medicine.name.toLowerCase().includes(state.searchTerm.toLowerCase()) ||
          medicine.brand.toLowerCase().includes(state.searchTerm.toLowerCase()) ||
          (medicine.category && medicine.category.toLowerCase().includes(state.searchTerm.toLowerCase()))

        const matchesFilter =
          state.filterBy === "all" ||
          (state.filterBy === "low-stock" && medicine.quantity <= medicine.lowStockThreshold) ||
          (state.filterBy === "expiring" &&
            new Date(medicine.expiryDate) <= new Date(Date.now() + 30 * 24 * 60 * 60 * 1000))

        return matchesSearch && matchesFilter
      })

      // Sort the filtered results
      return filtered.sort((a, b) => {
        switch (state.sortBy) {
          case "name":
            return a.name.localeCompare(b.name)
          case "quantity":
            return b.quantity - a.quantity
          case "price":
            return b.price - a.price
          case "expiry":
            return new Date(a.expiryDate) - new Date(b.expiryDate)
          default:
            return 0
        }
      })
    })(),

    // Statistics
    stats: {
      totalMedicines: state.medicines.length,
      lowStockItems: state.medicines.filter((m) => m.quantity <= m.lowStockThreshold).length,
      expiringThisMonth: state.medicines.filter(
        (m) => new Date(m.expiryDate) <= new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      ).length,
      totalValue: state.medicines.reduce((sum, m) => sum + m.price * m.quantity, 0),
    },
  }

  // Load medicines on mount
  useEffect(() => {
    actions.fetchMedicines()
  }, [])

  const value = {
    ...state,
    ...actions,
    ...computedValues,
  }

  return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>
}

export default InventoryContext
