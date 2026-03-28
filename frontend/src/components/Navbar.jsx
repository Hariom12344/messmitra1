import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleLabel = {
    student: 'Student',
    mess_owner: 'Mess Owner',
    delivery_partner: 'Delivery Partner'
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">🍱 MessMitra</div>
      <div className="navbar-user">
        {user && (
          <>
            <span className="user-name">{user.name}</span>
            <span className={`role-badge role-${user.role}`}>{roleLabel[user.role] || user.role}</span>
          </>
        )}
        <button className="btn btn-secondary btn-sm" onClick={handleLogout}>Logout</button>
      </div>
    </nav>
  );
}
