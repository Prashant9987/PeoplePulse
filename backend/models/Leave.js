import mongoose from 'mongoose';

const day = { type: String, required: true, match: [/^\d{4}-\d{2}-\d{2}$/, 'Dates must look like YYYY-MM-DD'] };

const leaveSchema = new mongoose.Schema({
  employeeId: { type: String, required: true, uppercase: true },
  type: { type: String, enum: ['Casual', 'Sick', 'Earned'], required: true },
  from: day,
  to: day,
  reason: { type: String, required: [true, 'Add a reason for your request'], trim: true },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
}, { timestamps: true });

export default mongoose.model('Leave', leaveSchema);
