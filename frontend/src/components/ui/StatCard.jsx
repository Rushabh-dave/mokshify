import './StatCard.css';

export default function StatCard({ icon, label, value, trend, color = 'saffron', delay = 0 }) {
  return (
    <div
      className={`stat-card stat-card--${color}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="stat-card__icon">{icon}</div>
      <div className="stat-card__content">
        <p className="stat-card__value">{value}</p>
        <p className="stat-card__label">{label}</p>
      </div>
      {trend && (
        <span className={`stat-card__trend stat-card__trend--${trend > 0 ? 'up' : 'down'}`}>
          {trend > 0 ? '+' : ''}{trend}%
        </span>
      )}
    </div>
  );
}
