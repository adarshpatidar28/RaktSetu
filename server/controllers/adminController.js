import PastDonor from '../models/PastDonor.js';
import User from '../models/User.js';
import cloudinary from '../config/cloudinary.js';

// Helper: Upload buffer to Cloudinary
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'raktsetu_donors' },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    stream.end(fileBuffer);
  });
};

// 1. PUBLIC: Get all Past Donors for Home Page Hall of Fame
export const getPastDonors = async (req, res) => {
  try {
    const donors = await PastDonor.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, donors });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 2. ADMIN ONLY: Upload Past Donor Photo to Cloudinary
export const addPastDonor = async (req, res) => {
  try {
    const { donorName, bloodGroup, caption, donationDate } = req.body;

    if (!donorName || !bloodGroup) {
      return res.status(400).json({
        success: false,
        message: 'Donor name and blood group are required.',
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a photo of the donor.',
      });
    }

    // Upload image to Cloudinary
    const uploadResult = await uploadToCloudinary(req.file.buffer);

    const newPastDonor = await PastDonor.create({
      donorName,
      bloodGroup,
      imageUrl: uploadResult.secure_url, // Permanent HTTPS Cloudinary URL
      caption: caption || 'Thank you for saving a life!',
      donationDate: donationDate || Date.now(),
    });

    res.status(201).json({
      success: true,
      message: 'Past donor uploaded to Cloudinary & added to Hall of Fame!',
      donor: newPastDonor,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 3. ADMIN ONLY: Delete a Past Donor Entry
export const deletePastDonor = async (req, res) => {
  try {
    const donor = await PastDonor.findByIdAndDelete(req.params.id);
    if (!donor) {
      return res.status(404).json({ success: false, message: 'Donor entry not found' });
    }
    res.status(200).json({ success: true, message: 'Entry removed from Hall of Fame' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 4. ADMIN ONLY: Record a User's Donation Date (Triggers 120-Day Cooldown)
export const markDonorCooldown = async (req, res) => {
  try {
    const { emailOrMobile } = req.body;
    const user = await User.findOne({
      $or: [{ email: emailOrMobile?.toLowerCase() }, { mobile: emailOrMobile }],
    });

    if (!user) {
      return res.status(404).json({ success: false, message: 'Registered user not found' });
    }

    user.lastDonationDate = new Date();
    await user.save();

    res.status(200).json({
      success: true,
      message: `${user.name} marked as donated today. They will be skipped from requests for 120 days.`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
