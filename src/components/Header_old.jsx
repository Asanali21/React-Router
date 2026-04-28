import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth, roles } from '../context/AuthContext';

function Header() {
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <header className="header">
      <h1 className="logo">QyzmetTap</h1>
      <nav className="nav">
        <NavLink to="/" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          Басты бет
        </NavLink>
        <NavLink to="/about" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          Платформа туралы
        </NavLink>
        <NavLink to="/contact" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          Байланыс
        </NavLink>
        {isAuthenticated && user?.role === roles.ADMIN && (
          <NavLink to="/admin" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Әкімші
          </NavLink>
        )}
        {(isAuthenticated && (user?.role === roles.CLIENT || user?.role === roles.ADMIN)) && (
          <NavLink to="/services" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Қызметтер (Services)
          </NavLink>
        )}
      </nav>
      <div className="user-section">
        {isAuthenticated ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
              {user?.email} ({user?.role})
            </span>
            <button onClick={logout} className="button" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>
              Шығу
            </button>
          </div>
        ) : (
          <NavLink to="/login" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Кіру
          </NavLink>
        )}
        </NavLink>
        <button className="button danger" onClick={onLogout} style={{ padding: '6px 14px', fontSize: '0.85rem' }}>Шығу</button>
      </div>
    </header>
  );
}

export default Header;
