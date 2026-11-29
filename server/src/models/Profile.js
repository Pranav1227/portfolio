import mongoose from 'mongoose';

const ProfileSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    required: true,
  },
  tagline: {
    type: String,
  },
  intro: {
    type: String,
  },
  availabilityStatus: {
    type: String,
  },
  location: {
    type: String,
  },
  email: {
    type: String,
  },
  phone: {
    type: String,
  },
  profileImage: {
    type: String,
  },
  yearsOfExperience: {
    type: String,
  },
  completedProjects: {
    type: String,
  },
  stats: [
    {
      label: { type: String, required: true },
      value: { type: String, required: true },
      suffix: { type: String },
    }
  ],
  principles: [
    {
      title: { type: String, required: true },
      description: { type: String, required: true },
    }
  ],
  rotatingRoles: [
    { type: String }
  ],
}, { timestamps: true });

export default mongoose.model('Profile', ProfileSchema);
