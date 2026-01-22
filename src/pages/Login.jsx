import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/login.css';

function Login({ onLogin }) {
  const [form, setForm] = useState({ email: '', password: '' });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Check against registered users
    if (form.email && form.password) {
      const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
      const user = registeredUsers.find(user => user.email === form.email);
      
      if (user) {
        // Store current user info
        localStorage.setItem('currentUser', JSON.stringify(user));
        onLogin();
        localStorage.setItem('isLoggedIn', 'true');
        navigate('/');
      } else {
        alert('No account found with this email. Please sign up first.');
      }
    } else {
      alert('Please enter valid credentials');
    }
  };

  return (
    <div className="login">
      <h1>Login to EAV GITWE TSS</h1>
      <p>Enter your credentials to access the school portal.</p>
      <form onSubmit={handleSubmit} className="login-form">
        <div className="form-group">
          <label htmlFor="email">Email:</label>
          <input
            type="email"
            id="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="password">Password:</label>
          <input
            type="password"
            id="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            required
          />
        </div>
        <button type="submit" className="login-btn">Login</button>
      </form>
      <p>Don't have an account? <Link to="/signup">Sign up here</Link></p>
    </div>
  );
}

export default Login;