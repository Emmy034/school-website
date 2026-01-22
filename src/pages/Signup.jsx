import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/signup.css';

function Signup() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: '' });
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simple demo signup with data persistence
    if (form.name && form.email && form.password && form.role) {
      // Store user data in localStorage
      const userData = {
        name: form.name,
        email: form.email,
        role: form.role,
        id: Date.now() // Simple ID generation
      };
      
      // Get existing users or create empty array
      const existingUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]');
      
      // Check if email already exists
      const emailExists = existingUsers.some(user => user.email === form.email);
      
      if (emailExists) {
        alert('An account with this email already exists. Please use a different email.');
        return;
      }
      
      // Add new user
      existingUsers.push(userData);
      localStorage.setItem('registeredUsers', JSON.stringify(existingUsers));
      
      alert(`Signup successful! Welcome ${form.name} (${form.role}). Redirecting to login.`);
      navigate('/login');
    } else {
      alert('Please fill all fields');
    }
  };

  return (
    <div className="signup">
      <h1>Signup</h1>
      <p>Join our community by creating an account.</p>
      <form onSubmit={handleSubmit} className="signup-form">
        <div className="form-group">
          <label htmlFor="name">Full Name:</label>
          <input
            type="text"
            id="name"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />
        </div>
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
        <div className="form-group">
          <label htmlFor="role">Role:</label>
          <select
            id="role"
            name="role"
            value={form.role}
            onChange={handleChange}
            required
          >
            <option value="">Select Role</option>
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
            <option value="master">Master</option>
            <option value="other-leader">Other Leader</option>
            <option value="dos">DOS</option>
            <option value="bursar">Bursar</option>
            <option value="dod">DOD</option>
          </select>
        </div>
        <button type="submit" className="signup-btn">Signup</button>
      </form>
      <p>Already have an account? <Link to="/login">Login here</Link></p>
    </div>
  );
}

export default Signup;