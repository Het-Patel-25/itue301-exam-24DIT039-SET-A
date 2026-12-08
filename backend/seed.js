const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Customer = require('./models/Customer');
const Hub = require('./models/Hub');

const HUBS_TO_SEED = [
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

async function seed() {
  try {
    await connectDB();

    const seededHubs = [];
    for (const hubData of HUBS_TO_SEED) {
      const hub = await Hub.findOneAndUpdate(
        { name: hubData.name, pincode: hubData.pincode },
        { $set: hubData },
        { upsert: true, new: true, runValidators: true },
      );
      seededHubs.push(hub);
    }

    console.log('Seeded Hubs:');
    for (const hub of seededHubs) {
      console.log(
        `  - ${hub.name} (${hub.city}, ${hub.pincode}) | operational=${hub.isOperational} | _id=${hub._id.toString()}`,
      );
    }

    const hashedPassword = await bcrypt.hash('Agent@123', 10);
    const agentUser = await Customer.findOneAndUpdate(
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

    console.log(
      `Seeded Agent User: ${agentUser.email} (role=${agentUser.role}) | _id=${agentUser._id.toString()}`,
    );
  } finally {
    await mongoose.connection.close();
  }
}

seed()
  .then(() => {
    console.log('Database seeding completed successfully.');
    process.exit(0);
  })
  .catch((err) => {
    console.error('Database seeding failed:', err.message);
    process.exit(1);
  });
