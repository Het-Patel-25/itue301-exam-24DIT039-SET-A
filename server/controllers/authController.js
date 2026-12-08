const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');
const asyncHandler = require('../utils/asyncHandler');

const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body || {};

  if (!name || typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Name is required.',
    });
  }

  if (!email || typeof email !== 'string' || !email.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Email is required.',
    });
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters long.',
    });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  // Role is always forced to 'customer' regardless of what the client sends.
  const createdCustomer = await Customer.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password: hashedPassword,
    phone: typeof phone === 'string' ? phone.trim() : undefined,
    role: 'customer',
  });

  return res.status(201).json({
    success: true,
    customer: {
      id: createdCustomer._id,
      name: createdCustomer.name,
      email: createdCustomer.email,
      phone: createdCustomer.phone,
      role: createdCustomer.role,
      createdAt: createdCustomer.createdAt,
      updatedAt: createdCustomer.updatedAt,
    },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password',
    });
  }

  const customer = await Customer.findOne({
    email: email.trim().toLowerCase(),
  }).select('+password');

  if (!customer) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password',
    });
  }

  const isPasswordMatch = await bcrypt.compare(password, customer.password);
  if (!isPasswordMatch) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password',
    });
  }

  const token = jwt.sign(
    { id: customer._id.toString(), role: customer.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' },
  );

  return res.status(200).json({
    success: true,
    token,
    customer: {
      id: customer._id,
      name: customer.name,
      email: customer.email,
      role: customer.role,
    },
  });
});

module.exports = {
  register,
  login,
};
