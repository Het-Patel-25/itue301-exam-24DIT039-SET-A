// Temporary Task 1 sample shipment data.
// Kept separate so Task 2 can replace it with live backend API data.
export const SAMPLE_PARCELS = [
  {
    trackingId: 'SP-2026-1001',
    destinationCity: 'Mumbai',
    weightKg: 2,
    serviceType: 'express',
    status: 'booked',
    charge: 135,
  },
  {
    trackingId: 'SP-2026-1002',
    destinationCity: 'Bengaluru',
    weightKg: 3.5,
    serviceType: 'standard',
    status: 'in-transit',
    charge: 120,
  },
  {
    trackingId: 'SP-2026-1003',
    destinationCity: 'Delhi',
    weightKg: 1.5,
    serviceType: 'express',
    status: 'out-for-delivery',
    charge: 120,
  },
  {
    trackingId: 'SP-2026-1004',
    destinationCity: 'Ahmedabad',
    weightKg: 5,
    serviceType: 'standard',
    status: 'delivered',
    charge: 150,
  },
  {
    trackingId: 'SP-2026-1005',
    destinationCity: 'Pune',
    weightKg: 1,
    serviceType: 'standard',
    status: 'cancelled',
    charge: 70,
  },
  {
    trackingId: 'SP-2026-1006',
    destinationCity: 'Hyderabad',
    weightKg: 4,
    serviceType: 'express',
    status: 'booked',
    charge: 195,
  },
];
