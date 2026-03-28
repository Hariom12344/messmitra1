import React, { useState, useEffect } from 'react';
import api from '../api/api';
import AttendanceTable from '../components/AttendanceTable';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MEALS = ['breakfast', 'lunch', 'dinner'];

export default function MessOwnerDashboard() {
  const [activeTab, setActiveTab] = useState('menu');
  const [menuItems, setMenuItems] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [attendanceStats, setAttendanceStats] = useState({ present_count: 0, absent_count: 0 });
  const [deliveries, setDeliveries] = useState([]);
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [editingCell, setEditingCell] = useState(null);
  const [editValue, setEditValue] = useState('');

  const [messProfile, setMessProfile] = useState(null);
  const [deliveryForm, setDeliveryForm] = useState({ date: new Date().toISOString().split('T')[0], meal_type: 'lunch', subscription_ids: [] });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [subsRes, attRes, statsRes, delRes, partRes, meRes] = await Promise.all([
        api.get('/subscriptions'),
        api.get('/attendance'),
        api.get('/attendance/stats'),
        api.get('/delivery'),
        api.get('/auth/delivery-partners'),
        api.get('/auth/me')
      ]);

      const me = meRes.data.data;
      const messRes = await api.get('/subscriptions/messes');
      const myMess = messRes.data.data?.find(m => m.owner_id === me.id);
      setMessProfile(myMess);

      if (myMess) {
        const mRes = await api.get(`/menu/${myMess.id}`);
        setMenuItems(mRes.data.data || []);
      }

      setSubscriptions(subsRes.data.data || []);
      setAttendance(attRes.data.data || []);
      setAttendanceStats(statsRes.data.data || { present_count: 0, absent_count: 0 });
      setDeliveries(delRes.data.data || []);
      setPartners(partRes.data.data || []);
    } catch (err) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const getMenuItem = (day, meal) => menuItems.find(i => i.day_of_week === day && i.meal_type === meal);

  const handleMenuSave = async (day, meal) => {
    try {
      await api.post('/menu', { day_of_week: day, meal_type: meal, items: editValue });
      setSuccess('Menu updated!');
      setEditingCell(null);
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update menu');
    }
  };

  const handleSubStatusChange = async (id, status) => {
    try {
      await api.put(`/subscriptions/${id}/status`, { status });
      setSuccess('Status updated!');
      loadAll();
    } catch (err) {
      setError('Failed to update status');
    }
  };

  const handleDeliveryCreate = async e => {
    e.preventDefault();
    if (deliveryForm.subscription_ids.length === 0) {
      setError('Select at least one subscription');
      return;
    }
    try {
      await api.post('/delivery', deliveryForm);
      setSuccess('Deliveries created!');
      setDeliveryForm(f => ({ ...f, subscription_ids: [] }));
      loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create deliveries');
    }
  };

  const handleAssignPartner = async (deliveryId, partnerId) => {
    try {
      await api.put(`/delivery/${deliveryId}/assign`, { delivery_partner_id: partnerId });
      setSuccess('Partner assigned!');
      loadAll();
    } catch (err) {
      setError('Failed to assign partner');
    }
  };

  const toggleSubId = (id) => {
    setDeliveryForm(f => ({
      ...f,
      subscription_ids: f.subscription_ids.includes(id)
        ? f.subscription_ids.filter(s => s !== id)
        : [...f.subscription_ids, id]
    }));
  };

  return (
    <div className="dashboard">
      {error && <div className="alert alert-error" onClick={() => setError('')}>{error} ×</div>}
      {success && <div className="alert alert-success" onClick={() => setSuccess('')}>{success} ×</div>}

      <div className="dashboard-header">
        <h1>Mess Owner Dashboard</h1>
        {messProfile && <p>{messProfile.mess_name}</p>}
      </div>

      <div className="tabs">
        {['menu', 'subscriptions', 'attendance', 'delivery'].map(tab => (
          <button key={tab} className={`tab-btn ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)}>
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      <div className="tab-content">
        {activeTab === 'menu' && (
          <section className="section-card">
            <h2>Weekly Menu</h2>
            <div className="menu-grid-container">
              <table className="menu-table">
                <thead>
                  <tr>
                    <th>Day</th>
                    {MEALS.map(m => <th key={m} style={{ textTransform: 'capitalize' }}>{m}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {DAYS.map(day => (
                    <tr key={day}>
                      <td><strong>{day}</strong></td>
                      {MEALS.map(meal => {
                        const item = getMenuItem(day, meal);
                        const cellKey = `${day}-${meal}`;
                        const isEditing = editingCell === cellKey;
                        return (
                          <td key={meal} className="menu-cell">
                            {isEditing ? (
                              <div className="menu-edit">
                                <input
                                  className="form-control"
                                  value={editValue}
                                  onChange={e => setEditValue(e.target.value)}
                                  placeholder="Enter items..."
                                />
                                <div className="menu-edit-actions">
                                  <button className="btn btn-primary btn-sm" onClick={() => handleMenuSave(day, meal)}>Save</button>
                                  <button className="btn btn-secondary btn-sm" onClick={() => setEditingCell(null)}>Cancel</button>
                                </div>
                              </div>
                            ) : (
                              <div className="menu-cell-content">
                                <span>{item ? item.items : <em>Not set</em>}</span>
                                <button className="btn btn-secondary btn-sm" onClick={() => { setEditingCell(cellKey); setEditValue(item ? item.items : ''); }}>
                                  Edit
                                </button>
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === 'subscriptions' && (
          <section className="section-card">
            <h2>All Subscriptions</h2>
            {subscriptions.length === 0 ? (
              <p className="empty-msg">No subscriptions yet.</p>
            ) : (
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Email</th>
                      <th>Plan</th>
                      <th>Start</th>
                      <th>End</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subscriptions.map(sub => (
                      <tr key={sub.id}>
                        <td>{sub.student_name}</td>
                        <td>{sub.student_email}</td>
                        <td style={{ textTransform: 'capitalize' }}>{sub.plan_type}</td>
                        <td>{sub.start_date}</td>
                        <td>{sub.end_date}</td>
                        <td>₹{sub.total_amount}</td>
                        <td><span className={`badge badge-${sub.status}`}>{sub.status}</span></td>
                        <td>
                          <select className="form-control form-control-sm" value={sub.status} onChange={e => handleSubStatusChange(sub.id, e.target.value)}>
                            <option value="active">Active</option>
                            <option value="paused">Paused</option>
                            <option value="cancelled">Cancelled</option>
                            <option value="expired">Expired</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {activeTab === 'attendance' && (
          <section className="section-card">
            <h2>Attendance Records</h2>
            <div className="stats-row">
              <div className="stat-card">
                <div className="stat-value">{attendanceStats.present_count || 0}</div>
                <div className="stat-label">Total Present</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{attendanceStats.absent_count || 0}</div>
                <div className="stat-label">Total Absent</div>
              </div>
            </div>
            <AttendanceTable records={attendance} />
          </section>
        )}

        {activeTab === 'delivery' && (
          <section className="section-card">
            <h2>Create Deliveries</h2>
            <form onSubmit={handleDeliveryCreate} className="delivery-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Date</label>
                  <input className="form-control" type="date" value={deliveryForm.date} onChange={e => setDeliveryForm(f => ({ ...f, date: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Meal Type</label>
                  <select className="form-control" value={deliveryForm.meal_type} onChange={e => setDeliveryForm(f => ({ ...f, meal_type: e.target.value }))}>
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label>Select Subscriptions</label>
                <div className="checkbox-list">
                  {subscriptions.filter(s => s.status === 'active').map(sub => (
                    <label key={sub.id} className="checkbox-item">
                      <input type="checkbox" checked={deliveryForm.subscription_ids.includes(sub.id)} onChange={() => toggleSubId(sub.id)} />
                      {sub.student_name} - {sub.plan_type}
                    </label>
                  ))}
                  {subscriptions.filter(s => s.status === 'active').length === 0 && <p className="empty-msg">No active subscriptions</p>}
                </div>
              </div>
              <button type="submit" className="btn btn-primary">Create Deliveries</button>
            </form>

            <h2 style={{ marginTop: '2rem' }}>Delivery List</h2>
            {deliveries.length === 0 ? (
              <p className="empty-msg">No deliveries created yet.</p>
            ) : (
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Student</th>
                      <th>Meal</th>
                      <th>Address</th>
                      <th>Status</th>
                      <th>Partner</th>
                      <th>Assign</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deliveries.map(d => (
                      <tr key={d.id}>
                        <td>{d.date}</td>
                        <td>{d.student_name}</td>
                        <td style={{ textTransform: 'capitalize' }}>{d.meal_type}</td>
                        <td>{d.delivery_address || d.student_address || '-'}</td>
                        <td><span className={`badge badge-${d.status}`}>{d.status}</span></td>
                        <td>{d.partner_name || '-'}</td>
                        <td>
                          <select className="form-control form-control-sm" value={d.delivery_partner_id || ''} onChange={e => handleAssignPartner(d.id, e.target.value)}>
                            <option value="">Assign...</option>
                            {partners.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
