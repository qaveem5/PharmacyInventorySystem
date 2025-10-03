import React, { useState } from 'react';

const AddMedicine = () => {
  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    quantity: '',
    price: '',
    expiryDate: '',
    lowStockThreshold: 10
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Medicine added:', formData);
    // Will be replaced with API call
    alert('Medicine added successfully!');
  };

  return (
    <div className="container mt-4">
      <h2 className="mb-4">Add New Medicine</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label">Medicine Name</label>
          <input
            type="text"
            className="form-control"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>
        
        <div className="mb-3">
          <label className="form-label">Brand</label>
          <input
            type="text"
            className="form-control"
            name="brand"
            value={formData.brand}
            onChange={handleChange}
          />
        </div>
        
        <div className="row">
          <div className="col-md-6 mb-3">
            <label className="form-label">Quantity</label>
            <input
              type="number"
              className="form-control"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              min="1"
              required
            />
          </div>
          
          <div className="col-md-6 mb-3">
            <label className="form-label">Price ($)</label>
            <input
              type="number"
              className="form-control"
              name="price"
              value={formData.price}
              onChange={handleChange}
              min="0.01"
              step="0.01"
              required
            />
          </div>
        </div>
        
        <div className="mb-3">
          <label className="form-label">Expiry Date</label>
          <input
            type="date"
            className="form-control"
            name="expiryDate"
            value={formData.expiryDate}
            onChange={handleChange}
            required
          />
        </div>
        
        <div className="mb-3">
          <label className="form-label">Low Stock Threshold</label>
          <input
            type="number"
            className="form-control"
            name="lowStockThreshold"
            value={formData.lowStockThreshold}
            onChange={handleChange}
            min="1"
            required
          />
        </div>
        
        <button type="submit" className="btn btn-primary">Add Medicine</button>
      </form>
    </div>
  );
};

export default AddMedicine;