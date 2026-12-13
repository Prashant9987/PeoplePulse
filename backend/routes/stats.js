import { Router } from 'express';
import Employee from '../models/Employee.js';
import Leave from '../models/Leave.js';
import Candidate, { STAGES } from '../models/Candidate.js';
import Attendance from '../models/Attendance.js';
import { protect } from '../middleware/auth.js';
import { today, daysBetween } from '../utils/payroll.js';

const r = Router();
r.use(protect);

const ALLOWANCE = { Casual: 12, Sick: 8, Earned: 15 };

async function pipeline() {
  const rows = await Candidate.aggregate([{ $group: { _id: '$stage', n: { $sum: 1 } } }]);
  const map = Object.fromEntries(rows.map((x) => [x._id, x.n]));
  return STAGES.map((s) => ({ stage: s, count: map[s] || 0 }));
}

// One endpoint, three shapes: the response depends on the caller's role.
r.get('/', async (req, res) => {
  const { role, employeeId } = req.user;
  if (role === 'admin') {
    const t = today();
    const [employees, active, pendingLeave, onLeave, byDept, pipe, jobs] = await Promise.all([
      Employee.countDocuments(), Employee.countDocuments({ status: 'Active' }),
      Leave.countDocuments({ status: 'Pending' }),
      Leave.countDocuments({ status: 'Approved', from: { $lte: t }, to: { $gte: t } }),
      Employee.aggregate([{ $group: { _id: '$department', count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
      pipeline(), Candidate.distinct('job'),
    ]);
    return res.json({ role, employees, active, pendingLeave, onLeave, openPositions: jobs.length, byDept, pipeline: pipe });
  }
  if (role === 'recruiter') {
    const pipe = await pipeline();
    return res.json({ role, pipeline: pipe, total: pipe.reduce((a, b) => a + b.count, 0) });
  }
  const leaves = await Leave.find({ employeeId, status: { $ne: 'Rejected' } });
  const balances = { ...ALLOWANCE };
  leaves.forEach((l) => { balances[l.type] -= daysBetween(l.from, l.to); });
  const todayRecord = await Attendance.findOne({ employeeId, date: today() });
  res.json({ role, balances, today: todayRecord });
});

export default r;
