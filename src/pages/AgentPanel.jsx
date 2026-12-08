import { Link, Navigate } from 'react-router-dom';
import { ClipboardList, ShieldAlert } from 'lucide-react';
import NavBar from '../components/NavBar';
import { useAuth } from '../context/AuthContext';

export default function AgentPanel() {
  const { role } = useAuth();
  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  return (
    <div className="app-shell">
      <NavBar />

      <main className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Agent Operations Panel</h1>
            <p className="page-subtitle">
              Hub dispatch &amp; parcel status management workspace
            </p>
          </div>
          <Link to="/my-parcels" className="btn btn-outline">
            Back to My Parcels
          </Link>
        </div>

        <section
          className="card"
          style={{
            padding: '44px 28px',
            textAlign: 'center',
            maxWidth: '640px',
            margin: '16px auto 0',
          }}
        >
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '14px',
              backgroundColor: '#EFF6FF',
              color: '#2563EB',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '16px',
            }}
          >
            <ClipboardList size={28} />
          </div>

          <h2
            style={{
              margin: '0 0 8px',
              color: 'var(--sp-navy)',
              fontSize: '1.3rem',
            }}
          >
            Status update tools
          </h2>

          <p
            style={{
              margin: '0 0 20px',
              color: 'var(--sp-text-secondary)',
              fontSize: '0.95rem',
            }}
          >
            Agent status updates will be available here.
          </p>

          <div
            className="alert alert-info"
            style={{ textAlign: 'left', justifyContent: 'center' }}
          >
            <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>
              You are signed in with agent access. Parcel status tools are not
              part of this task.
            </span>
          </div>
        </section>
      </main>
    </div>
  );
}
