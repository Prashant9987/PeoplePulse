import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'recruiter', 'employee'], default: 'employee' },
  employeeId: { type: String, uppercase: true, trim: true },
}, { timestamps: true });

export default mongoose.model('User', userSchema);
