import mongoose from 'mongoose';

const SettingsSchema = new mongoose.Schema({
  siteTitle: {
    type: String,
  },
  tagline: {
    type: String,
  },
  seoDescription: {
    type: String,
  },
  accentColor: {
    type: String,
  },
  bgColor: {
    type: String,
  },
  textColor: {
    type: String,
  },
  surfaceColor: {
    type: String,
  },
  borderColor: {
    type: String,
  },
  themeDefault: {
    type: String,
  },
  footerText: {
    type: String,
  },
}, { timestamps: true });

export default mongoose.model('Settings', SettingsSchema);
