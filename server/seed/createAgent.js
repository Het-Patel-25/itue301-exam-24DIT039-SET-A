const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');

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

    // Ensure at least one operational hub exists without wiping existing data
    const operationalHubCount = await Hub.countDocuments({ isOperational: true });
    if (operationalHubCount === 0) {
      await Hub.create({
        name: 'Ahmedabad Central Hub',
        city: 'Ahmedabad',
        pincode: '380001',
        isOperational: true,
      });
      console.log('Created default operational hub: Ahmedabad Central Hub');
    }

    console.log(
      `Agent ready -> email: ${agent.email} | role: ${agent.role} | id: ${agent._id}`,
    );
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
