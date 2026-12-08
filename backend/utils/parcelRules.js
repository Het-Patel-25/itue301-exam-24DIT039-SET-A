const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

/**
 * Validates parcel status progression along FLOW.
 * Allowed only when newIndex === currentIndex + 1; otherwise returns 400 metadata.
 */
function validateStatusTransition(currentStatus, newStatus) {
  const currentIndex = FLOW.indexOf(currentStatus);
  const newIndex = FLOW.indexOf(newStatus);

  if (currentIndex === -1 || newIndex === -1 || newIndex !== currentIndex + 1) {
    return {
      allowed: false,
      statusCode: 400,
      message: `Invalid status transition from '${currentStatus}' to '${newStatus}'.`,
    };
  }

  return { allowed: true };
}

/**
 * Validates whether a parcel can be cancelled.
 * Allowed only when status === 'booked'; otherwise returns 400 metadata.
 */
function validateCancelStatus(currentStatus) {
  if (currentStatus !== 'booked') {
    return {
      allowed: false,
      statusCode: 400,
      message: `Cannot cancel parcel in '${currentStatus}' status. Only 'booked' parcels can be cancelled.`,
    };
  }

  return { allowed: true };
}

module.exports = {
  FLOW,
  validateStatusTransition,
  validateCancelStatus,
};
