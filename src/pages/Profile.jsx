import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import '../styles/signup.css';

export default function Profile() {
  const { currentUser } = useAuth();
  const [studentId, setStudentId] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      if (!currentUser) {
        setLoading(false);
        return;
      }
      try {
        const ref = doc(db, 'users', currentUser.uid);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          setStudentId(snap.data().studentId || '');
        }
      } catch (err) {
        console.error(err);
        setError('Failed to load profile');
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [currentUser]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!currentUser) return setError('Not authenticated');

    try {
      const ref = doc(db, 'users', currentUser.uid);
      await updateDoc(ref, { studentId: studentId || null });
      setMessage('Profile updated');
    } catch (err) {
      console.error(err);
      setError('Failed to update profile');
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="signup">
      <h1>Your Profile</h1>
      {error && <div className="error-message">{error}</div>}
      {message && <div className="success-message">{message}</div>}
      <form onSubmit={handleSave} className="signup-form">
        <div className="form-group">
          <label htmlFor="studentId">Student ID (ADM Number)</label>
          <input
            id="studentId"
            name="studentId"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            placeholder="e.g., STU001 or ADM12345"
          />
        </div>
        <button className="signup-btn" type="submit">Save</button>
      </form>
    </div>
  );
}
