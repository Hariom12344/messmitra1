import React, { useState, useEffect } from 'react';
import api from '../api/api';
import DeliveryList from '../components/DeliveryList';

export default function DeliveryPartnerDashboard() {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadDeliveries = async () => {
    try {
      setLoading(true);
      const res = await api.get('/delivery');
      setDeliveries(res.data.data || []);
    } catch (err) {
      setError('Failed to load deliveries');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadDeliveries(); }, []);

  const handleStatusUpdate = async (id, status) => {
    try {
      await api.put(`/delivery/${id}/status`, { status });
      setSuccess('Status updated successfully!');
      loadDeliveries();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status');
    }
  };

  const grouped = deliveries.reduce((acc, d) => {
    if (!acc[d.date]) acc[d.date] = [];
    acc[d.date].push(d);
    return acc;
  }, {});

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard">
      {error && <div className="alert alert-error" onClick={() => setError('')}>{error} ×</div>}
      {success && <div className="alert alert-success" onClick={() => setSuccess('')}>{success} ×</div>}

      <div className="dashboard-header">
        <h1>Delivery Dashboard</h1>
        <p>Your assigned deliveries</p>
      </div>

      {Object.keys(grouped).length === 0 ? (
        <div className="section-card">
          <p className="empty-msg">No deliveries assigned to you yet.</p>
        </div>
      ) : (
        Object.keys(grouped).sort().reverse().map(date => (
          <section key={date} className="section-card">
            <h2>📅 {date}</h2>
            <DeliveryList deliveries={grouped[date]} onStatusUpdate={handleStatusUpdate} isPartner={true} />
          </section>
        ))
      )}
    </div>
  );
}
