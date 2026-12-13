import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
  employeeId: { type: String, required: true, uppercase: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  checkIn: { type: Date, required: true },
  checkOut: Date,
  late: { type: Boolean, default: false },
});
attendanceSchema.index({ employeeId: 1, date: 1 }, { unique: true });

export default mongoose.model('Attendance', attendanceSchema);
