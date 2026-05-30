import express from 'express';
import cors from 'cors';
import * as dotenv from 'dotenv';
import routes from './routes';
import { journeyRepository } from './repositories/journey.repository';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for all requests
app.use(cors());

// Parse JSON request bodies
app.use(express.json());

// API master route
app.use('/api', routes);

// Add a simple health check route
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date() });
});

// Start background task to clean up seat hold locks every 60 seconds
setInterval(async () => {
  try {
    console.log('[Scheduler] Running expired hold seat cleanups...');
    await journeyRepository.releaseExpiredHolds();
  } catch (error) {
    console.error('[Scheduler] Error cleaning up expired holds:', error);
  }
}, 60000);

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('[GlobalErrorHandler]', err);
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
  });
});

app.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(`  Train Ticket Booking Server is running!      `);
  console.log(`  Port: ${PORT}                                 `);
  console.log(`  Health Check: http://localhost:${PORT}/health `);
  console.log(`===============================================`);
});
