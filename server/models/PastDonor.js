import mongoose from 'mongoose';

const pastDonorSchema = new mongoose.Schema(
  {
    donorName: {
      type: String,
      required: [true, 'Donor name is required'],
      trim: true,
    },
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      required: true,
    },
    imageUrl: {
      type: String,
      required: [true, 'Donor image URL is required'],
    },
    donationDate: {
      type: Date,
      default: Date.now,
    },
    caption: {
      type: String,
      default: 'Thank you for saving a life!',
    },
  },
  { timestamps: true }
);

const PastDonor = mongoose.model('PastDonor', pastDonorSchema);
export default PastDonor;
