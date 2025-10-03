// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/layout/navbar';
import DashboardPage from './pages/Dashboard';
import InventoryPage from './pages/Inventory';
import AddMedicinePage from './pages/AddMedicine';
import SalesPage from './pages/Sales';
import ReportsPage from './pages/Reports';

// import the provider
import { InventoryProvider } from './context/InventoryContext';

function App() {
  return (
    <Router>
      <div className="App">
        <Navbar />
        <div className="container mt-4">
          {/* Wrap all routes inside InventoryProvider */}
          <InventoryProvider>
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/inventory" element={<InventoryPage />} />
              <Route path="/add-medicine" element={<AddMedicinePage />} />
              <Route path="/edit-medicine/:id" element={<AddMedicinePage />} />
              <Route path="/sales" element={<SalesPage />} />
              <Route path="/reports" element={<ReportsPage />} />
            </Routes>
          </InventoryProvider>
        </div>
      </div>
    </Router>
  );
}

export default App;
