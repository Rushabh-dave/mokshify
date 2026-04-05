import { useState, useEffect } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import Topbar from '../../components/layout/Topbar';
import OrderTable from '../../components/ui/OrderTable';
import VideoStatusBadge from '../../components/ui/VideoStatusBadge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import { apiGetPanditOrders, apiGetCommonVideo, apiGetOrderVideos } from '../../services/api';
import { FiVideo } from 'react-icons/fi';
import '../Dashboard.css';

export default function PanditOrders() {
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
        const data = await apiGetPanditOrders();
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

        // Fetch personalized video per order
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
      <Topbar title="Orders" subtitle="Manage booking requests" onMenuClick={onMenuClick} />
      <div className="dashboard-content">
        <div className="filter-tabs">
          {['all', 'pending', 'confirmed', 'completed'].map((f) => (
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
          <div className="pandit-orders-list">
            {filteredOrders.map((order) => {
              const vidStatus = orderVideoStatus[order.id] || {};
              return (
                <div key={order.id} className="pandit-order-row">
                  <div className="pandit-order-row__main">
                    <span className="pandit-order-row__id">
                      #{String(order.id).padStart(4, '0')}
                    </span>
                    <div className="pandit-order-row__info">
                      <span className="pandit-order-row__name">{order.user_name}</span>
                      <span className="pandit-order-row__event">{order.event_name}</span>
                    </div>
                    <span className="pandit-order-row__date">
                      {new Date(order.event_date || order.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                    <span
                      className={`status-badge status-badge--${
                        order.status === 'confirmed'
                          ? 'success'
                          : order.status === 'pending'
                          ? 'warning'
                          : 'muted'
                      }`}
                    >
                      <span className="status-badge__dot" />
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                  </div>
                  <div className="pandit-order-row__videos">
                    <VideoStatusBadge type="COMMON" uploaded={commonVideoStatus[order.event_id]} compact showType />
                    <VideoStatusBadge type="PERSONALIZED" uploaded={vidStatus.personalized} compact showType />
                    {vidStatus.merged && (
                      <VideoStatusBadge type="MERGED" uploaded={vidStatus.merged} compact showType />
                    )}
                    <button
                      className="event-card-video-btn event-card-video-btn--sm"
                      onClick={() => navigate(`/pandit/events/${order.event_id}/videos`)}
                    >
                      <FiVideo /> Manage Videos
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon="📋"
            title="No orders found"
            description={`No ${filter === 'all' ? '' : filter + ' '}orders to display.`}
          />
        )}
      </div>
    </>
  );
}
