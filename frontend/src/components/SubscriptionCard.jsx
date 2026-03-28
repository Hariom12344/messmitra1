import React from 'react';

export default function SubscriptionCard({ subscription }) {
  const { mess_name, plan_type, start_date, end_date, status, total_amount } = subscription;

  return (
    <div className="card subscription-card">
      <div className="card-header">
        <h3>{mess_name}</h3>
        <span className={`badge badge-${status}`}>{status}</span>
      </div>
      <div className="card-body">
        <p><strong>Plan:</strong> {plan_type}</p>
        <p><strong>From:</strong> {start_date}</p>
        <p><strong>To:</strong> {end_date}</p>
        <p><strong>Amount:</strong> ₹{total_amount}</p>
      </div>
    </div>
  );
}
