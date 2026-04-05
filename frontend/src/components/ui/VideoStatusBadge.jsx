import './VideoStatusBadge.css';

export default function VideoStatusBadge({ type, uploaded, compact = false, showType = false }) {
  const typeLabels = {
    COMMON: 'Common',
    PERSONALIZED: 'Personalized',
    MERGED: 'Merged',
  };
  const fullLabels = {
    COMMON: 'Common Video',
    PERSONALIZED: 'Personalized Video',
    MERGED: 'Merged Video',
  };
  const shortLabel = typeLabels[type] || type;
  const fullLabel = fullLabels[type] || type;
  const isUploaded = Boolean(uploaded);

  // compact + showType: "Common: Uploaded"
  // compact: "Uploaded" / "Not Uploaded"
  // full: "Common Video: Uploaded"
  let text;
  if (compact && showType) {
    text = `${shortLabel}: ${isUploaded ? 'Uploaded' : 'Not Uploaded'}`;
  } else if (compact) {
    text = isUploaded ? 'Uploaded' : 'Not Uploaded';
  } else {
    text = `${fullLabel}: ${isUploaded ? 'Uploaded' : 'Not Uploaded'}`;
  }

  return (
    <span
      className={`video-badge ${isUploaded ? 'video-badge--uploaded' : 'video-badge--pending'} ${compact ? 'video-badge--compact' : ''}`}
      title={`${fullLabel}: ${isUploaded ? 'Uploaded' : 'Not Uploaded'}`}
    >
      <span className="video-badge__dot" />
      <span className="video-badge__label">{text}</span>
    </span>
  );
}
