import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: 'student', address: '', mess_name: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = { ...form };
      if (form.role !== 'mess_owner') delete payload.mess_name;
      const res = await api.post('/auth/register', payload);
      if (res.data.success) {
        const { token, user } = res.data.data;
        login(token, user);
        if (user.role === 'student') navigate('/student');
        else if (user.role === 'mess_owner') navigate('/owner');
        else if (user.role === 'delivery_partner') navigate('/delivery');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">🍱 MessMitra</div>
        <h2>Create Account</h2>
        <p className="auth-subtitle">Join MessMitra today</p>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input className="form-control" type="text" name="name" value={form.name} onChange={handleChange} required placeholder="Enter your name" />
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input className="form-control" type="email" name="email" value={form.email} onChange={handleChange} required placeholder="Enter your email" />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input className="form-control" type="password" name="password" value={form.password} onChange={handleChange} required placeholder="Choose a password" />
          </div>
          <div className="form-group">
            <label>Phone Number</label>
            <input className="form-control" type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="Enter your phone" />
          </div>
          <div className="form-group">
            <label>Role</label>
            <select className="form-control" name="role" value={form.role} onChange={handleChange}>
              <option value="student">Student</option>
              <option value="mess_owner">Mess Owner</option>
              <option value="delivery_partner">Delivery Partner</option>
            </select>
          </div>
          <div className="form-group">
            <label>Address</label>
            <input className="form-control" type="text" name="address" value={form.address} onChange={handleChange} placeholder="Enter your address" />
          </div>
          {form.role === 'mess_owner' && (
            <div className="form-group">
              <label>Mess Name</label>
              <input className="form-control" type="text" name="mess_name" value={form.mess_name} onChange={handleChange} required placeholder="Enter mess name" />
            </div>
          )}
          <button className="btn btn-primary btn-full" type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>
        <p className="auth-link">Already have an account? <Link to="/login">Sign in</Link></p>
      </div>
    </div>
  );
}
