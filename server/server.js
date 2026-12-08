require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');

if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
  console.error(
    'Startup error: MONGO_URI and JWT_SECRET environment variables are required.',
  );
  process.exit(1);
}

const app = express();

// Exact required middleware & route order:
// requestLogger -> cors -> express.json -> /api/v1 routers -> notFound -> errorHandler
app.use(requestLogger);
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5001;

async function startServer() {
  try {
    await connectDB();
    const server = app.listen(PORT, () => {
      console.log(`SwiftParcel API server listening on port ${PORT}`);
    });
    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(
          `Startup error: Port ${PORT} is already in use. Set PORT to an unused port, such as 5001.`,
        );
      } else {
        console.error(`HTTP server failed to listen: ${error.message}`);
      }
      process.exit(1);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();
