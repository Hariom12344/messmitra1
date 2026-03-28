import React from 'react';

export default function MenuCard({ item }) {
  const { day_of_week, meal_type, items } = item;
  return (
    <div className="card menu-card">
      <div className="card-header">
        <strong>{day_of_week}</strong>
        <span className="meal-type-badge">{meal_type}</span>
      </div>
      <div className="card-body">
        <p>{items}</p>
      </div>
    </div>
  );
}
