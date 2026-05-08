import mongoose from 'mongoose';

const medicineSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    genericName: String,
    dosage: String,
    frequency: String,
    startDate: Date,
    openFdaId: String,
    notes: String,
  },
  { timestamps: true },
);

export const Medicine = mongoose.model('Medicine', medicineSchema);
