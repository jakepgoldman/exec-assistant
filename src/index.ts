import express from 'express';
import { config } from './config.js';
import smsRouter from './routes/sms.js';

const app = express();

// Parse URL-encoded bodies (Twilio sends data this way)
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Health check endpoint
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// SMS webhook routes
app.use('/sms', smsRouter);

app.listen(config.port, () => {
  console.log(`Todo Assistant server running on port ${config.port}`);
  console.log(`SMS webhook URL: http://localhost:${config.port}/sms/webhook`);
});
