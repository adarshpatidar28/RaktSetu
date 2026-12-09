import { useState } from 'react';
import { ShieldCheck, Upload, Clock } from 'lucide-react';
import API from '../api';

export default function AdminPage() {
  const [donorName, setDonorName] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [caption, setCaption] = useState('Thank you for saving a life!');
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState('');

  const [cooldownTarget, setCooldownTarget] = useState('');
  const [cooldownMsg, setCooldownMsg] = useState('');

  const handleUploadDonor = async (e) => {
    e.preventDefault();
    if (!imageFile) {
      setUploadMsg('Please select an image file first.');
      return;
    }

    setUploading(true);
    setUploadMsg('');
    try {
      const formData = new FormData();
      formData.append('donorName', donorName);
      formData.append('bloodGroup', bloodGroup);
      formData.append('caption', caption);
      formData.append('image', imageFile);

      const res = await API.post('/admin/past-donors', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setUploadMsg(`Success: ${res.data.message}`);
      setDonorName('');
      setImageFile(null);
    } catch (err) {
      setUploadMsg(`Error: ${err.response?.data?.message || 'Upload failed'}`);
    } finally {
      setUploading(false);
    }
  };

  const handleMarkCooldown = async (e) => {
    e.preventDefault();
    setCooldownMsg('');
    try {
      const res = await API.post('/admin/mark-donated', {
        emailOrMobile: cooldownTarget,
      });
      setCooldownMsg(`Success: ${res.data.message}`);
      setCooldownTarget('');
    } catch (err) {
      setCooldownMsg(`Error: ${err.response?.data?.message || 'User not found'}`);
    }
  };

  return (
    <div className="min-h-screen bg-white py-10 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-8 h-8 text-red-600" />
          <h1 className="text-3xl font-extrabold text-red-600">Admin Control Panel</h1>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-white border-2 border-red-100 rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-red-600 flex items-center gap-2 mb-4">
              <Upload className="w-5 h-5" /> Add Past Donor to Hall of Fame
            </h2>

            {uploadMsg && (
              <p className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm font-semibold">
                {uploadMsg}
              </p>
            )}

            <form onSubmit={handleUploadDonor} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-red-600 mb-1">Donor Name</label>
                <input
                  type="text"
                  required
                  placeholder="Enter donor's full name"
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  className="w-full px-3 py-2 border border-red-200 rounded-lg text-red-900"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-red-600 mb-1">Blood Group</label>
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full px-3 py-2 border border-red-200 rounded-lg text-red-900 bg-white"
                >
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-red-600 mb-1">Appreciation Caption</label>
                <input
                  type="text"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="w-full px-3 py-2 border border-red-200 rounded-lg text-red-900"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-red-600 mb-1">Donor Photo</label>
                <input
                  type="file"
                  accept="image/*"
                  required
                  onChange={(e) => setImageFile(e.target.files[0])}
                  className="w-full text-sm text-red-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-red-600 file:text-white file:font-bold hover:file:bg-red-700"
                />
              </div>

              <button
                type="submit"
                disabled={uploading}
                className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition cursor-pointer"
              >
                {uploading ? 'Uploading to Cloudinary...' : 'Upload Donor Card'}
              </button>
            </form>
          </div>

          <div className="bg-white border-2 border-red-100 rounded-2xl p-6 shadow-sm h-fit">
            <h2 className="text-xl font-bold text-red-600 flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5" /> Activate 120-Day Donor Cooldown
            </h2>
            <p className="text-xs text-red-500 mb-4">
              Enter the email or mobile number of a donor who completed a donation today. RaktSetu will automatically pause blood alerts to them for 120 days.
            </p>

            {cooldownMsg && (
              <p className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 text-sm font-semibold">
                {cooldownMsg}
              </p>
            )}

            <form onSubmit={handleMarkCooldown} className="space-y-4">
              <input
                type="text"
                required
                placeholder="Donor's registered email or mobile no."
                value={cooldownTarget}
                onChange={(e) => setCooldownTarget(e.target.value)}
                className="w-full px-3 py-2.5 border border-red-200 rounded-lg text-red-900"
              />
              <button
                type="submit"
                className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl transition cursor-pointer"
              >
                Mark Donated Today (120-Day Rest)
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
