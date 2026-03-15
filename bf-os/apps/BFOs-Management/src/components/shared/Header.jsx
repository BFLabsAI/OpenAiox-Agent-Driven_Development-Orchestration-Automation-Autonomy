import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import './Header.css';

function Header() {
  return (
    <header className="header">
      <div className="header-content">
        <Link to="/" className="header-logo">
          <span className="logo-icon">+</span>
          <span className="logo-text">AIOX BF-HUB</span>
        </Link>
        <nav className="header-nav">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}>
            Apps
          </NavLink>
          <NavLink to="/agents" className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}>
            Agents
          </NavLink>
          <NavLink to="/health" className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}>
            Health
          </NavLink>
          <NavLink to="/orchestration" className={({ isActive }) => `nav-link ${isActive ? 'nav-link--active' : ''}`}>
            Orchestration
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Header;
