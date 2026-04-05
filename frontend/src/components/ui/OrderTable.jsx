import './OrderTable.css';
import StatusBadge from './StatusBadge';

export default function OrderTable({ orders, role = 'pandit', onRowClick }) {
  if (!orders || orders.length === 0) {
    return null;
  }

  return (
    <div className="order-table-wrapper">
      <table className="order-table">
        <thead>
          <tr>
            <th>Order #</th>
            {role === 'pandit' && <th>Client</th>}
            {role === 'user' && <th>Pandit</th>}
            <th>Event</th>
            <th>Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => {
            const date = new Date(order.event_date || order.created_at);
            return (
              <tr
                key={order.id}
                onClick={() => onRowClick?.(order)}
                className={onRowClick ? 'order-table__row--clickable' : ''}
              >
                <td className="order-table__id">#{String(order.id).padStart(4, '0')}</td>
                {role === 'pandit' && <td>{order.user_name}</td>}
                {role === 'user' && <td>{order.pandit_name}</td>}
                <td className="order-table__event">{order.event_name}</td>
                <td className="order-table__date">
                  {date.toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </td>
                <td>
                  <StatusBadge status={order.status} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
