import { useState, useEffect } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import Topbar from '../../components/layout/Topbar';
import EventCard from '../../components/ui/EventCard';
import VideoStatusBadge from '../../components/ui/VideoStatusBadge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import { apiGetEvents, apiCreateEvent, apiGetCommonVideo } from '../../services/api';
import { FiPlus, FiX, FiVideo, FiUploadCloud } from 'react-icons/fi';
import '../Dashboard.css';

export default function PanditEvents() {
  const { onMenuClick } = useOutletContext();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [newEvent, setNewEvent] = useState({
    name: '', description: '', date_of_conduct: '',
  });
  const [creating, setCreating] = useState(false);
  // Video status per event { eventId: boolean }
  const [commonVideoStatus, setCommonVideoStatus] = useState({});

  useEffect(() => {
    const load = async () => {
      try {
        const data = await apiGetEvents();
        setEvents(data);
        // Fetch common video status for each event
        const statuses = {};
        await Promise.all(data.map(async (ev) => {
          const vid = await apiGetCommonVideo(ev.id);
          statuses[ev.id] = !!vid;
        }));
        setCommonVideoStatus(statuses);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filteredEvents = filter === 'all'
    ? events
    : events.filter((e) => e.status === filter);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const created = await apiCreateEvent({
        ...newEvent,
        date_of_conduct: new Date(newEvent.date_of_conduct).toISOString(),
      });
      setEvents((prev) => [created, ...prev]);
      setCommonVideoStatus((prev) => ({ ...prev, [created.id]: false }));
      setShowModal(false);
      setNewEvent({ name: '', description: '', date_of_conduct: '' });
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading events..." />;

  return (
    <>
      <Topbar title="Events" subtitle="Manage your ceremonies" onMenuClick={onMenuClick} />
      <div className="dashboard-content">
        <div className="page-header">
          <div className="filter-tabs">
            {['all', 'upcoming', 'completed'].map((f) => (
              <button
                key={f}
                className={`filter-tab ${filter === f ? 'filter-tab--active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
          <Button icon={<FiPlus />} onClick={() => setShowModal(true)}>
            Add Event
          </Button>
        </div>

        {filteredEvents.length > 0 ? (
          <div className="events-grid">
            {filteredEvents.map((event) => (
              <div key={event.id} className="event-card-wrapper">
                <EventCard event={event} />
                {/* Video status + manage action */}
                <div className="event-card-video-footer">
                  <VideoStatusBadge
                    type="COMMON"
                    uploaded={commonVideoStatus[event.id]}
                    compact
                    showType
                  />
                  {commonVideoStatus[event.id] ? (
                    <button
                      className="event-card-video-btn"
                      onClick={() => navigate(`/pandit/events/${event.id}/videos`)}
                    >
                      <FiVideo /> Manage Videos
                    </button>
                  ) : (
                    <button
                      className="event-card-video-btn event-card-video-btn--primary"
                      onClick={() => navigate(`/pandit/events/${event.id}/videos`)}
                    >
                      <FiUploadCloud /> Upload Common Video
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon="📅"
            title="No events found"
            description={filter === 'all' ? "You haven't created any events yet." : `No ${filter} events.`}
            action={
              <Button icon={<FiPlus />} onClick={() => setShowModal(true)}>
                Create Your First Event
              </Button>
            }
          />
        )}

        {/* Add Event Modal */}
        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
              {/* Modal Banner */}
              <div className="modal-card__banner">
                <div className="modal-card__banner-icon">🕉</div>
                <button className="modal-card__close modal-card__close--on-banner" onClick={() => setShowModal(false)}>
                  <FiX />
                </button>
              </div>

              {/* Modal Body */}
              <div className="modal-card__body">
                <h2 className="modal-card__title">Create New Event</h2>
                <p className="modal-card__subtitle">Add a new ceremonial event to your schedule</p>

                <form className="modal-card__form" onSubmit={handleCreate}>
                  <Input
                    id="event-name"
                    label="Event Name"
                    placeholder="e.g. Satyanarayan Puja"
                    value={newEvent.name}
                    onChange={(e) => setNewEvent((p) => ({ ...p, name: e.target.value }))}
                    required
                  />
                  <Textarea
                    id="event-description"
                    label="Description"
                    placeholder="Describe the ceremony..."
                    value={newEvent.description}
                    onChange={(e) => setNewEvent((p) => ({ ...p, description: e.target.value }))}
                    rows={3}
                    required
                  />
                  <Input
                    id="event-date"
                    label="Date & Time"
                    type="datetime-local"
                    value={newEvent.date_of_conduct}
                    onChange={(e) => setNewEvent((p) => ({ ...p, date_of_conduct: e.target.value }))}
                    required
                  />
                  <Button type="submit" fullWidth loading={creating} size="lg">
                    Publish Event
                  </Button>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
