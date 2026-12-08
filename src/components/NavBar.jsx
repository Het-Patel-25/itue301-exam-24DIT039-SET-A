import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LogOut,
  Menu,
  Package,
  PlusCircle,
  Truck,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, role, token, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const displayName = customer?.name || 'Guest User';
  const displayInitial = displayName.charAt(0).toUpperCase();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link
          to={token ? '/my-parcels' : '/'}
          className="navbar-brand"
          onClick={() => setMobileMenuOpen(false)}
        >
          <span className="navbar-brand-icon">
            <Truck size={20} />
          </span>
          <span>SwiftParcel</span>
        </Link>

        <nav className="navbar-links" aria-label="Main navigation">
          <Link
            to="/book"
            className={`navbar-link ${location.pathname === '/book' ? 'active' : ''}`}
          >
            <PlusCircle size={17} />
            <span>Book Parcel</span>
          </Link>
          <Link
            to="/my-parcels"
            className={`navbar-link ${location.pathname === '/my-parcels' ? 'active' : ''}`}
          >
            <Package size={17} />
            <span>My Parcels</span>
          </Link>
        </nav>

        <div className="navbar-right">
          <div className="navbar-profile" title={customer?.email || 'Profile'}>
            <div className="navbar-avatar">
              {customer ? displayInitial : <User size={14} />}
            </div>
            <div className="navbar-profile-info">
              <span className="navbar-profile-name">
                {customer ? displayName : 'Profile'}
              </span>
              <span className="navbar-profile-role">
                {role || 'customer'}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="navbar-logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>

        <button
          type="button"
          className="navbar-mobile-toggle"
          aria-label="Toggle navigation menu"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="navbar-mobile-drawer">
          <Link
            to="/book"
            className={`navbar-link ${location.pathname === '/book' ? 'active' : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <PlusCircle size={17} />
            <span>Book Parcel</span>
          </Link>
          <Link
            to="/my-parcels"
            className={`navbar-link ${location.pathname === '/my-parcels' ? 'active' : ''}`}
            onClick={() => setMobileMenuOpen(false)}
          >
            <Package size={17} />
            <span>My Parcels</span>
          </Link>
          <div
            className="navbar-profile"
            style={{ justifyContent: 'space-between', borderRadius: '8px' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div className="navbar-avatar">{displayInitial}</div>
              <div className="navbar-profile-info">
                <span className="navbar-profile-name">{displayName}</span>
                <span className="navbar-profile-role">
                  {customer?.email || role || 'customer'}
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            className="navbar-logout-btn"
            style={{ justifyContent: 'center' }}
            onClick={handleLogout}
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      )}
    </header>
  );
}
