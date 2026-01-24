import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import '../styles/master-dashboard.css';

function MasterDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalReports: 0,
    totalDisciplineActions: 0,
    usersByRole: {}
  });
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [disciplineActions, setDisciplineActions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const usersSnapshot = await getDocs(collection(db, 'users'));
        const usersData = usersSnapshot.docs.map(d => ({ id: d.id, ...d.data() }));

        const reportsSnapshot = await getDocs(collection(db, 'reports'));
        const reportsData = reportsSnapshot.docs.map(d => ({ id: d.id, ...d.data() }));

        const disciplineSnapshot = await getDocs(collection(db, 'disciplineActions'));
        const disciplineData = disciplineSnapshot.docs.map(d => ({ id: d.id, ...d.data() }));

        const roleCount = {};
        usersData.forEach(user => {
          roleCount[user.role] = (roleCount[user.role] || 0) + 1;
        });

        setStats({
          totalUsers: usersData.length,
          totalReports: reportsData.length,
          totalDisciplineActions: disciplineData.length,
          usersByRole: roleCount
        });

        setUsers(usersData);
        setReports(reportsData);
        setDisciplineActions(disciplineData);
      } catch (err) {
        setError('Failed to fetch records');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, []);

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;
    try {
      setError('');
      await deleteDoc(doc(db, 'users', userId));
      setUsers(prev => prev.filter(u => u.id !== userId));
      alert('User deleted successfully');
    } catch (err) {
      setError('Failed to delete user: ' + err.message);
      console.error(err);
    }
  };

  const handleEditStudentId = async (userId, currentStudentId) => {
    const newId = window.prompt('Enter student ID for this user (leave empty to remove):', currentStudentId || '');
    if (newId === null) return; // cancelled
    try {
      setError('');
      const userRef = doc(db, 'users', userId);
      // store null if empty string to remove the field
      await updateDoc(userRef, { studentId: newId.trim() || null });
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, studentId: newId.trim() || null } : u));
      alert('Student ID updated');
    } catch (err) {
      setError('Failed to update student ID');
      console.error(err);
    }
  };

  const handleDeleteReport = async (reportId) => {
    if (!window.confirm('Delete this report?')) return;
    try {
      await deleteDoc(doc(db, 'reports', reportId));
      setReports(prev => prev.filter(r => r.id !== reportId));
    } catch (err) {
      setError('Failed to delete report');
      console.error(err);
    }
  };

  const handleDeleteAction = async (actionId) => {
    if (!window.confirm('Delete this discipline action?')) return;
    try {
      await deleteDoc(doc(db, 'disciplineActions', actionId));
      setDisciplineActions(prev => prev.filter(a => a.id !== actionId));
    } catch (err) {
      setError('Failed to delete action');
      console.error(err);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="master-dashboard">
      <h1>Master Dashboard - System Management</h1>

      {error && <div className="error-message">{error}</div>}

      <div className="tabs-navigation">
        <button
          className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => setActiveTab('users')}
        >
          Manage Users
        </button>
        <button
          className={`tab-btn ${activeTab === 'reports' ? 'active' : ''}`}
          onClick={() => setActiveTab('reports')}
        >
          Reports
        </button>
        <button
          className={`tab-btn ${activeTab === 'discipline' ? 'active' : ''}`}
          onClick={() => setActiveTab('discipline')}
        >
          Discipline
        </button>
      </div>

      {activeTab === 'overview' && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <h3>Total Users</h3>
              <p className="stat-number">{stats.totalUsers}</p>
            </div>
            <div className="stat-card">
              <h3>Total Reports</h3>
              <p className="stat-number">{stats.totalReports}</p>
            </div>
            <div className="stat-card">
              <h3>Discipline Actions</h3>
              <p className="stat-number">{stats.totalDisciplineActions}</p>
            </div>
          </div>

          <div className="roles-section">
            <h2>Users by Role</h2>
            <table className="roles-table">
              <thead>
                <tr>
                  <th>Role</th>
                  <th>Count</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(stats.usersByRole).map(([role, count]) => (
                  <tr key={role}>
                    <td className="role-name">{role.toUpperCase()}</td>
                    <td>{count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {activeTab === 'users' && (
        <div className="users-section">
          <h2>Manage Users</h2>
          {users.length === 0 ? (
            <p>No users found.</p>
          ) : (
            <div className="users-table-wrapper">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Student ID</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user.id}>
                      <td>{user.displayName}</td>
                      <td>{user.email}</td>
                      <td><span className={`role-badge ${user.role}`}>{user.role}</span></td>
                      <td>{user.studentId || '-'}</td>
                      <td>{new Date(user.createdAt?.toDate?.() || user.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button
                          onClick={() => handleEditStudentId(user.id, user.studentId)}
                          className="edit-user-btn"
                          title="Edit student ID"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user.id)}
                          className="delete-user-btn"
                          title="Delete user"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'reports' && (
        <div className="records-section">
          <h2>All Reports</h2>
          {reports.length === 0 ? (
            <p>No reports found.</p>
          ) : (
            <div className="records-table-wrapper">
              <table className="records-table">
                <thead>
                  <tr>
                    <th>Student Name</th>
                    <th>Student ID</th>
                    <th>File Name</th>
                    <th>Uploaded By</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map(report => (
                    <tr key={report.id}>
                      <td>{report.studentName}</td>
                      <td>{report.studentId}</td>
                      <td>{report.fileName}</td>
                      <td>{report.dosName}</td>
                      <td>{new Date(report.uploadedAt?.toDate?.() || report.uploadedAt).toLocaleDateString()}</td>
                      <td>
                        <button
                          onClick={() => handleDeleteReport(report.id)}
                          className="delete-btn"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'discipline' && (
        <div className="discipline-section">
          <h2>Discipline Actions</h2>
          {disciplineActions.length === 0 ? (
            <p>No discipline actions recorded.</p>
          ) : (
            <div className="records-table-wrapper">
              <table className="records-table">
                <thead>
                  <tr>
                    <th>Student Name</th>
                    <th>Action Type</th>
                    <th>Reason</th>
                    <th>Issued By</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {disciplineActions.map(action => (
                    <tr key={action.id}>
                      <td>{action.studentName}</td>
                      <td><span className={`action-badge ${action.actionType}`}>{action.actionType}</span></td>
                      <td>{action.reason}</td>
                      <td>{action.issuedByName}</td>
                      <td>{new Date(action.issuedDate?.toDate?.() || action.issuedDate).toLocaleDateString()}</td>
                      <td>
                        <button
                          onClick={() => handleDeleteAction(action.id)}
                          className="delete-btn"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default MasterDashboard;
