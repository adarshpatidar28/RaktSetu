import { useState } from 'react';
import { Droplet, MapPin, Building2, Send } from 'lucide-react';
import API from '../api';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function FindDonorPage({ onRequestCreated }) {
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [hospitalName, setHospitalName] = useState('');
  const [longitude, setLongitude] = useState('');
  const [latitude, setLatitude] = useState('');
  const [acknowledged, setAcknowledged] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  const [createdId, setCreatedId] = useState('');
  const [copied, setCopied] = useState(false);

  const copyRequestId = () => {
    navigator.clipboard.writeText(createdId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const detectGPS = () => {
    if (!navigator.geolocation) {
      setStatusMsg({ type: 'error', text: 'Geolocation is not supported by your browser.' });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLongitude(pos.coords.longitude);
        setLatitude(pos.coords.latitude);
        setStatusMsg({ type: 'success', text: 'Current hospital/patient location captured!' });
      },
      () => {
        setStatusMsg({ type: 'error', text: 'Please enable location access in your browser.' });
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!acknowledged) {
      setStatusMsg({ type: 'error', text: 'Please tick the acknowledgment box before submitting.' });
      return;
    }
    if (!longitude || !latitude) {
      setStatusMsg({ type: 'error', text: 'Please click "Detect Current GPS Location" first.' });
      return;
    }

    setLoading(true);
    setStatusMsg({ type: '', text: '' });

    try {
      const res = await API.post('/requests', {
        bloodGroup,
        hospitalName,
        longitude: Number(longitude),
        latitude: Number(latitude),
        acknowledgmentAccepted: acknowledged,
      });

      const createdRequest = res.data.request;
      localStorage.setItem('raktsetu_last_request_id', createdRequest._id);
      setCreatedId(createdRequest._id);

      setStatusMsg({
        type: 'success',
        text: 'Request Done! Finding the nearest donors within 1 km to 10 km...',
      });
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: err.response?.data?.message || 'Could not submit request.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white py-10 px-4">
      <div className="max-w-xl mx-auto bg-white border-2 border-red-100 rounded-2xl shadow-lg p-8">
        <div className="flex items-center gap-3 mb-2">
          <Droplet className="w-7 h-7 text-red-600 fill-red-600" />
          <h1 className="text-2xl font-extrabold text-red-600">Find a Blood Donor</h1>
        </div>
        <p className="text-red-500 text-sm mb-6">
          Select the required blood group and hospital location. Eligible donors nearby will be alerted immediately.
        </p>

        {statusMsg.text && (
          <div
            className={`mb-5 p-3.5 rounded-xl text-sm font-semibold ${
              statusMsg.type === 'error'
                ? 'bg-red-50 text-red-700 border border-red-200'
                : 'bg-green-50 text-green-700 border border-green-200'
            }`}
          >
            {statusMsg.text}
          </div>
        )}

        {createdId && (
          <div className="mb-6 p-4 bg-red-50 border-2 border-red-600 rounded-xl space-y-3">
            <p className="text-xs font-bold uppercase text-red-500">Your Tracking Request ID</p>
            <div className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-lg border border-red-200">
              <span className="font-mono text-sm font-bold text-red-700 select-all">{createdId}</span>
              <button
                type="button"
                onClick={copyRequestId}
                className="px-3 py-1 bg-red-600 text-white text-xs font-bold rounded-md cursor-pointer"
              >
                {copied ? 'Copied!' : 'Copy ID'}
              </button>
            </div>
            <button
              type="button"
              onClick={() => onRequestCreated(createdId)}
              className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg text-sm cursor-pointer"
            >
              Open Live Request Tracker →
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-red-600 mb-2">
              1. Select Required Blood Type
            </label>
            <div className="grid grid-cols-4 gap-2.5">
              {BLOOD_GROUPS.map((bg) => (
                <button
                  type="button"
                  key={bg}
                  onClick={() => setBloodGroup(bg)}
                  className={`py-3 rounded-xl font-extrabold text-base border-2 transition cursor-pointer ${
                    bloodGroup === bg
                      ? 'bg-red-600 text-white border-red-600 shadow'
                      : 'bg-white text-red-600 border-red-200 hover:bg-red-50'
                  }`}
                >
                  {bg}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-red-600 mb-1.5">
              2. Hospital Name or Nearby Landmark
            </label>
            <div className="relative">
              <Building2 className="w-5 h-5 text-red-500 absolute left-3 top-3" />
              <input
                type="text"
                required
                placeholder="e.g., Apollo Hospital, Jubilee Hills"
                value={hospitalName}
                onChange={(e) => setHospitalName(e.target.value)}
                className="w-full pl-10 pr-3 py-2.5 border-2 border-red-200 rounded-xl text-red-900 focus:outline-none focus:border-red-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-red-600 mb-1.5">
              3. Patient / Hospital GPS Coordinates
            </label>
            <button
              type="button"
              onClick={detectGPS}
              className="w-full py-3 px-4 bg-red-50 border-2 border-red-300 text-red-600 font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-red-100 transition cursor-pointer"
            >
              <MapPin className="w-5 h-5" />
              {latitude
                ? `Location Captured (${Number(latitude).toFixed(4)}, ${Number(longitude).toFixed(4)})`
                : 'Detect Current GPS Location'}
            </button>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={acknowledged}
                onChange={(e) => setAcknowledged(e.target.checked)}
                className="mt-1 w-5 h-5 accent-red-600 cursor-pointer"
              />
              <span className="text-xs sm:text-sm text-red-700 font-medium leading-relaxed">
                I acknowledge that this is a genuine medical blood requirement and consent to sharing my name, contact number, and hospital location with nearby registered donors.
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={!acknowledged || loading}
            className={`w-full py-3.5 rounded-xl font-extrabold text-white flex items-center justify-center gap-2 shadow transition ${
              acknowledged && !loading
                ? 'bg-red-600 hover:bg-red-700 cursor-pointer'
                : 'bg-red-300 cursor-not-allowed'
            }`}
          >
            <Send className="w-5 h-5" />
            {loading ? 'Submitting Request...' : 'Submit Blood Request'}
          </button>
        </form>
      </div>
    </div>
  );
}

