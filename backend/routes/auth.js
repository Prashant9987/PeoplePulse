import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Employee from '../models/Employee.js';
import { protect, allow } from '../middleware/auth.js';

const r = Router();
const sign = (u) => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
const pub = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role, employeeId: u.employeeId });
const strong = (p) => typeof p === 'string' && p.length >= 8 && /\d/.test(p);
const emailOk = (e) => /^\S+@\S+\.\S+$/.test(e || '');

// Public signup creates a pending account request; approvers activate it.
r.post('/signup', async (req, res) => {
  const { name, email, password, employeeId } = req.body;
  const role = req.body.role || 'employee';
  if (!['admin', 'recruiter', 'employee'].includes(role)) return res.status(400).json({ message: 'Pick a valid role.' });
  if (!name?.trim() || !emailOk(email)) return res.status(400).json({ message: 'Enter your name and a valid email.' });
  if (!strong(password)) return res.status(400).json({ message: 'Password needs 8+ characters and a number.' });
  const emp = role === 'employee'
    ? await Employee.findOne({ employeeId: String(employeeId || '').toUpperCase() })
    : null;
  if (role === 'employee' && !emp) return res.status(400).json({ message: 'Employee ID not found. Ask HR to add you first.' });
  const duplicateFilter = role === 'employee'
    ? { $or: [{ email: email.toLowerCase() }, { employeeId: emp.employeeId }] }
    : { email: email.toLowerCase() };
  if (await User.findOne(duplicateFilter))
    return res.status(409).json({ message: 'An account already exists for that email or employee ID.' });
  const user = await User.create({
    name: name.trim(),
    email,
    password: await bcrypt.hash(password, 10),
    role,
    employeeId: emp?.employeeId,
    approvalStatus: 'Pending',
  });
  res.status(202).json({ message: 'Signup request submitted for approval.' });
});

r.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email || '').toLowerCase() });
  if (!user || !(await bcrypt.compare(String(password || ''), user.password)))
    return res.status(401).json({ message: 'Email or password is incorrect.' });
  if (user.approvalStatus === 'Pending') return res.status(403).json({ message: 'Your signup request is waiting for approval.' });
  if (user.approvalStatus === 'Rejected') return res.status(403).json({ message: 'Your signup request was not approved. Contact HR for help.' });
  res.json({ token: sign(user), user: pub(user) });
});

r.get('/me', protect, (req, res) => res.json(pub(req.user)));

// HR admins review all requests; recruiters may review employee requests only.
r.get('/signup-requests', protect, allow('admin', 'recruiter'), async (req, res) => {
  const filter = { approvalStatus: 'Pending' };
  if (req.user.role === 'recruiter') filter.role = 'employee';
  const requests = await User.find(filter).select('name email role employeeId createdAt').sort('createdAt').lean();
  res.json(requests.map(({ _id, ...request }) => ({ id: _id, ...request })));
});

r.patch('/signup-requests/:id', protect, allow('admin', 'recruiter'), async (req, res) => {
  const { decision } = req.body;
  if (!['approve', 'reject'].includes(decision)) return res.status(400).json({ message: 'Decision must be approve or reject.' });
  const request = await User.findById(req.params.id);
  if (!request) return res.status(404).json({ message: 'Signup request not found.' });
  if (request.approvalStatus !== 'Pending') return res.status(409).json({ message: 'This signup request has already been reviewed.' });
  if (req.user.role === 'recruiter' && request.role !== 'employee')
    return res.status(403).json({ message: 'Recruiters can approve employee signup requests only.' });
  request.approvalStatus = decision === 'approve' ? 'Approved' : 'Rejected';
  await request.save();
  res.json({ message: `Signup request ${decision === 'approve' ? 'approved' : 'rejected'}.`, user: pub(request) });
});

// Only an admin can create admin or recruiter accounts.
r.post('/users', protect, allow('admin'), async (req, res) => {
  const { name, email, password, role, employeeId } = req.body;
  if (!['admin', 'recruiter', 'employee'].includes(role)) return res.status(400).json({ message: 'Pick a valid role.' });
  if (!name?.trim() || !emailOk(email) || !strong(password)) return res.status(400).json({ message: 'Check the name, email and password.' });
  const user = await User.create({ name: name.trim(), email, password: await bcrypt.hash(password, 10), role, employeeId });
  res.status(201).json(pub(user));
});

export default r;
