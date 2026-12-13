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

// Public signup. The role is always "employee", whatever the request body says.
r.post('/signup', async (req, res) => {
  const { name, email, password, employeeId } = req.body;
  if (!name?.trim() || !emailOk(email)) return res.status(400).json({ message: 'Enter your name and a valid email.' });
  if (!strong(password)) return res.status(400).json({ message: 'Password needs 8+ characters and a number.' });
  const emp = await Employee.findOne({ employeeId: String(employeeId || '').toUpperCase() });
  if (!emp) return res.status(400).json({ message: 'Employee ID not found. Ask HR to add you first.' });
  if (await User.findOne({ $or: [{ email: email.toLowerCase() }, { employeeId: emp.employeeId }] }))
    return res.status(409).json({ message: 'An account already exists for that email or employee ID.' });
  const user = await User.create({
    name: name.trim(), email, password: await bcrypt.hash(password, 10), role: 'employee', employeeId: emp.employeeId,
  });
  res.status(201).json({ token: sign(user), user: pub(user) });
});

r.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email || '').toLowerCase() });
  if (!user || !(await bcrypt.compare(String(password || ''), user.password)))
    return res.status(401).json({ message: 'Email or password is incorrect.' });
  res.json({ token: sign(user), user: pub(user) });
});

r.get('/me', protect, (req, res) => res.json(pub(req.user)));

// Only an admin can create admin or recruiter accounts.
r.post('/users', protect, allow('admin'), async (req, res) => {
  const { name, email, password, role, employeeId } = req.body;
  if (!['admin', 'recruiter', 'employee'].includes(role)) return res.status(400).json({ message: 'Pick a valid role.' });
  if (!name?.trim() || !emailOk(email) || !strong(password)) return res.status(400).json({ message: 'Check the name, email and password.' });
  const user = await User.create({ name: name.trim(), email, password: await bcrypt.hash(password, 10), role, employeeId });
  res.status(201).json(pub(user));
});

export default r;
