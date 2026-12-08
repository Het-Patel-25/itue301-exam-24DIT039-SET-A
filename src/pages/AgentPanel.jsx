import { Link } from 'react-router-dom';
import { ClipboardList, ShieldAlert } from 'lucide-react';
import NavBar from '../components/NavBar';

export default function AgentPanel() {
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
            Agent Panel Placeholder (Task 1)
          </h2>

          <p
            style={{
              margin: '0 0 20px',
              color: 'var(--sp-text-secondary)',
              fontSize: '0.95rem',
            }}
          >
            This route is reserved for courier hub agents to update transit
            milestones and assign delivery runs in Task 2.
          </p>

          <div
            className="alert alert-info"
            style={{ textAlign: 'left', justifyContent: 'center' }}
          >
            <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>
              Task 1 scope includes the customer login, booking calculator, and
              parcel tracking UI only.
            </span>
          </div>
        </section>
      </main>
    </div>
  );
}
