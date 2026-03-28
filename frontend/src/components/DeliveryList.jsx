import React from 'react';

export default function DeliveryList({ deliveries, onStatusUpdate, isPartner }) {
  if (!deliveries || deliveries.length === 0) {
    return <p className="empty-msg">No deliveries found.</p>;
  }

  const nextStatus = {
    assigned: 'picked_up',
    picked_up: 'delivered'
  };

  const nextStatusLabel = {
    assigned: 'Mark Picked Up',
    picked_up: 'Mark Delivered'
  };

  return (
    <div className="delivery-list">
      {deliveries.map(d => (
        <div key={d.id} className="card delivery-card">
          <div className="card-header">
            <span><strong>{d.mess_name || 'Mess'}</strong> — {d.meal_type}</span>
            <span className={`badge badge-${d.status}`}>{d.status}</span>
          </div>
          <div className="card-body">
            <p><strong>Date:</strong> {d.date}</p>
            {d.student_name && <p><strong>Student:</strong> {d.student_name}</p>}
            {d.delivery_address && <p><strong>Address:</strong> {d.delivery_address}</p>}
            {d.partner_name && <p><strong>Partner:</strong> {d.partner_name}</p>}
            {d.notes && <p><strong>Notes:</strong> {d.notes}</p>}
            {isPartner && nextStatus[d.status] && (
              <div className="card-actions">
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => onStatusUpdate(d.id, nextStatus[d.status])}
                >
                  {nextStatusLabel[d.status]}
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => onStatusUpdate(d.id, 'failed')}
                >
                  Mark Failed
                </button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
