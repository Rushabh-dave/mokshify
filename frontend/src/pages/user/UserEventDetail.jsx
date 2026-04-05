import { useState, useEffect } from 'react';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import Topbar from '../../components/layout/Topbar';
import VideoStatusBadge from '../../components/ui/VideoStatusBadge';
import StatusBadge from '../../components/ui/StatusBadge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { apiGetUserOrderDetail } from '../../services/api';
import { FiArrowLeft, FiCalendar, FiClock, FiUser, FiHash, FiInfo } from 'react-icons/fi';
import '../Dashboard.css';
import './EventDetail.css';

export default function UserEventDetail() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { onMenuClick } = useOutletContext();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiGetUserOrderDetail(Number(orderId))
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) return <LoadingSpinner text="Loading event details..." />;
  if (!data) return (
    <div className="dashboard-content">
      <button className="ed-back-btn" onClick={() => navigate(-1)}>
        <FiArrowLeft /> Back
      </button>
      <p>Order not found</p>
    </div>
  );

  const date = new Date(data.event_date);
  const formattedDate = date.toLocaleDateString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric',
  });
  const formattedTime = date.toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit',
  });

  const eventStatus = data.event?.status || data.status;
  const orderDate = new Date(data.created_at).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });

  return (
    <>
      <Topbar title="Event Details" subtitle={data.event_name} onMenuClick={onMenuClick} />
      <div className="dashboard-content">
        <button className="ed-back-btn" onClick={() => navigate(-1)}>
          <FiArrowLeft /> Back to Dashboard
        </button>

        {/* ── Event Info Card ── */}
        <div className="ed-header-card">
          <div className="ed-header-card__date-badge">
            <span className="ed-header-card__day">{date.getDate()}</span>
            <span className="ed-header-card__month">{date.toLocaleString('en-IN', { month: 'short' })}</span>
          </div>
          <div className="ed-header-card__info">
            <h2 className="ed-header-card__name">{data.event_name}</h2>
            <div className="ed-header-card__meta-row">
              <span className="ed-header-card__meta"><FiCalendar /> {formattedDate}</span>
              <span className="ed-header-card__meta"><FiClock /> {formattedTime}</span>
              <span className="ed-header-card__meta"><FiUser /> {data.pandit_name}</span>
              <span className="ed-header-card__meta"><FiHash /> Order #{String(data.id).padStart(4, '0')}</span>
            </div>
            <p className="ed-header-card__description">
              {data.event_description || data.event?.description || 'No description available.'}
            </p>
            <div className="ed-header-card__status-row">
              <StatusBadge status={eventStatus} />
              <span className="ed-header-card__order-date">
                <FiInfo style={{ fontSize: '0.75rem' }} /> Booked on {orderDate}
              </span>
            </div>
          </div>
        </div>

        {/* ── Video Sections ── */}
        <div className="ed-videos">
          <h3 className="ed-videos__title">🎥 Event Videos</h3>

          {/* Common Video — visible to all who booked */}
          <div className="ed-video-section">
            <div className="ed-video-section__header">
              <h4 className="ed-video-section__label">Common Video</h4>
              <VideoStatusBadge type="COMMON" uploaded={data.commonVideo} />
            </div>
            {data.commonVideo ? (
              <div className="ed-video-embed">
                <video
                  className="ed-video-embed__player"
                  src={data.commonVideo.video_link}
                  controls
                  preload="metadata"
                  poster=""
                >
                  Your browser does not support the video tag.
                </video>
                <div className="ed-video-embed__meta">
                  <p className="ed-video-embed__label">Ceremony Recording</p>
                  <p className="ed-video-embed__date">
                    Uploaded {new Date(data.commonVideo.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'short', year: 'numeric',
                    })}
                  </p>
                </div>
              </div>
            ) : (
              <div className="ed-video-empty">
                <span className="ed-video-empty__icon">📹</span>
                <p className="ed-video-empty__text">Common video has not been uploaded yet</p>
                <p className="ed-video-empty__hint">The pandit will upload the ceremony recording after the event</p>
              </div>
            )}
          </div>

          {/* Personalized Video — only for the specific user who booked */}
          <div className="ed-video-section">
            <div className="ed-video-section__header">
              <h4 className="ed-video-section__label">Personalized Video</h4>
              <VideoStatusBadge type="PERSONALIZED" uploaded={data.personalizedVideo} />
            </div>
            {data.personalizedVideo ? (
              <div className="ed-video-embed">
                <video
                  className="ed-video-embed__player ed-video-embed__player--personal"
                  src={data.personalizedVideo.video_link}
                  controls
                  preload="metadata"
                >
                  Your browser does not support the video tag.
                </video>
                <div className="ed-video-embed__meta">
                  <p className="ed-video-embed__label">Your Personal Recording</p>
                  <p className="ed-video-embed__date">
                    Uploaded {new Date(data.personalizedVideo.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'short', year: 'numeric',
                    })}
                  </p>
                </div>
              </div>
            ) : (
              <div className="ed-video-empty">
                <span className="ed-video-empty__icon">🎬</span>
                <p className="ed-video-empty__text">Personalized video not uploaded yet</p>
                <p className="ed-video-empty__hint">Your personal ceremony highlights will appear here once uploaded</p>
              </div>
            )}
          </div>

          {/* Merged Video — combo of common + personalized */}
          <div className="ed-video-section">
            <div className="ed-video-section__header">
              <h4 className="ed-video-section__label">Merged Video</h4>
              <VideoStatusBadge type="MERGED" uploaded={data.mergedVideo} />
            </div>
            {data.mergedVideo ? (
              <div className="ed-video-embed">
                <video
                  className="ed-video-embed__player ed-video-embed__player--merged"
                  src={data.mergedVideo.video_link}
                  controls
                  preload="metadata"
                >
                  Your browser does not support the video tag.
                </video>
                <div className="ed-video-embed__meta">
                  <p className="ed-video-embed__label">Complete Ceremony</p>
                  <p className="ed-video-embed__date">
                    Auto-generated from Common + Personalized videos
                  </p>
                </div>
              </div>
            ) : (
              <div className="ed-video-empty">
                <span className="ed-video-empty__icon">✨</span>
                <p className="ed-video-empty__text">Merged video not ready yet</p>
                <p className="ed-video-empty__hint">The combined ceremony video will appear here when both common and personalized videos are available</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
