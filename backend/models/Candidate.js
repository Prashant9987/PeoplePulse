import mongoose from 'mongoose';

export const STAGES = ['Applied', 'Screening', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];

const candidateSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  job: { type: String, required: true, trim: true },
  stage: { type: String, enum: STAGES, default: 'Applied' },
}, { timestamps: true });

export default mongoose.model('Candidate', candidateSchema);
