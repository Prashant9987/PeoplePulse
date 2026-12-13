import { Router } from 'express';
import Leave from '../models/Leave.js';
import Employee from '../models/Employee.js';
import { protect, allow } from '../middleware/auth.js';

const r = Router();
r.use(protect);

// Admin sees everyone. An employee sees only their own requests.
r.get('/', allow('admin', 'employee'), async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { employeeId: req.user.employeeId };
  const leaves = await Leave.find(filter).sort('-createdAt').lean();
  const names = Object.fromEntries((await Employee.find().select('employeeId name')).map((e) => [e.employeeId, e.name]));
  res.json(leaves.map((l) => ({ ...l, employeeName: names[l.employeeId] || l.employeeId })));
});

r.post('/', allow('employee'), async (req, res) => {
  const { type, from, to, reason } = req.body;
  if (from && to && to < from) return res.status(400).json({ message: 'End date must be on or after the start date.' });
  const leave = await Leave.create({ employeeId: req.user.employeeId, type, from, to, reason });
  res.status(201).json(leave);
});

r.patch('/:id/status', allow('admin'), async (req, res) => {
  const { status } = req.body;
  if (!['Approved', 'Rejected'].includes(status)) return res.status(400).json({ message: 'Status must be Approved or Rejected.' });
  const leave = await Leave.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!leave) return res.status(404).json({ message: 'Leave request not found.' });
  res.json(leave);
});

export default r;
