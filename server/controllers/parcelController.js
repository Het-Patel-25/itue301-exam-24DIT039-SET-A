const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const asyncHandler = require('../utils/asyncHandler');
const calcCharge = require('../utils/calcCharge');
const generateTrackingId = require('../utils/generateTrackingId');

// Ordered linear delivery lifecycle; parcels can only advance one step forward at a time.
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const createParcel = asyncHandler(async (req, res) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;

  const hub = await Hub.findById(originHubId);
  if (!hub || !hub.isOperational) {
    return res.status(400).json({
      success: false,
      message: 'Selected origin hub does not exist or is not currently operational.',
    });
  }

  const normalizedServiceType = serviceType || 'standard';
  const computedCharge = calcCharge(weightKg, normalizedServiceType);

  // Server derives trackingId, customerId, charge, and initial status; client values are ignored.
  const parcel = await Parcel.create({
    trackingId: generateTrackingId(),
    customerId: req.user.id,
    originHubId: hub._id,
    destinationCity: destinationCity.trim(),
    weightKg,
    serviceType: normalizedServiceType,
    charge: computedCharge,
    status: 'booked',
  });

  return res.status(201).json({
    success: true,
    parcel,
  });
});

const getMyParcels = asyncHandler(async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .sort({ createdAt: -1 })
    .populate('originHubId', 'name city');

  return res.status(200).json({
    success: true,
    parcels,
  });
});

const cancelParcel = asyncHandler(async (req, res) => {
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) {
    return res.status(404).json({
      success: false,
      message: 'Parcel not found.',
    });
  }

  if (parcel.customerId.toString() !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: you can only cancel your own parcels.',
    });
  }

  if (parcel.status !== 'booked') {
    return res.status(400).json({
      success: false,
      message: `Cannot cancel parcel with status '${parcel.status}'. Only 'booked' parcels can be cancelled.`,
    });
  }

  parcel.status = 'cancelled';
  await parcel.save();

  return res.status(200).json({
    success: true,
    parcel,
  });
});

const updateParcelStatus = asyncHandler(async (req, res) => {
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) {
    return res.status(404).json({
      success: false,
      message: 'Parcel not found.',
    });
  }

  // Locate current parcel state in FLOW; terminal/cancelled states have index -1 or end-of-flow.
  const currentIndex = FLOW.indexOf(parcel.status);
  if (currentIndex === -1 || currentIndex === FLOW.length - 1) {
    return res.status(400).json({
      success: false,
      message: `Parcel with status '${parcel.status}' cannot transition further.`,
    });
  }

  // Support either explicit { status } body or automatic single-step advancement when body is empty.
  const requestedStatus = req.body && req.body.status;
  const targetStatus =
    requestedStatus !== undefined ? requestedStatus : FLOW[currentIndex + 1];
  const newIndex = FLOW.indexOf(targetStatus);

  // Reject unknown statuses, skipped transitions, and backward moves unless newIndex === currentIndex + 1.
  if (newIndex !== currentIndex + 1) {
    return res.status(400).json({
      success: false,
      message: `Invalid status transition from '${parcel.status}' to '${targetStatus}'. Next allowed status is '${FLOW[currentIndex + 1]}'.`,
    });
  }

  parcel.status = targetStatus;
  await parcel.save();

  return res.status(200).json({
    success: true,
    parcel,
  });
});

module.exports = {
  createParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
};
