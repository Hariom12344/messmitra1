import React from 'react';

export default function AttendanceTable({ records }) {
  if (!records || records.length === 0) {
    return <p className="empty-msg">No attendance records found.</p>;
  }

  return (
    <div className="table-responsive">
      <table className="table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Mess</th>
            <th>Meal Type</th>
            <th>Status</th>
            <th>Marked By</th>
          </tr>
        </thead>
        <tbody>
          {records.map(r => (
            <tr key={r.id}>
              <td>{r.date}</td>
              <td>{r.mess_name || r.student_name || '-'}</td>
              <td style={{ textTransform: 'capitalize' }}>{r.meal_type}</td>
              <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
              <td>{r.marked_by}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
