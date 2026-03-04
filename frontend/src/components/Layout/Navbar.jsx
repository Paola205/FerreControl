import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: '📊' },
    { path: '/inventario', label: 'Inventario', icon: '📦' },
    { path: '/movimientos', label: 'Movimientos', icon: '🔄' },
    { path: '/proveedores', label: 'Proveedores', icon: '🤝' },
    { path: '/categorias', label: 'Categorías', icon: '🏷️' },
    { path: '/reportes', label: 'Reportes', icon: '📈' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-content">
          <Link to="/" className="navbar-logo">
            <span>🔧</span>
            <span>FerreControl</span>
          </Link>

          <div className="navbar-menu">
            {menuItems.map(item => (
              <Link
                key={item.path}
                to={item.path}
                className={`navbar-link ${isActive(item.path) ? 'active' : ''}`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}
          </div>

          <div className="navbar-actions">
            <div className="navbar-notification">
              🔔
              <span className="notification-badge"></span>
            </div>
            <div className="navbar-user">
              <div className="user-avatar">👤</div>
              <span>Admin</span>
            </div>
            <button 
              className="navbar-mobile-button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="navbar-menu-mobile">
            {menuItems.map(item => (
              <Link
                key={item.path}
                to={item.path}
                className={`navbar-link ${isActive(item.path) ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;