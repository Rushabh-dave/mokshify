import { useState, useEffect } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import Topbar from '../../components/layout/Topbar';
import VideoStatusBadge from '../../components/ui/VideoStatusBadge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import { apiGetUserOrders, apiGetCommonVideo, apiGetOrderVideos } from '../../services/api';
import { FiChevronRight, FiCalendar } from 'react-icons/fi';
import '../Dashboard.css';

export default function UserOrders() {
  const { onMenuClick } = useOutletContext();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  // Video statuses
  const [commonVideoStatus, setCommonVideoStatus] = useState({});
  const [orderVideoStatus, setOrderVideoStatus] = useState({});

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await apiGetUserOrders();
        setOrders(data);

        // Fetch common video per event
        const cvs = {};
        const uniqueEventIds = [...new Set(data.map((o) => o.event_id))];
        await Promise.all(
          uniqueEventIds.map(async (eid) => {
            const vid = await apiGetCommonVideo(eid);
            cvs[eid] = !!vid;
          })
        );
        setCommonVideoStatus(cvs);

        // Fetch personalized / merged per order
        const ovs = {};
        await Promise.all(
          data.map(async (ord) => {
            const vids = await apiGetOrderVideos(ord.id);
            ovs[ord.id] = {
              personalized: !!vids.personalized,
              merged: !!vids.merged,
            };
          })
        );
        setOrderVideoStatus(ovs);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const filteredOrders =
    filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  if (loading) return <LoadingSpinner text="Loading orders..." />;

  return (
    <>
      <Topbar title="My Orders" subtitle="Your ceremony bookings" onMenuClick={onMenuClick} />
      <div className="dashboard-content">
        <div className="filter-tabs">
          {['all', 'confirmed', 'completed'].map((f) => (
            <button
              key={f}
              className={`filter-tab ${filter === f ? 'filter-tab--active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {filteredOrders.length > 0 ? (
          <div className="dashboard-section__content">
            {filteredOrders.map((order) => {
              const vidStatus = orderVideoStatus[order.id] || {};
              const eventDate = new Date(order.event_date || order.created_at);
              return (
                <div
                  key={order.id}
                  className="past-order-card past-order-card--clickable"
                  onClick={() => navigate(`/user/orders/${order.id}`)}
                  role="button"
                  tabIndex={0}
                >
                  <div className="past-order-card__info">
                    <h4 className="past-order-card__name">{order.event_name}</h4>
                    <p className="past-order-card__pandit">with {order.pandit_name}</p>
                    <p className="past-order-card__date">
                      <FiCalendar style={{ verticalAlign: 'middle', marginRight: '4px', fontSize: '0.75rem' }} />
                      {eventDate.toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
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
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon="📋"
            title="No orders yet"
            description="Your ceremony bookings will appear here."
          />
        )}
      </div>
    </>
  );
}
