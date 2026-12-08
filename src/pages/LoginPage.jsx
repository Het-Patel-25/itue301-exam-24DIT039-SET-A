import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../api';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [fieldErrors, setFieldErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [registerMessage, setRegisterMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    const errors = {};
    const trimmedEmail = email.trim();

    if (isRegistering && !name.trim()) {
      errors.name = 'Name is required.';
    }

    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      if (isRegistering) {
        const response = await fetch(`${API_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password, phone }),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.message || 'Unable to create account. Please try again.');
        }

        setRegisterMessage('Account created. Please sign in.');
        setIsRegistering(false);
        setPassword('');
      } else {
        const response = await fetch(`${API_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.message || 'Unable to sign in. Please try again.');
        }

        login(data, rememberMe);
        navigate(data.customer.role === 'agent' ? '/agent' : '/my-parcels', {
          replace: true,
        });
      }
    } catch (err) {
      setAuthError(
        err instanceof TypeError
          ? 'Unable to reach the API. Check VITE_API_URL and confirm the server is running.'
          : err.message || 'Unable to sign in. Please try again.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <section className="login-hero">
        <div className="login-hero-brand">
          <div className="login-hero-logo">
            <Truck size={22} color="#FFFFFF" />
          </div>
          <span className="login-hero-title">SwiftParcel</span>
        </div>

        <div className="login-hero-content">
          <div className="login-hero-pill">
            <ShieldCheck size={14} />
            <span>Enterprise Courier &amp; Dispatch Network</span>
          </div>

          <h1 className="login-hero-heading">
            Book, price &amp; track every parcel with precision.
          </h1>

          <p className="login-hero-subtitle">
            Streamlined hub-to-door logistics with instant rate estimates,
            express dispatch priority, and real-time shipment visibility.
          </p>

          <div className="login-illustration-card">
            <svg
              viewBox="0 0 460 190"
              width="100%"
              style={{ height: 'auto' }}
              role="img"
              aria-label="SwiftParcel courier logistics route illustration"
            >
              <defs>
                <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#14B8A6" />
                  <stop offset="100%" stopColor="#2563EB" />
                </linearGradient>
              </defs>
              {/* Route path */}
              <path
                d="M46 125 C 125 55, 225 155, 310 85 S 395 60, 418 78"
                fill="none"
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="4"
                strokeDasharray="6 6"
              />
              <path
                d="M46 125 C 125 55, 225 155, 310 85"
                fill="none"
                stroke="url(#routeGrad)"
                strokeWidth="4"
                strokeLinecap="round"
              />
              {/* Origin Hub Node */}
              <circle cx="46" cy="125" r="14" fill="#14B8A6" fillOpacity="0.22" />
              <circle cx="46" cy="125" r="7" fill="#14B8A6" />
              <text x="26" y="158" fill="#CBD5E1" fontSize="11" fontWeight="600">
                Origin Hub
              </text>

              {/* Transit Parcel Card */}
              <g transform="translate(155, 40)">
                <rect
                  width="136"
                  height="68"
                  rx="12"
                  fill="#0F2340"
                  stroke="rgba(255,255,255,0.22)"
                />
                <rect x="14" y="14" width="28" height="28" rx="7" fill="#2563EB" />
                <path
                  d="M21 24 L28 20 L35 24 L35 32 L28 36 L21 32 Z"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="1.6"
                />
                <text x="52" y="26" fill="#FFFFFF" fontSize="11" fontWeight="700">
                  SP-2026-1001
                </text>
                <text x="52" y="42" fill="#5EEAD4" fontSize="10" fontWeight="600">
                  EXPRESS · 2.0 kg
                </text>
                <rect x="14" y="50" width="108" height="6" rx="3" fill="rgba(255,255,255,0.12)" />
                <rect x="14" y="50" width="76" height="6" rx="3" fill="#14B8A6" />
              </g>

              {/* Transit Checkpoint */}
              <circle cx="310" cy="85" r="13" fill="#2563EB" fillOpacity="0.28" />
              <circle cx="310" cy="85" r="6" fill="#60A5FA" />
              <text x="288" y="116" fill="#CBD5E1" fontSize="11" fontWeight="600">
                In Transit
              </text>

              {/* Destination Node */}
              <circle cx="418" cy="78" r="14" fill="#FFFFFF" fillOpacity="0.16" />
              <circle cx="418" cy="78" r="6" fill="#FFFFFF" />
              <text x="384" y="108" fill="#CBD5E1" fontSize="11" fontWeight="600">
                Destination
              </text>
            </svg>
          </div>
        </div>

        <div className="login-hero-stats">
          <div>
            <div className="login-stat-value">99.4%</div>
            <div className="login-stat-label">On-time dispatch</div>
          </div>
          <div>
            <div className="login-stat-value">42+</div>
            <div className="login-stat-label">Regional hubs</div>
          </div>
          <div>
            <div className="login-stat-value">1.5x</div>
            <div className="login-stat-label">Express priority</div>
          </div>
        </div>
      </section>

      <section className="login-form-panel">
        <div className="card login-card">
          <div className="login-card-header">
            <h2 className="login-card-title">
              {isRegistering ? 'Create your SwiftParcel account' : 'Sign in to SwiftParcel'}
            </h2>
            <p className="login-card-subtitle">
              {isRegistering
                ? 'Register as a customer to book and track parcels'
                : 'Access parcel booking and live shipment tracking'}
            </p>
          </div>

          {registerMessage && (
            <div className="alert alert-success" role="status" style={{ marginBottom: '18px' }}>
              {registerMessage}
            </div>
          )}

          {authError && (
            <div className="alert alert-error" role="alert" style={{ marginBottom: '18px' }}>
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>{authError}</span>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            noValidate
            style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}
          >
            {isRegistering && (
              <>
                <div className="form-group">
                  <label htmlFor="name" className="form-label">Full Name</label>
                  <input
                    id="name"
                    type="text"
                    autoComplete="name"
                    className={`form-input ${fieldErrors.name ? 'is-invalid' : ''}`}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                  />
                  {fieldErrors.name && <span className="form-error">{fieldErrors.name}</span>}
                </div>
                <div className="form-group">
                  <label htmlFor="phone" className="form-label">Phone (optional)</label>
                  <input
                    id="phone"
                    type="tel"
                    autoComplete="tel"
                    className="form-input"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                  />
                </div>
              </>
            )}
            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email Address
              </label>
              <div className="input-wrapper">
                <span className="input-icon">
                  <Mail size={17} />
                </span>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@company.com"
                  className={`form-input has-icon ${fieldErrors.email ? 'is-invalid' : ''}`}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: '' }));
                    }
                  }}
                />
              </div>
              {fieldErrors.email && (
                <span className="form-error">{fieldErrors.email}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <div className="input-wrapper">
                <span className="input-icon">
                  <Lock size={17} />
                </span>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  className={`form-input has-icon has-action ${fieldErrors.password ? 'is-invalid' : ''}`}
                  value={password}
                  autoComplete={isRegistering ? 'new-password' : 'current-password'}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: '' }));
                    }
                  }}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {fieldErrors.password && (
                <span className="form-error">{fieldErrors.password}</span>
              )}
            </div>

            {!isRegistering && (
              <div className="login-options-row">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    className="checkbox-input"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Remember me</span>
                </label>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading}
              style={{ width: '100%', height: '46px' }}
            >
              {isLoading ? (
                <>
                  <Loader2 size={18} className="spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>{isRegistering ? 'Create Account' : 'Login'}</span>
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          <button
            type="button"
            className="btn btn-outline"
            style={{ width: '100%', marginTop: '14px' }}
            onClick={() => {
              setIsRegistering((current) => !current);
              setAuthError('');
              setRegisterMessage('');
              setFieldErrors({});
            }}
          >
            {isRegistering ? 'Back to sign in' : 'Create an account'}
          </button>

          <div className="demo-hint">
            New customers can create an account here. Agent accounts are provisioned by the server.
          </div>
        </div>
      </section>
    </div>
  );
}
