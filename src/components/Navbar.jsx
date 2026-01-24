import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import '../styles/navbar.css';

function Navbar() {
  const navigate = useNavigate();
  const { currentUser, userRole, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  // Don't show navbar on login/signup pages
  if (!currentUser) {
    return null;
  }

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
        
        {/* Role-specific links */}
        {userRole === 'dos' && (
          <li><Link to="/dos-dashboard">DOS Dashboard</Link></li>
        )}
        {userRole === 'student' && (
          <li><Link to="/dashboard">My Reports</Link></li>
        )}
        {currentUser && (
          <li><Link to="/profile">Profile</Link></li>
        )}
        {userRole === 'master' && (
          <li><Link to="/master-dashboard">Master Dashboard</Link></li>
        )}
        {userRole === 'dod' && (
          <li><Link to="/dod-dashboard">DoD Dashboard</Link></li>
        )}
        {userRole === 'bursar' && (
          <li><Link to="/bursar-dashboard">Bursar Dashboard</Link></li>
        )}

        {currentUser && (
          <li className="user-info">
            {currentUser.displayName} ({userRole})
          </li>
        )}
        <li><button onClick={handleLogout} className="logout-btn">Logout</button></li>
      </ul>
    </nav>
  );
}

export default Navbar;