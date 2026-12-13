import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import connectDB from './config/db.js';
import auth from './routes/auth.js';
import employees from './routes/employees.js';
import leaves from './routes/leaves.js';
import attendance from './routes/attendance.js';
import candidates from './routes/candidates.js';
import payroll from './routes/payroll.js';
import stats from './routes/stats.js';

if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is missing. Copy .env.example to .env first.');

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', auth);
app.use('/api/employees', employees);
app.use('/api/leaves', leaves);
app.use('/api/attendance', attendance);
app.use('/api/candidates', candidates);
app.use('/api/payroll', payroll);
app.use('/api/stats', stats);

app.use((_req, res) => res.status(404).json({ message: 'Not found.' }));

// Central error handler: turns database errors into readable messages.
app.use((err, _req, res, _next) => {
  if (err.name === 'ValidationError') return res.status(400).json({ message: Object.values(err.errors).map((e) => e.message).join(', ') });
  if (err.name === 'CastError') return res.status(400).json({ message: 'That id is not valid.' });
  if (err.code === 11000) return res.status(409).json({ message: 'That record already exists.' });
  console.error(err);
  res.status(500).json({ message: 'Something went wrong on the server.' });
});

await connectDB();
const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`PeoplePulse API running on port ${port}`));
