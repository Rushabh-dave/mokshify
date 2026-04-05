import { useState, useEffect } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import toast from 'react-hot-toast';
import Topbar from '../../components/layout/Topbar';
import StatCard from '../../components/ui/StatCard';
import EventCard from '../../components/ui/EventCard';
import VideoStatusBadge from '../../components/ui/VideoStatusBadge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { useAuth } from '../../contexts/AuthContext';
import { apiGetUserStats, apiGetUserOrders, apiGetEvents, apiCreateOrder, apiGetCommonVideo, apiGetOrderVideos } from '../../services/api';
import { FiCalendar, FiCheckCircle, FiChevronRight, FiX } from 'react-icons/fi';
import '../Dashboard.css';

export default function UserDashboard() {
  const { onMenuClick } = useOutletContext();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [availableEvents, setAvailableEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Video statuses for purchased orders
  const [commonVideoStatus, setCommonVideoStatus] = useState({});
  const [orderVideoStatus, setOrderVideoStatus] = useState({});

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [targetEvent, setTargetEvent] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    name: user?.full_name || '',
    gotra: '',
    puja_type: 'SATYANARAYANA PUJA'
  });
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [s, o, eList] = await Promise.all([
          apiGetUserStats(),
          apiGetUserOrders(),
          apiGetEvents() // generic global events listing for this marketplace
        ]);
        setStats(s);
        setOrders(o);
        setAvailableEvents(eList.filter(ev => ev.status === 'upcoming')); // Only bookable future ones

        // Fetch common video status per event that the user purchased
        const cvs = {};
        const uniqueEventIds = [...new Set(o.map((ord) => ord.event_id))];
        await Promise.all(uniqueEventIds.map(async (eid) => {
          const vid = await apiGetCommonVideo(eid);
          cvs[eid] = !!vid;
        }));
        setCommonVideoStatus(cvs);

        // Fetch personalized/merged per order
        const ovs = {};
        await Promise.all(o.map(async (ord) => {
          const vids = await apiGetOrderVideos(ord.id);
          ovs[ord.id] = {
            personalized: !!vids.personalized,
            merged: !!vids.merged,
          };
        }));
        setOrderVideoStatus(ovs);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const openBookModal = (event) => {
    setTargetEvent(event);
    setShowModal(true);
  };

  const handleBook = async (e) => {
    e.preventDefault();
    if (!targetEvent) return;
    setBookingLoading(true);

    try {
      const newOrder = await apiCreateOrder({
        event_id: targetEvent.id,
        name: bookingForm.name,
        gotra: bookingForm.gotra,
        puja_type: bookingForm.puja_type
      });

      // Success Feedback!
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        zIndex: 9999
      });
      toast.success('Congratulations! Your ceremony booking was successful. 🙏');

      // Push the new order into our internal state directly so the UI responds
      setOrders(prev => [newOrder, ...prev]);
      setShowModal(false);
      setTargetEvent(null);
      setBookingForm(prev => ({ ...prev, gotra: '' })); // reset gotra but leave name/type usually
    } catch (err) {
      console.error(err);
      toast.error('Booking failed. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading your dashboard..." />;

  const purchasedOrders = orders;

  return (
    <>
      <Topbar
        title="Dashboard"
        subtitle={`Namaste, ${user?.full_name?.split(' ')[0]} 🙏`}
        onMenuClick={onMenuClick}
      />
      <div className="dashboard-content">
        {/* Stats */}
        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
          <StatCard
            icon={<FiCalendar />}
            label="Purchased Bookings"
            value={stats?.purchasedBookings || 0}
            color="saffron"
            delay={0}
          />
          <StatCard
            icon={<FiCheckCircle />}
            label="Completed"
            value={stats?.completedBookings || 0}
            color="success"
            delay={100}
          />
        </div>

        <div className="dashboard-grid">
          {/* Marketplace Events List */}
          <div className="dashboard-section">
            <div className="dashboard-section__header">
              <h2 className="dashboard-section__title">Available Ceremonies</h2>
              <span className="dashboard-section__count">{availableEvents.length}</span>
            </div>
            <div className="dashboard-section__content">
              {availableEvents.length > 0 ? (
                availableEvents.map((event) => (
                  <EventCard
                    key={event.id}
                    event={{
                      id: event.id,
                      name: event.name,
                      description: event.description,
                      date_of_conduct: event.date_of_conduct,
                      status: event.status,
                    }}
                    actionRight={
                      <Button onClick={() => openBookModal(event)}>Book Now</Button>
                    }
                  />
                ))
              ) : (
                <div className="dashboard-section__empty">
                  <span>🕉</span>
                  <p>No available ceremonies right now. Check back later!</p>
                </div>
              )}
            </div>
          </div>

          {/* User's Actually Purchased Bookings */}
          <div className="dashboard-section">
            <div className="dashboard-section__header">
              <h2 className="dashboard-section__title">My Bookings</h2>
              <span className="dashboard-section__count">{purchasedOrders.length}</span>
            </div>
            <div className="dashboard-section__content">
              {purchasedOrders.length > 0 ? (
                purchasedOrders.map((order) => {
                  const isPast = order.status === 'completed';
                  const vidStatus = orderVideoStatus[order.id] || {};

                  return (
                    <div
                      key={order.id}
                      className={isPast ? "past-order-card past-order-card--clickable" : "user-order-card"}
                      onClick={() => navigate(`/user/orders/${order.id}`)}
                      role="button"
                      tabIndex={0}
                      style={{ cursor: 'pointer' }}
                    >
                      {isPast ? (
                        <>
                          <div className="past-order-card__info">
                            <h4 className="past-order-card__name">{order.event_name}</h4>
                            <p className="past-order-card__pandit">with {order.pandit_name}</p>
                            <p className="past-order-card__date">
                              {new Date(order.event_date).toLocaleDateString('en-IN', {
                                day: 'numeric', month: 'long', year: 'numeric',
                              })}
                            </p>
                          </div>
                          <div className="past-order-card__video-status">
                            <VideoStatusBadge type="COMMON" uploaded={commonVideoStatus[order.event_id]} compact showType />
                            <VideoStatusBadge type="PERSONALIZED" uploaded={vidStatus.personalized} compact showType />
                            {vidStatus.merged && (
                              <VideoStatusBadge type="MERGED" uploaded={vidStatus.merged} compact showType />
                            )}
                          </div>
                          <FiChevronRight className="past-order-card__arrow" />
                        </>
                      ) : (
                        <>
                          <EventCard
                            event={{
                              id: order.event_id,
                              name: order.event_name,
                              description: order.event_description || `Ceremony with ${order.pandit_name}`,
                              date_of_conduct: order.event_date,
                              status: order.status,
                            }}
                          />
                          <div className="user-order-card__footer">
                            <span className="user-order-card__pandit">with {order.pandit_name}</span>
                            <div className="user-order-card__badges">
                              <VideoStatusBadge type="COMMON" uploaded={commonVideoStatus[order.event_id]} compact showType />
                              <VideoStatusBadge type="PERSONALIZED" uploaded={vidStatus.personalized} compact showType />
                            </div>
                            <FiChevronRight className="user-order-card__arrow" />
                          </div>
                        </>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="dashboard-section__empty">
                  <span>📋</span>
                  <p>You haven't booked any ceremonies yet.</p>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Booking Modal Popup */}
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
              <h2 className="modal-card__title">Complete Your Booking</h2>
              <p className="modal-card__subtitle">Fill in your details to confirm the ceremony</p>

              {/* Event Preview Chip */}
              <div className="modal-event-preview">
                <span className="modal-event-preview__dot" />
                <div>
                  <p className="modal-event-preview__label">Booking for</p>
                  <p className="modal-event-preview__name">{targetEvent?.name}</p>
                  {targetEvent?.description && (
                    <p className="modal-event-preview__desc">{targetEvent.description}</p>
                  )}
                </div>
              </div>

              <form className="modal-card__form" onSubmit={handleBook}>
                <Input
                  id="booking-name"
                  label="Full Name"
                  placeholder="e.g. Pratham Mehta"
                  value={bookingForm.name}
                  onChange={(e) => setBookingForm(p => ({ ...p, name: e.target.value }))}
                  required
                />
                <Input
                  id="booking-gotra"
                  label="Gotra"
                  placeholder="e.g. Kashyap, Bharadwaj..."
                  value={bookingForm.gotra}
                  onChange={(e) => setBookingForm(p => ({ ...p, gotra: e.target.value }))}
                  required
                />

                <div className="input-group">
                  <label className="input-group__label" htmlFor="booking-puja-type">
                    Type of Puja <span className="input-group__required">*</span>
                  </label>
                  <div className="input-group__wrapper">
                    <select
                      id="booking-puja-type"
                      className="input-group__input input-group__select"
                      value={bookingForm.puja_type}
                      onChange={(e) => setBookingForm(p => ({ ...p, puja_type: e.target.value }))}
                      required
                    >
                      <option value="SATYANARAYANA PUJA">🙏 Satyanarayana Puja</option>
                      <option value="VISHNU PUJAN">🪷 Vishnu Pujan</option>
                      <option value="SANKALP">✨ Sankalp</option>
                    </select>
                  </div>
                </div>

                <Button type="submit" fullWidth loading={bookingLoading} size="lg">
                  Confirm Booking
                </Button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
