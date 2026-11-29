import mongoose from 'mongoose';

const CertificationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  issuer: {
    type: String,
    required: true,
  },
  issueDate: {
    type: String,
    default: '',
  },
  issueYear: {
    type: String,
    default: '',
  },
  description: {
    type: String,
    default: '',
  },
  certificateImage: {
    type: String,
    default: '',
  },
  certificateUrl: {
    type: String,
    default: '',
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

export default mongoose.model('Certification', CertificationSchema);
