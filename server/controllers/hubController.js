const Hub = require('../models/Hub');
const asyncHandler = require('../utils/asyncHandler');

const getHubs = asyncHandler(async (req, res) => {
  const hubs = await Hub.find().sort({ createdAt: 1 });
  return res.status(200).json({
    success: true,
    hubs,
  });
});

const toggleHubOperational = asyncHandler(async (req, res) => {
  const hub = await Hub.findById(req.params.id);
  if (!hub) {
    return res.status(404).json({
      success: false,
      message: 'Hub not found.',
    });
  }

  hub.isOperational = !hub.isOperational;
  await hub.save();

  return res.status(200).json({
    success: true,
    hub,
  });
});

module.exports = {
  getHubs,
  toggleHubOperational,
};
