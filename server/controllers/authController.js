import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import redis from '../config/redis.js';
import { sendEmail } from '../config/mailer.js';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// Registration user
export const registerUser = async (req, res) => {
  try {
    const { name, mobile, email, password, bloodGroup, longitude, latitude, address } = req.body;

    if (!name || !mobile || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, mobile, email, and password are required' });
    }

    const existingUser = await User.findOne({ $or: [{ email }, { mobile }] });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User with this email or mobile already exists' });
    }

    const salt = await bcrypt.genSalt(10); // salt creates randon string of characters and gensalt tells that 2^kitne iterations.
    const hashedPassword = await bcrypt.hash(password, salt); // combines hashed passwrod with salt

    const coordinates = longitude && latitude ? [Number(longitude), Number(latitude)] : [ 0, 0 ];

    const user = await User.create({
      name,
      mobile,
      email,
      password: hashedPassword,
      bloodGroup: bloodGroup || null,
      location: {
        type: 'Point',
        coordinates,
        address: address || '',
      },
    });

    await redis.set(
      `user:${user._id}`,
      JSON.stringify({ id: user._id, name: user.name, mobile: user.mobile, bloodGroup: user.bloodGroup, coordinates }),
      'EX',
      3600
    );

    res.status(201).json({
      success: true,
      message: 'Registration successful!',
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        bloodGroup: user.bloodGroup,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

//Login User
export const loginUser = async (req, res) => {
  try {
    const { emailOrMobile, password } = req.body;

    if (!emailOrMobile || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email/mobile and password' });
    }

    const user = await User.findOne({
      $or: [{ email: emailOrMobile.toLowerCase() }, { mobile: emailOrMobile }],
    });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    res.status(200).json({
      success: true,
      message: 'Login successful!',
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        bloodGroup: user.bloodGroup,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Forgot Password
export const sendForgotPasswordOtp = async (req, res) => {
  try {
    const { channel, target } = req.body; 

    if (!channel || !target) {
      return res.status(400).json({ success: false, message: 'Please select Email or Mobile and enter the value' });
    }

    const query = channel === 'email' ? { email: target.toLowerCase() } : { mobile: target };
    const user = await User.findOne(query);

    if (!user) {
      return res.status(404).json({ success: false, message: `No account found with this ${channel}` });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    await redis.set(`otp:${target.toLowerCase()}`, otp, 'EX', 600);

    if (channel === 'email') {
      await sendEmail({
        to: user.email,
        subject: 'RaktSetu - Password Reset OTP',
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
            <h2 style="color: #dc2626;">RaktSetu Password Reset</h2>
            <p>Hello <strong>${user.name}</strong>,</p>
            <p>Your 6-digit OTP to reset your password is:</p>
            <div style="font-size: 28px; font-weight: bold; color: #dc2626; letter-spacing: 4px; margin: 16px 0;">
              ${otp}
            </div>
            <p style="color: #6b7280; font-size: 13px;">This OTP is valid for 10 minutes. Do not share it with anyone.</p>
          </div>
        `,
      });

      return res.status(200).json({
        success: true,
        message: `OTP sent successfully to your email (${user.email})`,
      });
    } else {
      // Can use mobile setup but not used currently
      console.log(`Mobile otp generating`);

      return res.status(200).json({
        success: true,
        message: `otp sent to mobile)`,
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Password reset
export const resetPasswordWithOtp = async (req, res) => {
  try {
    const { target, otp, newPassword } = req.body;

    if (!target || !otp || !newPassword) {
      return res.status(400).json({ success: false, message: 'Target, OTP, and new password are required' });
    }

    const savedOtp = await redis.get(`otp:${target.toLowerCase()}`);
    if (!savedOtp || savedOtp !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
    }

    const user = await User.findOne({
      $or: [{ email: target.toLowerCase() }, { mobile: target }],
    });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    await redis.del(`otp:${target.toLowerCase()}`);

    res.status(200).json({
      success: true,
      message: 'Password updated successfully! You can now log in.',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
