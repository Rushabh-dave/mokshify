import { useState, useEffect } from 'react';
import { useParams, useNavigate, useOutletContext } from 'react-router-dom';
import Topbar from '../../components/layout/Topbar';
import Button from '../../components/ui/Button';
import VideoStatusBadge from '../../components/ui/VideoStatusBadge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import Input from '../../components/ui/Input';
import {
  apiGetEvent,
  apiGetEventVideoSummary,
  apiUploadCommonVideo,
  apiUploadPersonalizedVideo,
} from '../../services/api';
import {
  FiArrowLeft,
  FiUploadCloud,
  FiVideo,
  FiPlay,
  FiRefreshCw,
  FiX,
  FiUser,
} from 'react-icons/fi';
import '../Dashboard.css';
import './ManageVideos.css';

export default function PanditManageVideos() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { onMenuClick } = useOutletContext();
  const [event, setEvent] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  // Upload modal state
  const [uploadModal, setUploadModal] = useState(null); // { type: 'COMMON' | 'PERSONALIZED', orderId?: number }
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const loadData = async () => {
    try {
      const [ev, vs] = await Promise.all([
        apiGetEvent(Number(eventId)),
        apiGetEventVideoSummary(Number(eventId)),
      ]);
      setEvent(ev);
      setSummary(vs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [eventId]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile) return;
    setUploading(true);
    try {
      if (uploadModal.type === 'COMMON') {
        await apiUploadCommonVideo(Number(eventId), uploadFile);
      } else {
        await apiUploadPersonalizedVideo(Number(eventId), uploadModal.orderId, uploadFile);
      }
      setUploadModal(null);
      setUploadFile(null);
      // Re-fetch to show updated status
      setLoading(true);
      await loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading video management..." />;
  if (!event) return <div className="dashboard-content"><p>Event not found</p></div>;

  const date = new Date(event.date_of_conduct);
  const formattedDate = date.toLocaleDateString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric',
  });

  return (
    <>
      <Topbar title="Manage Videos" subtitle={event.name} onMenuClick={onMenuClick} />
      <div className="dashboard-content">
        {/* Back button */}
        <button className="mv-back-btn" onClick={() => navigate(-1)}>
          <FiArrowLeft /> Back to Events
        </button>

        {/* Event summary header */}
        <div className="mv-event-header">
          <div className="mv-event-header__info">
            <h2 className="mv-event-header__name">{event.name}</h2>
            <p className="mv-event-header__meta">📅 {formattedDate} · {summary.totalOrders} booked {summary.totalOrders === 1 ? 'client' : 'clients'}</p>
          </div>
          <div className="mv-event-header__stats">
            <VideoStatusBadge type="COMMON" uploaded={summary.commonVideo} />
            <span className="mv-stat-pill">
              {summary.personalizedUploaded}/{summary.totalOrders} Personalized
            </span>
          </div>
        </div>

        {/* ── Common Video Section ── */}
        <div className="mv-section">
          <div className="mv-section__header">
            <h3 className="mv-section__title">
              <FiVideo className="mv-section__icon" /> Common Video
            </h3>
            <span className="mv-section__subtitle">Shared with all clients for this event</span>
          </div>

          {summary.commonVideo ? (
            <div className="mv-video-card mv-video-card--uploaded">
              <div className="mv-video-card__preview">
                <div className="mv-video-card__thumb">
                  <FiPlay className="mv-video-card__play" />
                </div>
                <div className="mv-video-card__info">
                  <VideoStatusBadge type="COMMON" uploaded={true} />
                  <p className="mv-video-card__link">{summary.commonVideo.video_link}</p>
                  <p className="mv-video-card__date">
                    Uploaded {new Date(summary.commonVideo.created_at).toLocaleDateString('en-IN', {
                      day: 'numeric', month: 'short', year: 'numeric',
                    })}
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                icon={<FiRefreshCw />}
                onClick={() => {
                  setUploadModal({ type: 'COMMON' });
                  setUploadFile(null);
                }}
              >
                Replace
              </Button>
            </div>
          ) : (
            <div className="mv-video-card mv-video-card--empty">
              <div className="mv-video-card__empty-content">
                <FiUploadCloud className="mv-video-card__empty-icon" />
                <p className="mv-video-card__empty-text">No common video uploaded yet</p>
                <p className="mv-video-card__empty-hint">Upload a video that will be shared with all booked clients</p>
              </div>
              <Button
                icon={<FiUploadCloud />}
                onClick={() => setUploadModal({ type: 'COMMON' })}
              >
                Upload Common Video
              </Button>
            </div>
          )}
        </div>

        {/* ── Personalized Videos Section ── */}
        <div className="mv-section">
          <div className="mv-section__header">
            <h3 className="mv-section__title">
              <FiUser className="mv-section__icon" /> Personalized Videos
            </h3>
            <span className="mv-section__subtitle">Individual videos for each booked client</span>
          </div>

          {summary.orders.length > 0 ? (
            <div className="mv-table-wrap">
              <table className="mv-table">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Client</th>
                    <th>Booking Status</th>
                    <th>Personalized Video</th>
                    <th>Merged Video</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.orders.map((order) => (
                    <tr key={order.id}>
                      <td className="mv-table__order">#{String(order.id).padStart(4, '0')}</td>
                      <td>
                        <div className="mv-table__client">
                          <span className="mv-table__client-avatar">
                            {order.user_name.charAt(0)}
                          </span>
                          <span className="mv-table__client-name">{order.user_name}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge status-badge--${order.status === 'confirmed' ? 'success' : order.status === 'pending' ? 'warning' : 'muted'}`}>
                          <span className="status-badge__dot" />
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                      </td>
                      <td>
                        <VideoStatusBadge type="PERSONALIZED" uploaded={order.personalizedVideo} compact />
                      </td>
                      <td>
                        <VideoStatusBadge type="MERGED" uploaded={order.mergedVideo} compact />
                      </td>
                      <td>
                        {order.personalizedVideo ? (
                          <Button
                            variant="outline"
                            size="sm"
                            icon={<FiRefreshCw />}
                            onClick={() => {
                              setUploadModal({ type: 'PERSONALIZED', orderId: order.id });
                              setUploadFile(null);
                            }}
                          >
                            Replace
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            icon={<FiUploadCloud />}
                            onClick={() => setUploadModal({ type: 'PERSONALIZED', orderId: order.id })}
                          >
                            Upload
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mv-video-card mv-video-card--empty">
              <div className="mv-video-card__empty-content">
                <span style={{ fontSize: '2rem', opacity: 0.4 }}>📋</span>
                <p className="mv-video-card__empty-text">No bookings for this event yet</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Upload Modal ── */}
      {uploadModal && (
        <div className="modal-overlay" onClick={() => { setUploadModal(null); setUploadFile(null); }}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            {/* Modal Banner */}
            <div className="modal-card__banner">
              <div className="modal-card__banner-icon">🕉</div>
              <button className="modal-card__close modal-card__close--on-banner" onClick={() => { setUploadModal(null); setUploadFile(null); }}>
                <FiX />
              </button>
            </div>

            {/* Modal Body */}
            <div className="modal-card__body">
              <h2 className="modal-card__title">
                {uploadModal.type === 'COMMON' ? 'Upload Common Video' : 'Upload Personalized Video'}
              </h2>
              <p className="modal-card__subtitle">
                {uploadModal.type === 'COMMON'
                  ? 'This video will be visible to all clients who booked this event.'
                  : `Personalized video for order #${String(uploadModal.orderId).padStart(4, '0')}`}
              </p>
              
              <form className="modal-card__form" onSubmit={handleUpload}>
                <div className="file-input-group">
                  <label htmlFor="video-file" className="file-input-label">
                    <FiUploadCloud className="file-input-icon" />
                    {uploadFile ? uploadFile.name : 'Select Video File'}
                  </label>
                  <input
                    id="video-file"
                    type="file"
                    accept="video/*"
                    onChange={(e) => setUploadFile(e.target.files[0])}
                    required
                    className="file-input-hidden"
                  />
                </div>

                <Button type="submit" fullWidth loading={uploading} size="lg" icon={<FiUploadCloud />} disabled={!uploadFile}>
                  {summary.commonVideo && uploadModal.type === 'COMMON' ? 'Replace Video' : 'Upload Video'}
                </Button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
