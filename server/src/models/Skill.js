import mongoose from 'mongoose';

const SkillItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  level: {
    type: String,
    default: 'Advanced', // e.g., 'Proficient', 'Advanced', 'Specialized'
  },
  icon: {
    type: String,
    default: '',
  },
});

const SkillSchema = new mongoose.Schema({
  category: {
    type: String,
    required: true,
    unique: true,
  },
  items: [SkillItemSchema],
  order: {
    type: Number,
    default: 0,
  },
  isVisible: {
    type: Boolean,
    default: true,
  },
}, { timestamps: true });

export default mongoose.model('Skill', SkillSchema);
