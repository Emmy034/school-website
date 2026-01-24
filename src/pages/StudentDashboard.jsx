import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, where, getDocs, onSnapshot } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { doc, getDoc } from 'firebase/firestore';
import '../styles/student-dashboard.css';

function StudentDashboard() {
  const { currentUser } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [studentId, setStudentId] = useState(null);

  useEffect(() => {
    let unsubscribe = null;
    const fetchReports = async () => {
      try {
        if (!currentUser) return;

        // First, fetch the student's ID from their user profile
        const userDocRef = doc(db, 'users', currentUser.uid);
        const userDocSnap = await getDoc(userDocRef);

        if (!userDocSnap.exists()) {
          setError('User profile not found');
          setLoading(false);
          return;
        }

        const studentIdFromProfile = userDocSnap.data().studentId;
        setStudentId(studentIdFromProfile);

        // If no student ID, can't fetch reports
        if (!studentIdFromProfile) {
          setError('Student ID not found in your profile. Please contact administration.');
          setLoading(false);
          return;
        }

        // Listen for reports for this student using the student ID (real-time)
        const q = query(collection(db, 'reports'), where('studentId', '==', studentIdFromProfile));
        unsubscribe = onSnapshot(q, (snapshot) => {
          const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
          setReports(data);
        }, (err) => {
          console.error('Snapshot error', err);
          setError('Failed to fetch reports');
        });
      } catch (err) {
        setError('Failed to fetch reports');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [currentUser]);

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="student-dashboard">
      <h1>Student Dashboard - Download Your Reports</h1>
      
      <div className="reports-section">
        <h2>Your Available Reports</h2>
        {error && <div className="error-message">{error}</div>}
        
        {reports.length === 0 ? (
          <p>No reports available for download yet. Check back later.</p>
        ) : (
          <div className="reports-grid">
            {reports.map(report => (
              <div key={report.id} className="report-card">
                <div className="report-info">
                  <h3>{report.fileName}</h3>
                  <p><strong>Uploaded by:</strong> {report.dosName}</p>
                  <p><strong>Date:</strong> {new Date(report.uploadedAt?.toDate?.() || report.uploadedAt).toLocaleDateString()}</p>
                  <p><strong>File Size:</strong> {(report.fileSize / 1024).toFixed(2)} KB</p>
                </div>
                <div className="report-actions">
                  <a href={report.fileContent} download={report.fileName} className="download-btn">
                    Download Report
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default StudentDashboard;
