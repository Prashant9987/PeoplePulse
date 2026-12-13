import { Router } from 'express';
import Employee from '../models/Employee.js';
import { protect, allow } from '../middleware/auth.js';

const r = Router();
r.use(protect, allow('admin'));

const FIELDS = ['name', 'email', 'department', 'designation', 'salary', 'status'];
const pick = (body) => Object.fromEntries(FIELDS.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));
const escapeRx = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

r.get('/', async (req, res) => {
  const { q, department, status } = req.query;
  const filter = {};
  if (department) filter.department = department;
  if (status) filter.status = status;
  if (q) filter.$or = [{ name: new RegExp(escapeRx(q), 'i') }, { employeeId: new RegExp(escapeRx(q), 'i') }];
  res.json(await Employee.find(filter).sort('employeeId'));
});

r.post('/', async (req, res) => {
  const last = await Employee.findOne().sort('-employeeId');
  const next = last ? parseInt(last.employeeId.slice(1), 10) + 1 : 1;
  const emp = await Employee.create({ ...pick(req.body), employeeId: 'E' + String(next).padStart(3, '0') });
  res.status(201).json(emp);
});

r.put('/:id', async (req, res) => {
  const emp = await Employee.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
  if (!emp) return res.status(404).json({ message: 'Employee not found.' });
  res.json(emp);
});

r.delete('/:id', async (req, res) => {
  const emp = await Employee.findByIdAndDelete(req.params.id);
  if (!emp) return res.status(404).json({ message: 'Employee not found.' });
  res.json({ message: 'Employee deleted.' });
});

export default r;
