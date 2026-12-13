import { Router } from 'express';
import Candidate, { STAGES } from '../models/Candidate.js';
import { protect, allow } from '../middleware/auth.js';

const r = Router();
r.use(protect, allow('admin', 'recruiter'));

r.get('/', async (_req, res) => res.json(await Candidate.find().sort('createdAt')));

r.post('/', async (req, res) => {
  const { name, job } = req.body;
  res.status(201).json(await Candidate.create({ name, job }));
});

r.patch('/:id/stage', async (req, res) => {
  if (!STAGES.includes(req.body.stage)) return res.status(400).json({ message: 'Unknown stage.' });
  const c = await Candidate.findByIdAndUpdate(req.params.id, { stage: req.body.stage }, { new: true });
  if (!c) return res.status(404).json({ message: 'Candidate not found.' });
  res.json(c);
});

r.delete('/:id', async (req, res) => {
  await Candidate.findByIdAndDelete(req.params.id);
  res.json({ message: 'Candidate removed.' });
});

export default r;
