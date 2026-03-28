import React, { useState, useEffect } from 'react';
import api from '../api/api';
import SubscriptionCard from '../components/SubscriptionCard';
import AttendanceTable from '../components/AttendanceTable';
import DeliveryList from '../components/DeliveryList';

export default function StudentDashboard() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [messes, setMesses] = useState([]);
  const [menuItems, setMenuItems] = useState({});
  const [attendance, setAttendance] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [selectedMess, setSelectedMess] = useState(null);
  const [subForm, setSubForm] = useState({ plan_type: 'monthly', start_date: new Date().toISOString().split('T')[0] });

  const [attendanceForm, setAttendanceForm] = useState({ subscription_id: '', meal_type: 'lunch', status: 'present' });

  const today = new Date().toISOString().split('T')[0];
  const dayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });

  const loadData = async () => {
    try {
      setLoading(true);
      const [subsRes, messRes, attRes, delRes] = await Promise.all([
        api.get('/subscriptions'),
        api.get('/subscriptions/messes'),
        api.get('/attendance'),
        api.get('/delivery')
      ]);
      const subs = subsRes.data.data || [];
      setSubscriptions(subs);
      setMesses(messRes.data.data || []);
      setAttendance(attRes.data.data || []);
      setDeliveries(delRes.data.data || []);

      const menuData = {};
      const activeSubs = subs.filter(s => s.status === 'active');
      await Promise.all(activeSubs.map(async (sub) => {
        const mRes = await api.get(`/menu/${sub.mess_id}`);
        menuData[sub.mess_id] = { mess_name: sub.mess_name, items: mRes.data.data || [] };
      }));
      setMenuItems(menuData);

      if (subs.length > 0 && subs[0].id) {
        setAttendanceForm(f => ({ ...f, subscription_id: subs[0].id }));
      }
    } catch (err) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleSubscribe = async e => {
    e.preventDefault();
    try {
      await api.post('/subscriptions', { mess_id: selectedMess.id, ...subForm });
      setSuccess('Subscribed successfully!');
      setShowModal(false);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Subscription failed');
    }
  };

  const handleMarkAttendance = async e => {
    e.preventDefault();
    if (!attendanceForm.subscription_id) {
      setError('Please select a subscription');
      return;
    }
    try {
      await api.post('/attendance', { ...attendanceForm, date: today });
      setSuccess('Attendance marked!');
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to mark attendance');
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  const todayMenu = Object.values(menuItems).map(m => ({
    mess_name: m.mess_name,
    items: m.items.filter(i => i.day_of_week === dayName)
  }));

  return (
    <div className="dashboard">
      {error && <div className="alert alert-error" onClick={() => setError('')}>{error} ×</div>}
      {success && <div className="alert alert-success" onClick={() => setSuccess('')}>{success} ×</div>}

      <div className="dashboard-header">
        <h1>Student Dashboard</h1>
        <p>Today: {today} ({dayName})</p>
      </div>

      <section className="section-card">
        <h2>My Subscriptions</h2>
        {subscriptions.length === 0 ? (
          <p className="empty-msg">No subscriptions yet. Browse available messes below.</p>
        ) : (
          <div className="cards-grid">
            {subscriptions.map(sub => <SubscriptionCard key={sub.id} subscription={sub} />)}
          </div>
        )}
      </section>

      <section className="section-card">
        <h2>Available Messes</h2>
        {messes.length === 0 ? (
          <p className="empty-msg">No messes available currently.</p>
        ) : (
          <div className="cards-grid">
            {messes.map(mess => (
              <div key={mess.id} className="card mess-card">
                <div className="card-header">
                  <h3>{mess.mess_name}</h3>
                  <span className={`badge ${mess.is_active ? 'badge-active' : 'badge-cancelled'}`}>
                    {mess.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="card-body">
                  {mess.description && <p>{mess.description}</p>}
                  {mess.address && <p>📍 {mess.address}</p>}
                  <div className="pricing">
                    <span>Daily: ₹{mess.daily_price}</span>
                    <span>Weekly: ₹{mess.weekly_price}</span>
                    <span>Monthly: ₹{mess.monthly_price}</span>
                  </div>
                  <p className="owner-info">By: {mess.owner_name}</p>
                </div>
                <div className="card-footer">
                  <button className="btn btn-primary btn-sm" onClick={() => { setSelectedMess(mess); setShowModal(true); }}>
                    Subscribe
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="section-card">
        <h2>Today's Menu ({dayName})</h2>
        {todayMenu.length === 0 || todayMenu.every(m => m.items.length === 0) ? (
          <p className="empty-msg">No menu available for today.</p>
        ) : (
          todayMenu.map((m, idx) => (
            <div key={idx}>
              <h3>{m.mess_name}</h3>
              {m.items.length === 0 ? <p>No menu set</p> : (
                <div className="cards-grid">
                  {m.items.map(item => (
                    <div key={item.id} className="card menu-card">
                      <div className="card-header">
                        <span className="meal-type-badge">{item.meal_type}</span>
                      </div>
                      <div className="card-body"><p>{item.items}</p></div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </section>

      {subscriptions.filter(s => s.status === 'active').length > 0 && (
        <section className="section-card">
          <h2>Mark Today's Attendance</h2>
          <form className="inline-form" onSubmit={handleMarkAttendance}>
            <div className="form-row">
              <div className="form-group">
                <label>Subscription</label>
                <select className="form-control" value={attendanceForm.subscription_id} onChange={e => setAttendanceForm(f => ({ ...f, subscription_id: e.target.value }))}>
                  {subscriptions.filter(s => s.status === 'active').map(s => (
                    <option key={s.id} value={s.id}>{s.mess_name} ({s.plan_type})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Meal Type</label>
                <select className="form-control" value={attendanceForm.meal_type} onChange={e => setAttendanceForm(f => ({ ...f, meal_type: e.target.value }))}>
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                  <option value="dinner">Dinner</option>
                </select>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select className="form-control" value={attendanceForm.status} onChange={e => setAttendanceForm(f => ({ ...f, status: e.target.value }))}>
                  <option value="present">Present</option>
                  <option value="absent">Absent</option>
                </select>
              </div>
              <div className="form-group form-btn">
                <button className="btn btn-primary" type="submit">Mark Attendance</button>
              </div>
            </div>
          </form>
        </section>
      )}

      <section className="section-card">
        <h2>Attendance History</h2>
        <AttendanceTable records={attendance.slice(0, 20)} />
      </section>

      <section className="section-card">
        <h2>My Deliveries</h2>
        <DeliveryList deliveries={deliveries} isPartner={false} />
      </section>

      {showModal && selectedMess && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Subscribe to {selectedMess.mess_name}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubscribe}>
              <div className="form-group">
                <label>Plan Type</label>
                <select className="form-control" value={subForm.plan_type} onChange={e => setSubForm(f => ({ ...f, plan_type: e.target.value }))}>
                  <option value="daily">Daily (₹{selectedMess.daily_price})</option>
                  <option value="weekly">Weekly (₹{selectedMess.weekly_price})</option>
                  <option value="monthly">Monthly (₹{selectedMess.monthly_price})</option>
                </select>
              </div>
              <div className="form-group">
                <label>Start Date</label>
                <input className="form-control" type="date" value={subForm.start_date} onChange={e => setSubForm(f => ({ ...f, start_date: e.target.value }))} required />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Subscribe</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
