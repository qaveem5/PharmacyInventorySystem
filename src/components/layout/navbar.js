import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  // Pharmacy icon SVG
  const PharmacyIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="currentColor" viewBox="0 0 16 16">
      <path d="M4.5 5a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1z"/>
      <path d="M2 1a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H2zm11-1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2h11z"/>
      <path d="M5 3.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5zm0 3a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5zm.5 2.5a.5.5 0 0 0 0 1h5a.5.5 0 0 0 0-1h-5zm-2-5a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 0 1h-1a.5.5 0 0 1-.5-.5zm0 3a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 0 1h-1a.5.5 0 0 1-.5-.5zm0 3a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 0 1h-1a.5.5 0 0 1-.5-.5z"/>
    </svg>
  );

  // Close menu when clicking outside
  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <>
      <nav className="navbar">
        <div className="container-fluid">
          <Link className="navbar-brand" to="/">
            <PharmacyIcon />
            <span>PharmaInventory</span>
          </Link>
          
          {/* Desktop Navigation */}
          <div className="desktop-nav">
            <ul className="nav-links">
              <li className="nav-item">
                <Link 
                  className={`nav-link ${location.pathname === '/inventory' ? 'active' : ''}`} 
                  to="/inventory"
                >
                  Inventory
                </Link>
              </li>
              <li className="nav-item">
                <Link 
                  className={`nav-link ${location.pathname === '/sales' ? 'active' : ''}`} 
                  to="/sales"
                >
                  Sales
                </Link>
              </li>
              <li className="nav-item">
                <Link 
                  className={`nav-link ${location.pathname === '/reports' ? 'active' : ''}`} 
                  to="/reports"
                >
                  Reports
                </Link>
              </li>
            </ul>
          </div>
          
          {/* Mobile Menu Button */}
          <button 
            className={`menu-toggle ${isMenuOpen ? 'open' : ''}`}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle navigation"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </nav>
      
      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="mobile-nav">
          <div className="mobile-nav-backdrop" onClick={closeMenu}></div>
          <div className="mobile-nav-content">
            <Link 
              className={`nav-link ${location.pathname === '/inventory' ? 'active' : ''}`} 
              to="/inventory"
              onClick={closeMenu}
            >
              Inventory
            </Link>
            <Link 
              className={`nav-link ${location.pathname === '/sales' ? 'active' : ''}`} 
              to="/sales"
              onClick={closeMenu}
            >
              Sales
            </Link>
            <Link 
              className={`nav-link ${location.pathname === '/reports' ? 'active' : ''}`} 
              to="/reports"
              onClick={closeMenu}
            >
              Reports
            </Link>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;