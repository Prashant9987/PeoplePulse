import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema({
  employeeId: { type: String, required: true, unique: true, uppercase: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, trim: true, lowercase: true },
  department: { type: String, required: true, trim: true },
  designation: { type: String, trim: true },
  salary: { type: Number, required: true, min: [1, 'Salary must be above zero'] },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  joinDate: { type: Date, default: Date.now },
}, { timestamps: true });

export default mongoose.model('Employee', employeeSchema);
