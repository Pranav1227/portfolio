import mongoose from 'mongoose';

const customCommandSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Command name is required'],
      trim: true,
      lowercase: true,
      unique: true,
    },
    alias: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    description: {
      type: String,
      required: [true, 'Command description is required'],
      trim: true,
    },
    output: {
      type: String,
      required: [true, 'Command output payload is required'],
    },
    category: {
      type: String,
      trim: true,
      default: 'Custom',
    },
    isVisible: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const CustomCommand = mongoose.model('CustomCommand', customCommandSchema);

export default CustomCommand;
