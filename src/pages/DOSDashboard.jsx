import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import '../styles/dos-dashboard.css';

function DOSDashboard() {
  const { currentUser } = useAuth();
  const [reports, setReports] = useState([]);
  const [form, setForm] = useState({ studentName: '', studentId: '', reportFile: null });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch reports uploaded by this DOS
  useEffect(() => {
    const fetchReports = async () => {
      try {
        if (!currentUser) return;
        const q = query(collection(db, 'reports'), where('uploadedBy', '==', currentUser.uid));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
        setReports(data);
      } catch (err) {
        setError('Failed to fetch reports');
        console.error(err);
      }
    };

    fetchReports();
  }, [currentUser]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'reportFile') {
      setForm({ ...form, reportFile: files[0] });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!form.studentName || !form.studentId || !form.reportFile) {
        setError('Please fill all fields and select a file');
        setLoading(false);
        return;
      }

      // Read file as base64
      const reader = new FileReader();
      reader.onloadend = async () => {
        try {
          const fileData = {
            studentName: form.studentName,
            studentId: form.studentId,
            fileName: form.reportFile.name,
            fileSize: form.reportFile.size,
            fileType: form.reportFile.type,
            fileContent: reader.result,
            uploadedBy: currentUser.uid,
            uploadedAt: new Date(),
            dosName: currentUser.displayName,
          };

          await addDoc(collection(db, 'reports'), fileData);
          setForm({ studentName: '', studentId: '', reportFile: null });
          
          // Refresh reports
          const q = query(collection(db, 'reports'), where('uploadedBy', '==', currentUser.uid));
          const snapshot = await getDocs(q);
          const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
          setReports(data);
        } catch (err) {
          setError('Failed to upload report');
          console.error(err);
        } finally {
          setLoading(false);
        }
      };
      reader.readAsDataURL(form.reportFile);
    } catch (err) {
      setError('Failed to process file');
      console.error(err);
      setLoading(false);
    }
  };

  const handleDelete = async (reportId) => {
    if (confirm('Are you sure you want to delete this report?')) {
      try {
        await deleteDoc(doc(db, 'reports', reportId));
        setReports(reports.filter(r => r.id !== reportId));
      } catch (err) {
        setError('Failed to delete report');
        console.error(err);
      }
    }
  };

  return (
    <div className="dos-dashboard">
      <h1>DOS Dashboard - Upload Student Reports</h1>
      
      <div className="upload-section">
        <h2>Upload New Report</h2>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleUpload} className="upload-form">
          <div className="form-group">
            <label htmlFor="studentName">Student Name:</label>
            <input
              type="text"
              id="studentName"
              name="studentName"
              value={form.studentName}
              onChange={handleChange}
              required
            />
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
            <label htmlFor="reportFile">Report File (PDF, DOC, DOCX):</label>
            <input
              type="file"
              id="reportFile"
              name="reportFile"
              accept=".pdf,.doc,.docx"
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? 'Uploading...' : 'Upload Report'}
          </button>
        </form>
      </div>

      <div className="reports-section">
        <h2>Your Uploaded Reports</h2>
        {reports.length === 0 ? (
          <p>No reports uploaded yet.</p>
        ) : (
          <table className="reports-table">
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Student ID</th>
                <th>File Name</th>
                <th>Upload Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.map(report => (
                <tr key={report.id}>
                  <td>{report.studentName}</td>
                  <td>{report.studentId}</td>
                  <td>{report.fileName}</td>
                  <td>{new Date(report.uploadedAt?.toDate?.() || report.uploadedAt).toLocaleDateString()}</td>
                  <td>
                    <a href={report.fileContent} download={report.fileName}>Download</a>
                    <button onClick={() => handleDelete(report.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default DOSDashboard;
