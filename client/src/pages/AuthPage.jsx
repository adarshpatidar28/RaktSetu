import { useState } from 'react';
import { HeartPulse, MapPin, Mail, Phone, Lock, User, Droplet } from 'lucide-react';
import API from '../api';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { login } = useAuth();
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    emailOrMobile: '',
    password: '',
    bloodGroup: 'O+',
    longitude: '',
    latitude: '',
    address: '',
  });

  const [otpChannel, setOtpChannel] = useState('email');
  const [otpTarget, setOtpTarget] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setMessage({ type: 'error', text: 'Geolocation is not supported by your browser.' });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setFormData((prev) => ({
          ...prev,
          longitude: pos.coords.longitude,
          latitude: pos.coords.latitude,
        }));
        setMessage({ type: 'success', text: 'GPS Location captured successfully!' });
      },
      () => {
        setMessage({ type: 'error', text: 'Please allow location permission in your browser.' });
      }
    );
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      if (mode === 'register') {
        const res = await API.post('/auth/register', formData);
        login(res.data.user, res.data.token);
      } else if (mode === 'login') {
        const res = await API.post('/auth/login', {
          emailOrMobile: formData.emailOrMobile,
          password: formData.password,
        });
        login(res.data.user, res.data.token);
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Something went wrong' });
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    try {
      const res = await API.post('/auth/forgot-password', {
        channel: otpChannel,
        target: otpTarget,
      });
      setOtpSent(true);
      setMessage({ type: 'success', text: res.data.message });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to send OTP' });
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    try {
      const res = await API.post('/auth/reset-password', {
        target: otpTarget,
        otp: otpCode,
        newPassword,
      });
      setMessage({ type: 'success', text: res.data.message });
      setOtpSent(false);
      setMode('login');
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Invalid OTP' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col justify-center items-center px-4 py-10">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-50 border-2 border-red-600 mb-3">
          <HeartPulse className="w-9 h-9 text-red-600" />
        </div>
        <h1 className="text-4xl font-extrabold text-red-600 tracking-tight">RaktSetu</h1>
        <p className="text-red-500 font-medium mt-1">Connecting Lives, One Drop at a Time</p>
      </div>

      <div className="w-full max-w-md bg-white border-2 border-red-100 rounded-2xl shadow-lg p-8">
        {mode !== 'forgot' && (
          <div className="grid grid-cols-2 gap-2 bg-red-50 p-1 rounded-xl mb-6">
            <button
              type="button"
              onClick={() => { setMode('login'); setMessage({ type: '', text: '' }); }}
              className={`py-2 font-bold rounded-lg transition cursor-pointer ${
                mode === 'login' ? 'bg-red-600 text-white shadow' : 'text-red-600 hover:bg-red-100'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setMessage({ type: '', text: '' }); }}
              className={`py-2 font-bold rounded-lg transition cursor-pointer ${
                mode === 'register' ? 'bg-red-600 text-white shadow' : 'text-red-600 hover:bg-red-100'
              }`}
            >
              Register
            </button>
          </div>
        )}

        {message.text && (
          <div
            className={`mb-4 p-3 rounded-lg text-sm font-medium ${
              message.type === 'error'
                ? 'bg-red-50 text-red-700 border border-red-200'
                : 'bg-green-50 text-green-700 border border-green-200'
            }`}
          >
            {message.text}
          </div>
        )}

        {mode !== 'forgot' ? (
          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-red-700 mb-1">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-red-500 absolute left-3 top-3.5" />
                    <input
                      type="text"
                      name="name"
                      required
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full pl-10 pr-3 py-2.5 border border-red-200 rounded-lg text-red-900 focus:outline-none focus:border-red-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-red-700 mb-1">Mobile Number</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-red-500 absolute left-3 top-3.5" />
                    <input
                      type="tel"
                      name="mobile"
                      required
                      placeholder="Enter 10-digit mobile number"
                      value={formData.mobile}
                      onChange={handleChange}
                      className="w-full pl-10 pr-3 py-2.5 border border-red-200 rounded-lg text-red-900 focus:outline-none focus:border-red-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-red-700 mb-1">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-red-500 absolute left-3 top-3.5" />
                    <input
                      type="email"
                      name="email"
                      required
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full pl-10 pr-3 py-2.5 border border-red-200 rounded-lg text-red-900 focus:outline-none focus:border-red-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-semibold text-red-700 mb-1">Blood Group</label>
                    <div className="relative">
                      <Droplet className="w-4 h-4 text-red-500 absolute left-3 top-3.5" />
                      <select
                        name="bloodGroup"
                        value={formData.bloodGroup}
                        onChange={handleChange}
                        className="w-full pl-9 pr-3 py-2.5 border border-red-200 rounded-lg text-red-900 bg-white focus:outline-none focus:border-red-600"
                      >
                        {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                          <option key={bg} value={bg}>{bg}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-red-700 mb-1">Your Location</label>
                    <button
                      type="button"
                      onClick={detectLocation}
                      className="w-full py-2.5 px-2 bg-red-50 border border-red-300 text-red-700 font-semibold rounded-lg text-xs flex items-center justify-center gap-1 hover:bg-red-100 cursor-pointer"
                    >
                      <MapPin className="w-4 h-4" />
                      {formData.latitude ? 'Location Saved' : 'Detect GPS'}
                    </button>
                  </div>
                </div>
              </>
            )}

            {mode === 'login' && (
              <div>
                <label className="block text-sm font-semibold text-red-700 mb-1">Email or Mobile Number</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-red-500 absolute left-3 top-3.5" />
                  <input
                    type="text"
                    name="emailOrMobile"
                    required
                    placeholder="Enter registered email or mobile"
                    value={formData.emailOrMobile}
                    onChange={handleChange}
                    className="w-full pl-10 pr-3 py-2.5 border border-red-200 rounded-lg text-red-900 focus:outline-none focus:border-red-600"
                  />
                </div>
              </div>
            )}

<div>
              <label className="block text-sm font-semibold text-red-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-red-500 absolute left-3 top-3.5" />
                <input
                  type="password"
                  name="password"
                  required
                  placeholder="Enter password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full pl-10 pr-3 py-2.5 border border-red-200 rounded-lg text-red-900 focus:outline-none focus:border-red-600"
                />
              </div>
            </div>

            {mode === 'login' && (
              <div className="text-right">
                <button
                  type="button"
                  onClick={() => { setMode('forgot'); setMessage({ type: '', text: '' }); }}
                  className="text-sm font-semibold text-red-600 hover:underline cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow transition cursor-pointer"
            >
              {loading ? 'Please wait...' : mode === 'login' ? 'Login to RaktSetu' : 'Create Account'}
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-red-600">Reset Password via OTP</h2>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setOtpChannel('email')}
                className={`py-2 rounded-lg font-semibold text-sm border cursor-pointer ${
                  otpChannel === 'email'
                    ? 'bg-red-600 text-white border-red-600'
                    : 'bg-white text-red-600 border-red-200'
                }`}
              >
                Send to Email
              </button>
              <button
                type="button"
                onClick={() => setOtpChannel('mobile')}
                className={`py-2 rounded-lg font-semibold text-sm border cursor-pointer ${
                  otpChannel === 'mobile'
                    ? 'bg-red-600 text-white border-red-600'
                    : 'bg-white text-red-600 border-red-200'
                }`}
              >
                Send to Phone No.
              </button>
            </div>

            {!otpSent ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <input
                  type={otpChannel === 'email' ? 'email' : 'tel'}
                  required
                  placeholder={otpChannel === 'email' ? 'Enter your registered email' : 'Enter registered mobile no.'}
                  value={otpTarget}
                  onChange={(e) => setOtpTarget(e.target.value)}
                  className="w-full px-3 py-2.5 border border-red-200 rounded-lg text-red-900 focus:outline-none focus:border-red-600"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl cursor-pointer"
                >
                  {loading ? 'Sending OTP...' : 'Send 6-Digit OTP'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <input
                  type="text"
                  required
                  placeholder="Enter 6-digit OTP"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="w-full px-3 py-2.5 border border-red-200 rounded-lg text-red-900 focus:outline-none focus:border-red-600"
                />
                <input
                  type="password"
                  required
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2.5 border border-red-200 rounded-lg text-red-900 focus:outline-none focus:border-red-600"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl cursor-pointer"
                >
                  {loading ? 'Resetting...' : 'Verify OTP & Update Password'}
                </button>
              </form>
            )}

            <button
              type="button"
              onClick={() => { setMode('login'); setOtpSent(false); setMessage({ type: '', text: '' }); }}
              className="w-full text-center text-sm font-semibold text-red-600 hover:underline mt-2 cursor-pointer"
            >
              Back to Login
            </button>
          </div>
        )}
      </div>
    </div>
  );
}




