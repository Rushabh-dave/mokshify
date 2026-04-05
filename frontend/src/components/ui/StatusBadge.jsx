import './StatusBadge.css';

const statusConfig = {
  upcoming: { label: 'Upcoming', className: 'status-badge--info' },
  confirmed: { label: 'Confirmed', className: 'status-badge--success' },
  pending: { label: 'Pending', className: 'status-badge--warning' },
  completed: { label: 'Completed', className: 'status-badge--muted' },
  cancelled: { label: 'Cancelled', className: 'status-badge--danger' },
};

export default function StatusBadge({ status }) {
  const config = statusConfig[status] || { label: status, className: '' };
  return (
    <span className={`status-badge ${config.className}`}>
      <span className="status-badge__dot" />
      {config.label}
    </span>
  );
}
