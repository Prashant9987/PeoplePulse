import { Router } from 'express';
import Employee from '../models/Employee.js';
import { protect, allow } from '../middleware/auth.js';
import { breakdown } from '../utils/payroll.js';

const r = Router();
r.use(protect, allow('admin', 'employee'));

// Salary data is only returned to HR admins, or to the employee it belongs to.
r.get('/', async (req, res) => {
  const filter = req.user.role === 'admin' ? {} : { employeeId: req.user.employeeId };
  const emps = await Employee.find(filter).sort('employeeId');
  res.json(emps.map(breakdown));
});

export default r;
