import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import connectDB from './config/db.js';
import User from './models/User.js';
import Employee from './models/Employee.js';
import Leave from './models/Leave.js';
import Candidate from './models/Candidate.js';
import Attendance from './models/Attendance.js';

await connectDB();
await Promise.all([User, Employee, Leave, Candidate, Attendance].map((m) => m.deleteMany({})));

const people = [
  ['E001', 'Rhea Kapoor', 'HR', 'HR Director', 140000], ['E002', 'Dev Malhotra', 'HR', 'Recruiter', 72000],
  ['E003', 'Anita Sharma', 'Engineering', 'Developer', 95000], ['E004', 'Karan Singh', 'Engineering', 'Tech Lead', 150000],
  ['E005', 'Meera Iyer', 'Finance', 'Accountant', 68000], ['E006', 'Arjun Rao', 'Sales', 'Account Manager', 64000],
  ['E007', 'Sana Khan', 'Marketing', 'Designer', 58000], ['E008', 'Vikram Das', 'Sales', 'Sales Executive', 46000],
];
await Employee.insertMany(people.map(([employeeId, name, department, designation, salary]) => ({
  employeeId, name, department, designation, salary, email: `${name.split(' ')[0].toLowerCase()}@peoplepulse.demo`,
})));

const hash = (p) => bcrypt.hashSync(p, 10);
await User.insertMany([
  { name: 'Rhea Kapoor', email: 'admin@peoplepulse.demo', password: hash('admin123'), role: 'admin', employeeId: 'E001' },
  { name: 'Dev Malhotra', email: 'hr@peoplepulse.demo', password: hash('hr12345'), role: 'recruiter', employeeId: 'E002' },
  { name: 'Anita Sharma', email: 'anita@peoplepulse.demo', password: hash('emp12345'), role: 'employee', employeeId: 'E003' },
]);

await Leave.insertMany([
  { employeeId: 'E003', type: 'Casual', from: '2026-12-22', to: '2026-12-24', reason: 'Family trip', status: 'Pending' },
  { employeeId: 'E006', type: 'Sick', from: '2026-12-10', to: '2026-12-11', reason: 'Fever', status: 'Approved' },
  { employeeId: 'E005', type: 'Earned', from: '2026-12-28', to: '2027-01-02', reason: 'Vacation', status: 'Pending' },
]);

await Candidate.insertMany([
  ['Isha Verma', 'Frontend Developer', 'Applied'], ['Rohit Jain', 'Frontend Developer', 'Screening'],
  ['Neha Gupta', 'Sales Executive', 'Shortlisted'], ['Aman Arora', 'Data Analyst', 'Interview'],
  ['Pooja Nair', 'Data Analyst', 'Selected'], ['Tarun Bose', 'Sales Executive', 'Rejected'],
  ['Lata Menon', 'Frontend Developer', 'Applied'],
].map(([name, job, stage]) => ({ name, job, stage })));

console.log('Seeded. Demo logins: admin@peoplepulse.demo / admin123, hr@peoplepulse.demo / hr12345, anita@peoplepulse.demo / emp12345');
await mongoose.disconnect();
