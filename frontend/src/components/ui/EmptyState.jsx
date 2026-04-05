import './EmptyState.css';

export default function EmptyState({
  icon = '🕉',
  title = 'Nothing here yet',
  description = 'Items will appear here when available.',
  action,
}) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon">{icon}</div>
      <h3 className="empty-state__title">{title}</h3>
      <p className="empty-state__description">{description}</p>
      {action && <div className="empty-state__action">{action}</div>}
    </div>
  );
}
