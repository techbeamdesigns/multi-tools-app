import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, Mail, Shield } from 'lucide-react';
import { auth, signOut } from '../firebase';
import './UserDashboard.css';

const UserDashboard = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // If not logged in, redirect to home
    if (!currentUser) {
      navigate('/');
    }
  }, [currentUser, navigate]);

  if (!currentUser) return null;

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };

  return (
    <>
      <Helmet>
        <title>Dashboard - BulkWizards</title>
      </Helmet>
      
      <div className="dashboard-container">
        <div className="container">
          <div className="dashboard-header">
            <h1>My Dashboard</h1>
            <p className="subtitle">Manage your account and preferences</p>
          </div>

          <div className="dashboard-grid">
            <div className="dashboard-card profile-card">
              <div className="card-header">
                <User className="card-icon" />
                <h2>Profile Information</h2>
              </div>
              <div className="card-content">
                <div className="profile-info-row">
                  <div className="info-icon-wrapper">
                    <Mail size={18} />
                  </div>
                  <div className="info-details">
                    <span className="info-label">Email Address</span>
                    <span className="info-value">{currentUser.email}</span>
                  </div>
                </div>
                
                <div className="profile-info-row">
                  <div className="info-icon-wrapper">
                    <Shield size={18} />
                  </div>
                  <div className="info-details">
                    <span className="info-label">Account Status</span>
                    <span className="info-value status-active">Active</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="dashboard-card actions-card">
              <div className="card-header">
                <h2>Quick Actions</h2>
              </div>
              <div className="card-content">
                <p style={{ color: 'var(--color-text-light)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                  More features coming soon, such as saved templates, billing, and history.
                </p>
                <button className="btn-secondary danger-btn" onClick={handleLogout} style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
                  <LogOut size={18} /> Log Out
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default UserDashboard;
