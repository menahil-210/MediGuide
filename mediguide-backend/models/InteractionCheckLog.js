import mongoose from 'mongoose';

const interactionCheckLogSchema = new mongoose.Schema(
  {
    drugs: {
      type: [String],
      default: [],
    },
    severity: {
      type: String,
      enum: ['Safe', 'Minor', 'Moderate', 'Major', 'Contraindicated'],
      default: 'Safe',
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true },
);

export const InteractionCheckLog = mongoose.model('InteractionCheckLog', interactionCheckLogSchema);
