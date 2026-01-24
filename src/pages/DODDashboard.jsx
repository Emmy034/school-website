import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, query, where, getDocs, updateDoc, doc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import '../styles/dod-dashboard.css';

function DODDashboard() {
  const { currentUser } = useAuth();
  const [actions, setActions] = useState([]);
  const [form, setForm] = useState({
    studentName: '',
    studentId: '',
    actionType: 'warning',
    reason: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [students, setStudents] = useState([]);

  // Fetch existing discipline actions and students
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch discipline actions
        const q = query(collection(db, 'disciplineActions'), where('issuedBy', '==', currentUser?.uid));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
        setActions(data);

        // Fetch students for dropdown
        const studentsQuery = query(collection(db, 'users'), where('role', '==', 'student'));
        const studentsSnapshot = await getDocs(studentsQuery);
        const studentsData = studentsSnapshot.docs.map(d => d.data());
        setStudents(studentsData);
      } catch (err) {
        setError('Failed to fetch data');
        console.error(err);
      }
    };

    if (currentUser) fetchData();
  }, [currentUser]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!form.studentName || !form.studentId || !form.actionType || !form.reason) {
        setError('Please fill all required fields');
        setLoading(false);
        return;
      }

      const actionData = {
        studentName: form.studentName,
        studentId: form.studentId,
        actionType: form.actionType,
        reason: form.reason,
        description: form.description,
        issuedBy: currentUser.uid,
        issuedByName: currentUser.displayName,
        issuedDate: new Date(),
        status: 'published'
      };

      await addDoc(collection(db, 'disciplineActions'), actionData);
      
      // Reset form
      setForm({
        studentName: '',
        studentId: '',
        actionType: 'warning',
        reason: '',
        description: ''
      });

      // Refresh actions
      const q = query(collection(db, 'disciplineActions'), where('issuedBy', '==', currentUser.uid));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setActions(data);
    } catch (err) {
      setError('Failed to publish discipline action');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dod-dashboard">
      <h1>DoD Dashboard - Manage Discipline Actions</h1>
      
      <div className="action-section">
        <h2>Publish Discipline Action</h2>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleSubmit} className="discipline-form">
          <div className="form-group">
            <label htmlFor="studentName">Student Name:</label>
            <input
              type="text"
              id="studentName"
              name="studentName"
              list="studentsList"
              value={form.studentName}
              onChange={handleChange}
              required
            />
            <datalist id="studentsList">
              {students.map(student => (
                <option key={student.uid} value={student.displayName} />
              ))}
            </datalist>
          </div>

          <div className="form-group">
            <label htmlFor="studentId">Student ID:</label>
            <input
              type="text"
              id="studentId"
              name="studentId"
              value={form.studentId}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="actionType">Action Type:</label>
            <select
              id="actionType"
              name="actionType"
              value={form.actionType}
              onChange={handleChange}
              required
            >
              <option value="warning">Warning</option>
              <option value="suspension">Suspension</option>
              <option value="detention">Detention</option>
              <option value="expulsion">Expulsion</option>
              <option value="counseling">Counseling Required</option>
              <option value="community-service">Community Service</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="reason">Reason for Action:</label>
            <input
              type="text"
              id="reason"
              name="reason"
              value={form.reason}
              onChange={handleChange}
              placeholder="e.g., Bullying, Academic Misconduct, Violence"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description/Details:</label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              rows="4"
              placeholder="Provide detailed information about the incident"
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? 'Publishing...' : 'Publish Action'}
          </button>
        </form>
      </div>

      <div className="actions-history">
        <h2>Discipline Actions History</h2>
        {actions.length === 0 ? (
          <p>No discipline actions issued yet.</p>
        ) : (
          <table className="actions-table">
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Student ID</th>
                <th>Action Type</th>
                <th>Reason</th>
                <th>Date Issued</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {actions.map(action => (
                <tr key={action.id}>
                  <td>{action.studentName}</td>
                  <td>{action.studentId}</td>
                  <td><span className={`action-type ${action.actionType}`}>{action.actionType}</span></td>
                  <td>{action.reason}</td>
                  <td>{new Date(action.issuedDate?.toDate?.() || action.issuedDate).toLocaleDateString()}</td>
                  <td><span className="status-badge">{action.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default DODDashboard;
