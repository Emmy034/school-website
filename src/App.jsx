import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Academics from './pages/Academics.jsx';
import Admissions from './pages/Admissions.jsx';
import Gallery from './pages/Gallery.jsx';
import Contact from './pages/Contact.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import DOSDashboard from './pages/DOSDashboard.jsx';
import StudentDashboard from './pages/StudentDashboard.jsx';
import MasterDashboard from './pages/MasterDashboard.jsx';
import DODDashboard from './pages/DODDashboard.jsx';
import BursarDashboard from './pages/BursarDashboard.jsx';
import './styles/global.css';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path="/about" element={<ProtectedRoute><About /></ProtectedRoute>} />
          <Route path="/academics" element={<ProtectedRoute><Academics /></ProtectedRoute>} />
          <Route path="/admissions" element={<ProtectedRoute><Admissions /></ProtectedRoute>} />
          <Route path="/gallery" element={<ProtectedRoute><Gallery /></ProtectedRoute>} />
          <Route path="/contact" element={<ProtectedRoute><Contact /></ProtectedRoute>} />
          
          {/* Role-based dashboards */}
          <Route 
            path="/dashboard" 
            element={<ProtectedRoute><StudentDashboard /></ProtectedRoute>}
          />
          <Route 
            path="/dos-dashboard" 
            element={<ProtectedRoute allowedRoles={['dos']}><DOSDashboard /></ProtectedRoute>}
          />
          <Route 
            path="/master-dashboard" 
            element={<ProtectedRoute allowedRoles={['master']}><MasterDashboard /></ProtectedRoute>}
          />
          <Route 
            path="/dod-dashboard" 
            element={<ProtectedRoute allowedRoles={['dod']}><DODDashboard /></ProtectedRoute>}
          />
          <Route 
            path="/bursar-dashboard" 
            element={<ProtectedRoute allowedRoles={['bursar']}><BursarDashboard /></ProtectedRoute>}
          />
        </Routes>
        <Footer />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;