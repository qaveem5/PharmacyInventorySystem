import React from 'react';
import { Link } from 'react-router-dom';

const MedicineCard = ({ medicine }) => {
  const isLowStock = medicine.quantity <= medicine.lowStockThreshold;
  
  // Alert icon for low stock
  const AlertIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
      <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm.93-9.412-1 4.705c-.07.34.029.533.304.533.194 0 .487-.07.686-.246l-.088.416c-.287.346-.92.598-1.465.598-.703 0-1.002-.422-.808-1.319l.738-3.468c.064-.293.006-.399-.287-.47l-.451-.081.082-.381 2.29-.287zM8 5.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2z"/>
    </svg>
  );

  return (
    <div className="card h-100 border-0 shadow-sm medicine-card">
      <div className="card-header bg-white border-bottom-0 pb-0 pt-3 px-3">
        <div className="d-flex justify-content-between align-items-start">
          <div>
            <h5 className="card-title mb-1">{medicine.name}</h5>
            <p className="text-muted mb-0">{medicine.brand}</p>
          </div>
          {isLowStock && (
            <div className="badge bg-warning text-dark d-flex align-items-center">
              <AlertIcon className="me-1" />
              Low Stock
            </div>
          )}
        </div>
      </div>
      
      <div className="card-body py-2 px-3">
        <div className="row g-3">
          <div className="col-6">
            <div className="text-muted small mb-1">Quantity</div>
            <div className="fw-medium">{medicine.quantity} units</div>
          </div>
          <div className="col-6">
            <div className="text-muted small mb-1">Price</div>
            <div className="fw-medium">${medicine.price.toFixed(2)}</div>
          </div>
          <div className="col-6">
            <div className="text-muted small mb-1">Expiry Date</div>
            <div className="fw-medium">{new Date(medicine.expiryDate).toLocaleDateString()}</div>
          </div>
          <div className="col-6">
            <div className="text-muted small mb-1">Batch No.</div>
            <div className="fw-medium">{medicine.batchNumber}</div>
          </div>
        </div>
      </div>
      
      <div className="card-footer bg-white border-top-0 pt-0 pb-3 px-3">
        <div className="d-flex justify-content-end">
          <Link 
            to={`/edit-medicine/${medicine.id}`} 
            className="btn btn-sm btn-outline-primary d-flex align-items-center"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16" className="me-1">
              <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168l10-10zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207 11.207 2.5zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293l6.5-6.5zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325z"/>
            </svg>
            Edit
          </Link>
        </div>
      </div>
    </div>
  );
};

export default MedicineCard;