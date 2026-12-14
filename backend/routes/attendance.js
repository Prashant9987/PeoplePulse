import { Router } from 'express';
import Attendance from '../models/Attendance.js';
import Employee from '../models/Employee.js';
import Leave from '../models/Leave.js';
import { protect, allow } from '../middleware/auth.js';
import { today } from '../utils/payroll.js';

const r = Router();
r.use(protect);

const isDate = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};

function weekdays(from, to) {
  const days = [];
  const cursor = new Date(`${from}T00:00:00.000Z`);
  const end = new Date(`${to}T00:00:00.000Z`);
  for (; cursor <= end; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
    const weekday = cursor.getUTCDay();
    if (weekday > 0 && weekday < 6) days.push(cursor.toISOString().slice(0, 10));
  }
  return days;
}

function reportDays(employee, attendance, leaves, from, to) {
  const firstEligibleDay = employee.joinDate ? employee.joinDate.toISOString().slice(0, 10) : from;
  const attendanceByDate = new Map(attendance.map((row) => [row.date, row]));
  const leaveDates = new Set();
  leaves.forEach((leave) => {
    const start = leave.from < from ? from : leave.from;
    const end = leave.to > to ? to : leave.to;
    const cursor = new Date(`${start}T00:00:00.000Z`);
    const last = new Date(`${end}T00:00:00.000Z`);
    for (; cursor <= last; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
      leaveDates.add(cursor.toISOString().slice(0, 10));
    }
  });

  return weekdays(from, to).filter((date) => date >= firstEligibleDay).map((date) => {
    const record = attendanceByDate.get(date);
    if (record) return { date, status: 'Present', checkIn: record.checkIn, checkOut: record.checkOut, late: record.late };
    if (leaveDates.has(date)) return { date, status: 'On leave' };
    return { date, status: 'Absent' };
  });
}

function summarize(days) {
  return days.reduce((summary, day) => {
    if (day.status === 'Present') summary.present += 1;
    else if (day.status === 'On leave') summary.onLeave += 1;
    else summary.absent += 1;
    if (day.late) summary.late += 1;
    return summary;
  }, { present: 0, absent: 0, onLeave: 0, late: 0 });
}

r.get('/me', allow('employee'), async (req, res) => {
  res.json(await Attendance.find({ employeeId: req.user.employeeId }).sort('-date').limit(60));
});

r.get('/report', allow('admin'), async (req, res) => {
  const { from, to } = req.query;
  if (!isDate(from) || !isDate(to)) return res.status(400).json({ message: 'Choose a valid start and end date.' });
  if (from > to) return res.status(400).json({ message: 'Start date must be on or before end date.' });
  const rangeLength = (Date.parse(`${to}T00:00:00.000Z`) - Date.parse(`${from}T00:00:00.000Z`)) / 864e5 + 1;
  if (rangeLength > 366) return res.status(400).json({ message: 'Attendance reports are limited to 366 days at a time.' });

  const employeeId = typeof req.query.employeeId === 'string' ? req.query.employeeId.toUpperCase() : '';
  if (employeeId) {
    const employee = await Employee.findOne({ employeeId }).lean();
    if (!employee) return res.status(404).json({ message: 'Employee not found.' });
    const [attendance, leaves] = await Promise.all([
      Attendance.find({ employeeId, date: { $gte: from, $lte: to } }).lean(),
      Leave.find({ employeeId, status: 'Approved', from: { $lte: to }, to: { $gte: from } }).lean(),
    ]);
    const days = reportDays(employee, attendance, leaves, from, to);
    return res.json({ employeeId, name: employee.name, department: employee.department, from, to, days, summary: summarize(days) });
  }

  const employees = await Employee.find().sort('name').lean();
  const employeeIds = employees.map((employee) => employee.employeeId);
  const [attendance, leaves] = await Promise.all([
    Attendance.find({ employeeId: { $in: employeeIds }, date: { $gte: from, $lte: to } }).lean(),
    Leave.find({ employeeId: { $in: employeeIds }, status: 'Approved', from: { $lte: to }, to: { $gte: from } }).lean(),
  ]);
  const attendanceByEmployee = new Map();
  attendance.forEach((row) => {
    if (!attendanceByEmployee.has(row.employeeId)) attendanceByEmployee.set(row.employeeId, []);
    attendanceByEmployee.get(row.employeeId).push(row);
  });
  const leavesByEmployee = new Map();
  leaves.forEach((leave) => {
    if (!leavesByEmployee.has(leave.employeeId)) leavesByEmployee.set(leave.employeeId, []);
    leavesByEmployee.get(leave.employeeId).push(leave);
  });

  const rows = employees.map((employee) => {
    const days = reportDays(employee, attendanceByEmployee.get(employee.employeeId) || [], leavesByEmployee.get(employee.employeeId) || [], from, to);
    return { employeeId: employee.employeeId, name: employee.name, department: employee.department, status: employee.status, ...summarize(days) };
  });
  res.json({ from, to, employees: rows });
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
