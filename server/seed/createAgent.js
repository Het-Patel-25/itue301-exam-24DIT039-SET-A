const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');

const SEED_HUBS = [
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Mumbai Western Hub',
    city: 'Mumbai',
    pincode: '400001',
    isOperational: true,
  },
  {
    name: 'Surat Maintenance Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: false,
  },
];

async function createAgent() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI environment variable is required.');
    }

    await connectDB();

    const hashedPassword = await bcrypt.hash('Agent@123', 10);

    const agent = await Customer.findOneAndUpdate(
      { email: 'agent@swiftparcel.com' },
      {
        $set: {
          name: 'SwiftParcel Agent',
          email: 'agent@swiftparcel.com',
          password: hashedPassword,
          phone: '9876543210',
          role: 'agent',
        },
      },
      { upsert: true, new: true, runValidators: true },
    );

    // Seed each fixture only if absent, preserving any existing hub settings.
    for (const hub of SEED_HUBS) {
      await Hub.updateOne(
        { name: hub.name },
        { $setOnInsert: hub },
        { upsert: true },
      );
    }

    console.log(
      `Agent ready -> email: ${agent.email} | role: ${agent.role} | id: ${agent._id}`,
    );
    console.log(`Seed hubs ready: ${SEED_HUBS.map((hub) => hub.name).join(', ')}`);
  } finally {
    await mongoose.connection.close();
  }
}

createAgent()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Failed to create agent:', err.message);
    process.exit(1);
  });
