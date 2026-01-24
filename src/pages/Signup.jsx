import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, query, where, getDocs, onSnapshot } from 'firebase/firestore';
import '../styles/signup.css';

function Signup() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: '', studentId: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [masterExists, setMasterExists] = useState(false);
  const navigate = useNavigate();
  const { signup } = useAuth();

  // Check if master already exists on component mount
  useEffect(() => {
    // listen in real-time so the option appears/disappears immediately when master doc is added/removed
    const q = query(collection(db, 'users'), where('role', '==', 'master'));
    const unsub = onSnapshot(q, (snap) => {
      setMasterExists(snap.docs.length > 0);
    }, (err) => {
      console.error('Error checking master:', err);
    });

    return () => unsub();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Re-check master existence at submit time to avoid stale state/race
      if (form.role === 'master') {
        const q2 = query(collection(db, 'users'), where('role', '==', 'master'));
        const snap2 = await getDocs(q2);
        if (snap2.docs.length > 0) {
          setError('Master account already exists. Only one master allowed in the system.');
          setLoading(false);
          return;
        }
      }
      if (!form.name || !form.email || !form.password || !form.role) {
        setError('Please fill all fields');
        setLoading(false);
        return;
      }

      // Check if trying to signup as master when one already exists
      if (form.role === 'master' && masterExists) {
        setError('Master account already exists. Only one master allowed in the system.');
        setLoading(false);
        return;
      }

      // Student ID is required only for students
      if (form.role === 'student' && !form.studentId) {
        setError('Student ID is required for students');
        setLoading(false);
        return;
      }

      await signup(form.email, form.password, form.name, form.role, form.studentId);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup">
      <h1>Signup</h1>
      <p>Join our community by creating an account.</p>
      <form onSubmit={handleSubmit} className="signup-form">
        {error && <div className="error-message">{error}</div>}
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
            {!masterExists && <option value="master">Master</option>}
            <option value="dos">DOS (Dean of Students)</option>
            <option value="dod">DOD (Director of Discipline)</option>
            <option value="bursar">Bursar</option>
          </select>
        </div>

        {form.role === 'student' && (
          <div className="form-group">
            <label htmlFor="studentId">Student ID (ADM Number):</label>
            <input
              type="text"
              id="studentId"
              name="studentId"
              value={form.studentId}
              onChange={handleChange}
              placeholder="e.g., STU001 or ADM12345"
              required={form.role === 'student'}
            />
          </div>
        )}

        <button type="submit" className="signup-btn" disabled={loading}>
          {loading ? 'Signing up...' : 'Signup'}
        </button>
      </form>
      <p>Already have an account? <Link to="/login">Login here</Link></p>
    </div>
  );
}

export default Signup;
