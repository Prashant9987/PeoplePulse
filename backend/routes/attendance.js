import { Router } from 'express';
import Attendance from '../models/Attendance.js';
import Employee from '../models/Employee.js';
import { protect, allow } from '../middleware/auth.js';
import { today } from '../utils/payroll.js';

const r = Router();
r.use(protect);

r.get('/me', allow('employee'), async (req, res) => {
  res.json(await Attendance.find({ employeeId: req.user.employeeId }).sort('-date').limit(60));
});

r.get('/today', allow('admin'), async (_req, res) => {
  const rows = await Attendance.find({ date: today() }).lean();
  const byId = Object.fromEntries(rows.map((a) => [a.employeeId, a]));
  const emps = await Employee.find().sort('employeeId');
  res.json(emps.map((e) => ({ employeeId: e.employeeId, name: e.name, checkIn: byId[e.employeeId]?.checkIn, checkOut: byId[e.employeeId]?.checkOut, late: byId[e.employeeId]?.late })));
});

r.post('/check-in', allow('employee'), async (req, res) => {
  const now = new Date();
  const exists = await Attendance.findOne({ employeeId: req.user.employeeId, date: today() });
  if (exists) return res.status(409).json({ message: 'You already checked in today.' });
  // "Late" means after 10:00 server time. Set TZ in the environment to match your office.
  const rec = await Attendance.create({ employeeId: req.user.employeeId, date: today(), checkIn: now, late: now.getHours() >= 10 });
  res.status(201).json(rec);
});

r.post('/check-out', allow('employee'), async (req, res) => {
  const rec = await Attendance.findOne({ employeeId: req.user.employeeId, date: today() });
  if (!rec) return res.status(400).json({ message: 'Check in first.' });
  if (rec.checkOut) return res.status(409).json({ message: 'You already checked out today.' });
  rec.checkOut = new Date();
  await rec.save();
  res.json(rec);
});

export default r;
