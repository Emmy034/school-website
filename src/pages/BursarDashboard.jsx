import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, query, where, getDocs, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import '../styles/bursar-dashboard.css';

function BursarDashboard() {
  const { currentUser } = useAuth();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    itemType: 'fee',
    itemName: '',
    amount: '',
    description: '',
    dueDate: '',
    category: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('fees');

  // Fetch fees and materials
  useEffect(() => {
    const fetchItems = async () => {
      try {
        if (!currentUser) return;
        
        const q = query(
          collection(db, 'schoolItems'),
          where('publishedBy', '==', currentUser.uid)
        );
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
        setItems(data);
      } catch (err) {
        setError('Failed to fetch items');
        console.error(err);
      }
    };

    fetchItems();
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
      if (!form.itemName || !form.amount || !form.description) {
        setError('Please fill all required fields');
        setLoading(false);
        return;
      }

      const itemData = {
        itemType: form.itemType,
        itemName: form.itemName,
        amount: parseFloat(form.amount),
        description: form.description,
        dueDate: form.dueDate || null,
        category: form.category || 'General',
        publishedBy: currentUser.uid,
        publishedByName: currentUser.displayName,
        publishedDate: new Date(),
        status: 'active'
      };

      await addDoc(collection(db, 'schoolItems'), itemData);
      
      // Reset form
      setForm({
        itemType: 'fee',
        itemName: '',
        amount: '',
        description: '',
        dueDate: '',
        category: ''
      });

      // Refresh items
      const q = query(
        collection(db, 'schoolItems'),
        where('publishedBy', '==', currentUser.uid)
      );
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setItems(data);
    } catch (err) {
      setError('Failed to publish item');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (itemId) => {
    if (confirm('Are you sure you want to delete this item?')) {
      try {
        await deleteDoc(doc(db, 'schoolItems', itemId));
        setItems(items.filter(i => i.id !== itemId));
      } catch (err) {
        setError('Failed to delete item');
        console.error(err);
      }
    }
  };

  const handleToggleStatus = async (itemId, currentStatus) => {
    try {
      const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
      await updateDoc(doc(db, 'schoolItems', itemId), { status: newStatus });
      setItems(items.map(i => i.id === itemId ? { ...i, status: newStatus } : i));
    } catch (err) {
      setError('Failed to update status');
      console.error(err);
    }
  };

  const filteredItems = items.filter(item => 
    activeTab === 'fees' ? item.itemType === 'fee' : item.itemType === 'material'
  );

  return (
    <div className="bursar-dashboard">
      <h1>Bursar Dashboard - School Fees & Materials</h1>
      
      <div className="publish-section">
        <h2>Publish New Item</h2>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleSubmit} className="publish-form">
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="itemType">Item Type:</label>
              <select
                id="itemType"
                name="itemType"
                value={form.itemType}
                onChange={handleChange}
                required
              >
                <option value="fee">School Fee</option>
                <option value="material">Learning Material</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="itemName">Item Name:</label>
              <input
                type="text"
                id="itemName"
                name="itemName"
                value={form.itemName}
                onChange={handleChange}
                placeholder="e.g., Tuition Fee, Mathematics Textbook"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="amount">Amount (Ksh):</label>
              <input
                type="number"
                id="amount"
                name="amount"
                value={form.amount}
                onChange={handleChange}
                placeholder="e.g., 5000"
                step="0.01"
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="category">Category:</label>
              <select
                id="category"
                name="category"
                value={form.category}
                onChange={handleChange}
              >
                <option value="">Select Category</option>
                <option value="Tuition">Tuition</option>
                <option value="Exam">Exam Fees</option>
                <option value="Sports">Sports</option>
                <option value="Activities">Activities</option>
                <option value="Textbooks">Textbooks</option>
                <option value="Stationery">Stationery</option>
                <option value="Uniform">Uniform</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="dueDate">Due Date (if applicable):</label>
              <input
                type="date"
                id="dueDate"
                name="dueDate"
                value={form.dueDate}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group full-width">
            <label htmlFor="description">Description:</label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              rows="4"
              placeholder="Provide details about this fee or material"
              required
            />
          </div>

          <button type="submit" disabled={loading} className="publish-btn">
            {loading ? 'Publishing...' : 'Publish Item'}
          </button>
        </form>
      </div>

      <div className="items-section">
        <div className="tabs">
          <button 
            className={`tab ${activeTab === 'fees' ? 'active' : ''}`}
            onClick={() => setActiveTab('fees')}
          >
            School Fees
          </button>
          <button 
            className={`tab ${activeTab === 'materials' ? 'active' : ''}`}
            onClick={() => setActiveTab('materials')}
          >
            Learning Materials
          </button>
        </div>

        <h2>{activeTab === 'fees' ? 'Published Fees' : 'Published Materials'}</h2>
        
        {filteredItems.length === 0 ? (
          <p className="no-items">No {activeTab === 'fees' ? 'fees' : 'materials'} published yet.</p>
        ) : (
          <div className="items-grid">
            {filteredItems.map(item => (
              <div key={item.id} className={`item-card ${item.status}`}>
                <div className="item-header">
                  <h3>{item.itemName}</h3>
                  <span className={`status-badge ${item.status}`}>
                    {item.status === 'active' ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div className="item-body">
                  <div className="item-detail">
                    <strong>Amount:</strong> Ksh {item.amount.toLocaleString()}
                  </div>
                  
                  <div className="item-detail">
                    <strong>Category:</strong> {item.category}
                  </div>

                  {item.dueDate && (
                    <div className="item-detail">
                      <strong>Due Date:</strong> {new Date(item.dueDate).toLocaleDateString()}
                    </div>
                  )}

                  <div className="item-detail description">
                    <strong>Description:</strong>
                    <p>{item.description}</p>
                  </div>

                  <div className="item-detail">
                    <strong>Published:</strong> {new Date(item.publishedDate?.toDate?.() || item.publishedDate).toLocaleDateString()}
                  </div>
                </div>

                <div className="item-actions">
                  <button 
                    onClick={() => handleToggleStatus(item.id, item.status)}
                    className={`toggle-btn ${item.status}`}
                  >
                    {item.status === 'active' ? 'Deactivate' : 'Activate'}
                  </button>
                  <button 
                    onClick={() => handleDelete(item.id)}
                    className="delete-btn"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default BursarDashboard;
