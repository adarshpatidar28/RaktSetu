import mongoose from 'mongoose';

const bloodRequestSchema = new mongoose.Schema(
  {
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      required: true,
    },
    hospitalName: {
      type: String,
      required: [true, 'Hospital or nearby landmark is required'],
      trim: true,
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
    },
    acknowledgmentAccepted: {
      type: Boolean,
      required: true,
      validate: {
        validator: (val) => val === true,
        message: 'You must tick the acknowledgment box before submitting.',
      },
    },
    status: {
      type: String,
      enum: ['Request Submitted', 'Searching Donors', 'Donor Found', 'Closed'],
      default: 'Request Submitted',
    },
    currentSearchRadiusKm: {
      type: Number,
      default: 1,
    },
    acceptedDonors: [
      {
        donor: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        name: String,
        mobile: String,
        acceptedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  { timestamps: true }
);

bloodRequestSchema.index({ location: '2dsphere' });

const BloodRequest = mongoose.model('BloodRequest', bloodRequestSchema);
export default BloodRequest;
