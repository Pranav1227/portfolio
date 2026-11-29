import mongoose from 'mongoose';

const ResumeSchema = new mongoose.Schema({
  title: {
    type: String,
    default: 'Pranav Bandagle - Resume',
  },
  fileUrl: {
    type: String,
    required: true,
  },
  cloudinaryId: {
    type: String,
    default: '',
  },
  fileName: {
    type: String,
    default: 'Pranav_Bandagle_Resume.pdf',
  },
  version: {
    type: String,
    default: '1.0',
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, { timestamps: true });

export default mongoose.model('Resume', ResumeSchema);
