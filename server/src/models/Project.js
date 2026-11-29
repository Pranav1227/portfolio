import mongoose from 'mongoose';

const ProjectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  company: {
    type: String,
    default: 'Independent Project',
  },
  shortDescription: {
    type: String,
    required: true,
  },
  longDescription: {
    type: String,
    default: '',
  },
  bulletPoints: [
    {
      type: String,
    }
  ],
  techTags: [
    {
      type: String,
    }
  ],
  images: [
    {
      url: { type: String, required: true },
      caption: { type: String, default: '' },
    }
  ],
  liveLink: {
    type: String,
    default: '',
  },
  githubLink: {
    type: String,
    default: '',
  },
  role: {
    type: String,
    default: 'Full Stack Developer',
  },
  featured: {
    type: Boolean,
    default: false,
  },
  order: {
    type: Number,
    default: 0,
  },
  isVisible: {
    type: Boolean,
    default: true,
  },
}, { timestamps: true });

export default mongoose.model('Project', ProjectSchema);
