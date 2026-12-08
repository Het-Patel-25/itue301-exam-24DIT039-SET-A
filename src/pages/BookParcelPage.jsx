import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Calculator,
  CheckCircle2,
  MapPin,
  PackageCheck,
  Scale,
  Zap,
} from 'lucide-react';
import NavBar from '../components/NavBar';

const ORIGIN_HUBS = [
  'Ahmedabad Central Hub',
  'Mumbai Western Hub',
  'Delhi NCR Hub',
  'Bengaluru Tech Hub',
  'Hyderabad Logistics Hub',
  'Chennai Port Hub',
  'Pune Express Hub',
  'Kolkata East Hub',
];

export default function BookParcelPage() {
  const [originHub, setOriginHub] = useState(ORIGIN_HUBS[0]);
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('2');
  const [serviceType, setServiceType] = useState('express');
  const [errors, setErrors] = useState({});
  const [bookingReceipt, setBookingReceipt] = useState(null);

  // Derived pricing calculation during render (no separate state for estimate)
  const parsedWeight = parseFloat(weightKg);
  const hasValidWeight = Number.isFinite(parsedWeight) && parsedWeight > 0;
  const baseWeightCharge = hasValidWeight ? 50 + 20 * parsedWeight : 0;
  const estimate = hasValidWeight
    ? Math.round(
        serviceType === 'express' ? baseWeightCharge * 1.5 : baseWeightCharge,
      )
    : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!originHub.trim()) {
      nextErrors.originHub = 'Please select an origin hub.';
    }
    if (!destinationCity.trim()) {
      nextErrors.destinationCity = 'Please enter a destination city.';
    }
    if (!hasValidWeight) {
      nextErrors.weightKg = 'Enter a valid parcel weight greater than 0 kg.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const generatedTrackingId = `SP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    setBookingReceipt({
      trackingId: generatedTrackingId,
      originHub,
      destinationCity: destinationCity.trim(),
      weightKg: parsedWeight,
      serviceType,
      charge: estimate,
    });
  };

  return (
    <div className="app-shell">
      <NavBar />

      <main className="page-container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Book a Parcel</h1>
            <p className="page-subtitle">
              Configure hub dispatch details and get an instant tariff estimate.
            </p>
          </div>
          <Link to="/my-parcels" className="btn btn-outline">
            View My Parcels
          </Link>
        </div>

        <div className="book-layout">
          <section className="card book-form-card">
            {bookingReceipt && (
              <div
                className="alert alert-success"
                role="status"
                style={{ marginBottom: '20px' }}
              >
                <CheckCircle2
                  size={20}
                  style={{ flexShrink: 0, marginTop: '2px' }}
                />
                <div>
                  <strong>Parcel booking preview created!</strong>
                  <div style={{ marginTop: '4px', fontSize: '0.85rem' }}>
                    Tracking ID: <strong>{bookingReceipt.trackingId}</strong>{' '}
                    · {bookingReceipt.originHub} →{' '}
                    {bookingReceipt.destinationCity} ({bookingReceipt.weightKg}{' '}
                    kg,{' '}
                    <span style={{ textTransform: 'capitalize' }}>
                      {bookingReceipt.serviceType}
                    </span>
                    ) — <strong>₹{bookingReceipt.charge}</strong>
                  </div>
                </div>
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              noValidate
              style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
            >
              <div className="book-form-grid">
                <div className="form-group">
                  <label htmlFor="originHub" className="form-label">
                    Origin Hub
                  </label>
                  <div className="input-wrapper">
                    <span className="input-icon">
                      <Building2 size={17} />
                    </span>
                    <select
                      id="originHub"
                      className={`form-select has-icon ${errors.originHub ? 'is-invalid' : ''}`}
                      value={originHub}
                      onChange={(e) => {
                        setOriginHub(e.target.value);
                        setBookingReceipt(null);
                      }}
                    >
                      {ORIGIN_HUBS.map((hub) => (
                        <option key={hub} value={hub}>
                          {hub}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.originHub && (
                    <span className="form-error">{errors.originHub}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="destinationCity" className="form-label">
                    Destination City
                  </label>
                  <div className="input-wrapper">
                    <span className="input-icon">
                      <MapPin size={17} />
                    </span>
                    <input
                      id="destinationCity"
                      type="text"
                      placeholder="e.g. Mumbai, Bengaluru, Delhi"
                      className={`form-input has-icon ${errors.destinationCity ? 'is-invalid' : ''}`}
                      value={destinationCity}
                      onChange={(e) => {
                        setDestinationCity(e.target.value);
                        setBookingReceipt(null);
                        if (errors.destinationCity) {
                          setErrors((prev) => ({ ...prev, destinationCity: '' }));
                        }
                      }}
                    />
                  </div>
                  {errors.destinationCity && (
                    <span className="form-error">{errors.destinationCity}</span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="weightKg" className="form-label">
                  Parcel Weight (kg)
                </label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <Scale size={17} />
                  </span>
                  <input
                    id="weightKg"
                    type="number"
                    min="0.1"
                    step="0.1"
                    placeholder="Enter weight in kg"
                    className={`form-input has-icon ${errors.weightKg ? 'is-invalid' : ''}`}
                    value={weightKg}
                    onChange={(e) => {
                      setWeightKg(e.target.value);
                      setBookingReceipt(null);
                      if (errors.weightKg) {
                        setErrors((prev) => ({ ...prev, weightKg: '' }));
                      }
                    }}
                  />
                </div>
                {errors.weightKg && (
                  <span className="form-error">{errors.weightKg}</span>
                )}
              </div>

              <div className="form-group">
                <span className="form-label">Service Type</span>
                <div className="service-options">
                  <label
                    className={`service-option-card ${serviceType === 'standard' ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="serviceType"
                      value="standard"
                      checked={serviceType === 'standard'}
                      onChange={(e) => {
                        setServiceType(e.target.value);
                        setBookingReceipt(null);
                      }}
                    />
                    <div className="service-option-top">
                      <span className="service-option-name">Standard</span>
                      <span className="service-option-tag tag-standard">
                        1.0x Base
                      </span>
                    </div>
                    <span className="service-option-desc">
                      Reliable 3–5 business day ground delivery across hubs.
                    </span>
                  </label>

                  <label
                    className={`service-option-card ${serviceType === 'express' ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="serviceType"
                      value="express"
                      checked={serviceType === 'express'}
                      onChange={(e) => {
                        setServiceType(e.target.value);
                        setBookingReceipt(null);
                      }}
                    />
                    <div className="service-option-top">
                      <span className="service-option-name">Express</span>
                      <span className="service-option-tag tag-express">
                        <Zap
                          size={11}
                          style={{
                            display: 'inline',
                            verticalAlign: '-1px',
                            marginRight: '3px',
                          }}
                        />
                        1.5x Priority
                      </span>
                    </div>
                    <span className="service-option-desc">
                      Priority air &amp; next-day hub dispatch (1.5x tariff).
                    </span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ height: '46px', marginTop: '4px' }}
              >
                <PackageCheck size={18} />
                <span>Confirm Booking</span>
              </button>
            </form>
          </section>

          <aside className="card estimate-card" aria-label="Live charge estimate">
            <div className="estimate-header">
              <h2 className="estimate-title">Live Tariff Summary</h2>
              <Calculator size={19} color="#2563EB" />
            </div>

            <div className="estimate-breakdown">
              <div className="estimate-row">
                <span>Base Handling Fee</span>
                <strong>₹50</strong>
              </div>
              <div className="estimate-row">
                <span>
                  Weight Charge (
                  {hasValidWeight ? `${parsedWeight} kg × ₹20` : '0 kg'})
                </span>
                <strong>
                  ₹{hasValidWeight ? Math.round(20 * parsedWeight) : 0}
                </strong>
              </div>
              <div className="estimate-row">
                <span>Service Multiplier</span>
                <strong>
                  {serviceType === 'express'
                    ? '1.5× (Express)'
                    : '1.0× (Standard)'}
                </strong>
              </div>
              <div className="estimate-row">
                <span>Route</span>
                <strong style={{ textAlign: 'right' }}>
                  {originHub.split(' ')[0]} →{' '}
                  {destinationCity.trim() || 'Destination'}
                </strong>
              </div>
            </div>

            <div className="estimate-total-box">
              <div>
                <div className="estimate-total-label">Estimated Charge</div>
                <div
                  style={{
                    fontSize: '0.74rem',
                    color: 'rgba(255, 255, 255, 0.65)',
                    marginTop: '2px',
                  }}
                >
                  Rounded to nearest rupee
                </div>
              </div>
              <div className="estimate-total-amount" data-testid="live-estimate">
                ₹{estimate}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
