/**
 * Generates a unique tracking ID: 'SP' + Date.now() + 3 random digits.
 */
function generateTrackingId() {
  const randomDigits = String(Math.floor(Math.random() * 1000)).padStart(3, '0');
  return `SP${Date.now()}${randomDigits}`;
}

module.exports = generateTrackingId;
