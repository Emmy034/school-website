import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/navbar.css';

function Navbar({ onLogout }) {
  const navigate = useNavigate();
  
  // Get current user info
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    onLogout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="logo">EAV GITWE TSS</div>
      <ul className="nav-links">
        <li><Link to="/">Home</Link></li>
        <li><Link to="/about">About</Link></li>
        <li><Link to="/academics">Academics</Link></li>
        <li><Link to="/admissions">Admissions</Link></li>
        <li><Link to="/gallery">Gallery</Link></li>
        <li><Link to="/contact">Contact</Link></li>
        {currentUser && (
          <li className="user-info">
            Welcome, {currentUser.name} ({currentUser.role})
          </li>
        )}
        <li><button onClick={handleLogout} className="logout-btn">Logout</button></li>
      </ul>
    </nav>
  );
}

export default Navbar;