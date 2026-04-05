import './LoadingSpinner.css';

export default function LoadingSpinner({ size = 'md', text = 'Loading...' }) {
  return (
    <div className={`loading-spinner loading-spinner--${size}`}>
      <div className="loading-spinner__ring">
        <div className="loading-spinner__om">🕉</div>
      </div>
      {text && <p className="loading-spinner__text">{text}</p>}
    </div>
  );
}
