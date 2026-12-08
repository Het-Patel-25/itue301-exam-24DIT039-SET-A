import { MapPin, Package, Scale, Truck, XCircle, Zap } from 'lucide-react';

const STATUS_CONFIG = {
  booked: { label: 'Booked', className: 'status-booked' },
  'in-transit': { label: 'In Transit', className: 'status-in-transit' },
  'out-for-delivery': {
    label: 'Out for Delivery',
    className: 'status-out-for-delivery',
  },
  delivered: { label: 'Delivered', className: 'status-delivered' },
  cancelled: { label: 'Cancelled', className: 'status-cancelled' },
};

export default function ParcelCard({
  trackingId,
  parcelId,
  originHubId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const statusInfo = STATUS_CONFIG[status] || {
    label: status,
    className: 'status-cancelled',
  };
  const isExpress = serviceType === 'express';
  const isBooked = status === 'booked';
  const originHubName =
    originHubId && typeof originHubId === 'object' ? originHubId.name : '';

  return (
    <article className="card parcel-card">
      <div className="parcel-card-header">
        <div className="parcel-tracking-group">
          <span className="parcel-tracking-label">Tracking ID</span>
          <span className="parcel-tracking-id">{trackingId}</span>
        </div>

        <div className="parcel-badges">
          {isExpress && (
            <span className="express-badge">
              <Zap size={12} />
              EXPRESS
            </span>
          )}
          <span className={`status-badge ${statusInfo.className}`}>
            <span className="status-dot" />
            {statusInfo.label}
          </span>
        </div>
      </div>

      <div className="parcel-details-grid">
        {originHubName && (
          <div className="parcel-detail-item">
            <span className="parcel-detail-label">Origin Hub</span>
            <span className="parcel-detail-value">{originHubName}</span>
          </div>
        )}
        <div className="parcel-detail-item">
          <span className="parcel-detail-label">
            <MapPin size={13} />
            Destination
          </span>
          <span className="parcel-detail-value">{destinationCity}</span>
        </div>

        <div className="parcel-detail-item">
          <span className="parcel-detail-label">
            <Scale size={13} />
            Weight
          </span>
          <span className="parcel-detail-value">{weightKg} kg</span>
        </div>

        <div className="parcel-detail-item">
          <span className="parcel-detail-label">
            <Truck size={13} />
            Service Type
          </span>
          <span
            className="parcel-detail-value"
            style={{ textTransform: 'capitalize' }}
          >
            {serviceType}
          </span>
        </div>

        <div className="parcel-detail-item">
          <span className="parcel-detail-label">
            <Package size={13} />
            Status
          </span>
          <span className="parcel-detail-value">{statusInfo.label}</span>
        </div>
      </div>

      <div className="parcel-card-footer">
        <div>
          <div className="parcel-charge-label">Total Charge</div>
          <div className="parcel-charge-value">₹{charge}</div>
        </div>

        {isBooked && (
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => onCancel?.(parcelId)}
          >
            <XCircle size={15} />
            <span>Cancel</span>
          </button>
        )}
      </div>
    </article>
  );
}
