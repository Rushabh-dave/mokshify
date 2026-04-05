import './EventCard.css';
import StatusBadge from './StatusBadge';
import { FiCalendar, FiClock, FiMapPin } from 'react-icons/fi';

export default function EventCard({ event, onClick, showStatus = true, actionRight }) {
  const date = new Date(event.date_of_conduct);
  const formattedDate = date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const formattedTime = date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="event-card" onClick={onClick} role={onClick ? 'button' : undefined} tabIndex={onClick ? 0 : undefined}>
      <div className="event-card__header">
        <div className="event-card__date-badge">
          <span className="event-card__date-day">{date.getDate()}</span>
          <span className="event-card__date-month">{date.toLocaleString('en-IN', { month: 'short' })}</span>
        </div>
        <div className="event-card__title-area">
          <h3 className="event-card__name">{event.name}</h3>
          
          <div className="event-card__top-right">
            {showStatus && <StatusBadge status={event.status} />}
            {actionRight && (
              <div className="event-card__action-btn">
                {actionRight}
              </div>
            )}
          </div>
        </div>
      </div>
      <p className="event-card__description">{event.description}</p>
      <div className="event-card__meta">
        <span className="event-card__meta-item">
          <FiCalendar /> {formattedDate}
        </span>
        <span className="event-card__meta-item">
          <FiClock /> {formattedTime}
        </span>
      </div>
    </div>
  );
}
