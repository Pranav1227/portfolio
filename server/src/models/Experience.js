import mongoose from 'mongoose';

const ExperienceSchema = new mongoose.Schema({
  company: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    default: 'Full-time', // Full-time, Internship, Contract, etc.
  },
  startDate: {
    type: String,
    required: true,
  },
  endDate: {
    type: String,
    default: 'Present',
  },
  isCurrent: {
    type: Boolean,
    default: false,
  },
  description: {
    type: String,
    required: true,
  },
  techTags: [
    {
      type: String,
    }
  ],
  order: {
    type: Number,
    default: 0,
  },
  isVisible: {
    type: Boolean,
    default: true,
  },
}, { timestamps: true });

export default mongoose.model('Experience', ExperienceSchema);
