import { useState, useEffect } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import Topbar from '../../components/layout/Topbar';
import StatCard from '../../components/ui/StatCard';
import EventCard from '../../components/ui/EventCard';
import VideoStatusBadge from '../../components/ui/VideoStatusBadge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import {
  apiGetPanditStats,
  apiGetEvents,
  apiGetPanditOrders,
  apiGetCommonVideo,
  apiGetOrderVideos,
} from '../../services/api';
import { FiShoppingBag, FiCalendar, FiCheckCircle, FiVideo } from 'react-icons/fi';
import '../Dashboard.css';

export default function PanditDashboard() {
  const { onMenuClick } = useOutletContext();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  // Video statuses
  const [commonVideoStatus, setCommonVideoStatus] = useState({});
  const [orderVideoStatus, setOrderVideoStatus] = useState({});

  useEffect(() => {
    const loadData = async () => {
      try {
        const [s, e, o] = await Promise.all([
          apiGetPanditStats(),
          apiGetEvents(),
          apiGetPanditOrders(),
        ]);
        setStats(s);
        setEvents(e);
        setOrders(o);

        // Fetch common video status per event
        const cvs = {};
        const uniqueEventIds = [...new Set(e.map((ev) => ev.id))];
        await Promise.all(uniqueEventIds.map(async (eid) => {
          const vid = await apiGetCommonVideo(eid);
          cvs[eid] = !!vid;
        }));
        setCommonVideoStatus(cvs);

        // Fetch personalized video status per order
        const ovs = {};
        await Promise.all(o.slice(0, 5).map(async (ord) => {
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

  if (loading) return <LoadingSpinner text="Loading dashboard..." />;

  const upcomingEvents = events.filter((e) => e.status === 'upcoming');
  const recentOrders = orders.slice(0, 5);

  return (
    <>
      <Topbar title="Dashboard" subtitle="Welcome back, Panditji 🙏" onMenuClick={onMenuClick} />
      <div className="dashboard-content">
        {/* Stats Grid */}
        <div className="stats-grid">
          <StatCard
            icon={<FiShoppingBag />}
            label="Total Orders"
            value={stats?.totalOrders || 0}
            color="saffron"
            delay={0}
          />
          <StatCard
            icon={<FiCalendar />}
            label="Upcoming Events"
            value={stats?.upcomingEvents || 0}
            color="info"
            delay={100}
          />
          <StatCard
            icon={<FiCheckCircle />}
            label="Completed"
            value={stats?.completedEvents || 0}
            color="success"
            delay={200}
          />
        </div>

        {/* Two column layout */}
        <div className="dashboard-grid">
          {/* Upcoming Events */}
          <div className="dashboard-section">
            <div className="dashboard-section__header">
              <h2 className="dashboard-section__title">Upcoming Events</h2>
              <span className="dashboard-section__count">{upcomingEvents.length}</span>
            </div>
            <div className="dashboard-section__content">
              {upcomingEvents.length > 0 ? (
                upcomingEvents.map((event) => (
                  <div key={event.id} className="event-card-wrapper">
                    <EventCard event={event} />
                    <div className="event-card-video-footer">
                      <VideoStatusBadge type="COMMON" uploaded={commonVideoStatus[event.id]} compact showType />
                      <button
                        className="event-card-video-btn"
                        onClick={() => navigate(`/pandit/events/${event.id}/videos`)}
                      >
                        <FiVideo /> Manage Videos
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="dashboard-section__empty">
                  <span>📅</span>
                  <p>No upcoming events</p>
                </div>
              )}
            </div>
          </div>

          {/* Recent Orders with Video Status */}
          <div className="dashboard-section">
            <div className="dashboard-section__header">
              <h2 className="dashboard-section__title">Recent Orders</h2>
              <span className="dashboard-section__count">{recentOrders.length}</span>
            </div>
            <div className="pandit-orders-list">
              {recentOrders.map((order) => {
                const vidStatus = orderVideoStatus[order.id] || {};
                return (
                  <div key={order.id} className="pandit-order-row">
                    <div className="pandit-order-row__main">
                      <span className="pandit-order-row__id">#{String(order.id).padStart(4, '0')}</span>
                      <div className="pandit-order-row__info">
                        <span className="pandit-order-row__name">{order.user_name}</span>
                        <span className="pandit-order-row__event">{order.event_name}</span>
                      </div>
                      <span className={`status-badge status-badge--${order.status === 'confirmed' ? 'success' : order.status === 'pending' ? 'warning' : 'muted'}`}>
                        <span className="status-badge__dot" />
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                    </div>
                    <div className="pandit-order-row__videos">
                      <VideoStatusBadge type="COMMON" uploaded={commonVideoStatus[order.event_id]} compact showType />
                      <VideoStatusBadge type="PERSONALIZED" uploaded={vidStatus.personalized} compact showType />
                      <button
                        className="event-card-video-btn event-card-video-btn--sm"
                        onClick={() => navigate(`/pandit/events/${order.event_id}/videos`)}
                      >
                        <FiVideo /> Manage
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
