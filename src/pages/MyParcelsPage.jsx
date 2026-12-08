import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Package,
  Plus,
  Truck,
} from 'lucide-react';
import NavBar from '../components/NavBar';
import ParcelCard from '../components/ParcelCard';
import { API_URL } from '../api';
import { useAuth } from '../context/AuthContext';

const STATUS_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'booked', label: 'Booked' },
  { key: 'in-transit', label: 'In Transit' },
  { key: 'out-for-delivery', label: 'Out for Delivery' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelError, setCancelError] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadParcels() {
      try {
        const response = await fetch(`${API_URL}/parcels/my`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        const data = await response.json().catch(() => ({}));

        if (response.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        if (!response.ok) {
          throw new Error(data.message || 'Parcel request failed.');
        }
        setParcels(data.parcels);
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadParcels();
    return () => controller.abort();
  }, [token, logout, navigate]);

  const handleCancel = async (parcelId) => {
    setCancelError('');
    try {
      const response = await fetch(`${API_URL}/parcels/${parcelId}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json().catch(() => ({}));

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      if (!response.ok) {
        throw new Error(data.message || 'Unable to cancel this parcel.');
      }

      setParcels((current) =>
        current.map((parcel) =>
          parcel._id === parcelId
            ? { ...parcel, ...data.parcel, originHubId: parcel.originHubId }
            : parcel,
        ),
      );
      setStatusMessage(`Parcel ${data.parcel.trackingId} has been cancelled.`);
    } catch (requestError) {
      setCancelError(requestError.message || 'Unable to cancel this parcel.');
    }
  };

  const filteredParcels =
    activeFilter === 'all'
      ? parcels
      : parcels.filter((parcel) => parcel.status === activeFilter);

  const bookedCount = parcels.filter((p) => p.status === 'booked').length;
  const activeTransitCount = parcels.filter(
    (p) => p.status === 'in-transit' || p.status === 'out-for-delivery',
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;

  return (
    <div className="app-shell">
      <NavBar />

      <main className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">My Parcels</h1>
            <p className="page-subtitle">
              Monitor shipment statuses, express dispatches, and charges.
            </p>
          </div>
          <Link to="/book" className="btn btn-primary">
            <Plus size={17} />
            <span>Book New Parcel</span>
          </Link>
        </div>

        <section className="stats-grid" aria-label="Shipment summary">
          <div className="card stat-card">
            <div>
              <div className="stat-label">Total Parcels</div>
              <div className="stat-value">{parcels.length}</div>
            </div>
            <div
              className="stat-icon-box"
              style={{ backgroundColor: '#EFF6FF', color: '#2563EB' }}
            >
              <Package size={20} />
            </div>
          </div>

          <div className="card stat-card">
            <div>
              <div className="stat-label">Booked</div>
              <div className="stat-value">{bookedCount}</div>
            </div>
            <div
              className="stat-icon-box"
              style={{ backgroundColor: '#DBEAFE', color: '#1D4ED8' }}
            >
              <Clock size={20} />
            </div>
          </div>

          <div className="card stat-card">
            <div>
              <div className="stat-label">In Transit</div>
              <div className="stat-value">{activeTransitCount}</div>
            </div>
            <div
              className="stat-icon-box"
              style={{ backgroundColor: '#FFEDD5', color: '#EA580C' }}
            >
              <Truck size={20} />
            </div>
          </div>

          <div className="card stat-card">
            <div>
              <div className="stat-label">Delivered</div>
              <div className="stat-value">{deliveredCount}</div>
            </div>
            <div
              className="stat-icon-box"
              style={{ backgroundColor: '#DCFCE7', color: '#16A34A' }}
            >
              <CheckCircle2 size={20} />
            </div>
          </div>
        </section>

        {statusMessage && (
          <div
            className="alert alert-info"
            role="status"
            style={{ marginBottom: '18px', justifyContent: 'space-between' }}
          >
            <span>{statusMessage}</span>
            <button
              type="button"
              onClick={() => setStatusMessage('')}
              style={{
                background: 'none',
                border: 'none',
                color: 'inherit',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="form-group" style={{ maxWidth: '260px', marginBottom: '18px' }}>
          <label htmlFor="statusFilter" className="form-label">Status filter</label>
          <select
            id="statusFilter"
            className="form-select"
            value={activeFilter}
            onChange={(event) => setActiveFilter(event.target.value)}
          >
            {STATUS_FILTERS.map((filter) => (
              <option key={filter.key} value={filter.key}>{filter.label}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="card" role="status" style={{ padding: '24px' }}>
            Loading parcels…
          </div>
        ) : error ? (
          <div className="alert alert-error" role="alert">{error}</div>
        ) : cancelError ? (
          <div className="alert alert-error" role="alert">{cancelError}</div>
        ) : filteredParcels.length === 0 ? (
          <div
            className="card"
            style={{ padding: '40px 24px', textAlign: 'center' }}
          >
            <p style={{ margin: 0, color: 'var(--sp-text-muted)' }}>
              No parcels match the selected status filter.
            </p>
          </div>
        ) : (
          <section className="parcels-grid" aria-label="Parcel shipments">
            {filteredParcels.map((parcel) => (
              <ParcelCard
                key={parcel.trackingId}
                trackingId={parcel.trackingId}
                parcelId={parcel._id}
                originHubId={parcel.originHubId}
                destinationCity={parcel.destinationCity}
                weightKg={parcel.weightKg}
                serviceType={parcel.serviceType}
                status={parcel.status}
                charge={parcel.charge}
                onCancel={handleCancel}
              />
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
