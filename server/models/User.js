import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    mobile: {
      type: String,
      required: [true, 'Mobile number is required'],
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
    },
    bloodGroup: {
      type: String,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', null],
      default: null,
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default:[0, 0],
      },
      address: {
        type: String,
        default: '',
      },
    },
    lastDonationDate: {
      type: Date,
      default: null, // Enforces your 120-day cooldown rule
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
  },
  { timestamps: true }
);

// Geospatial index for 1km - 10km radius donor search
userSchema.index({ location: '2dsphere' });

// Helper method: Checks if 120 days have passed since last donation
userSchema.methods.isEligibleToDonate = function () {
  if (!this.lastDonationDate) return true;
  const cooldownMs = 120 * 24 * 60 * 60 * 1000;
  return Date.now() - new Date(this.lastDonationDate).getTime() >= cooldownMs;
};

const User = mongoose.model('User', userSchema);
export default User;
