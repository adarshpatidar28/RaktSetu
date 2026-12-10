import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { Activity, CheckCircle2, PhoneCall, UserCheck, Search } from 'lucide-react';
import API from '../api';

export default function TrackRequestPage({ initialRequestId }) {
  const [requestId, setRequestId] = useState(
    initialRequestId || localStorage.getItem('raktsetu_last_request_id') || ''
  );
  const [requestData, setRequestData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchRequestDetails = async (idToFetch) => {
    if (!idToFetch) return;
    setLoading(true);
    setError('');
    try {
      const res = await API.get(`/requests/${idToFetch}`);
      setRequestData(res.data.request);
    } catch (err) {
      setError(err.response?.data?.message || 'Request not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (requestId) {
      fetchRequestDetails(requestId);
    }
  }, [requestId]);

  useEffect(() => {
    if (!requestId) return;

    const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000');

    socket.emit('joinRequestRoom', requestId);

    socket.on('requestStatusUpdated', (updatedReq) => {
      setRequestData(updatedReq);
    });

    socket.on('donorAccepted', (updatedReq) => {
      setRequestData(updatedReq);
    });

    return () => {
      socket.disconnect();
    };
  }, [requestId]);

  const steps = ['Request Submitted', 'Searching Donors', 'Donor Found'];
  const currentStepIndex = requestData ? steps.indexOf(requestData.status) : -1;

  return (
    <div className="min-h-screen bg-white py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-2">
          <Activity className="w-7 h-7 text-red-600" />
          <h1 className="text-2xl font-extrabold text-red-600">Track Blood Request Live</h1>
        </div>
        <p className="text-red-500 text-sm mb-6">
          Status updates automatically in real time as soon as a donor responds to the email alert.
        </p>

        <div className="flex gap-2 mb-8">
          <input
            type="text"
            placeholder="Paste your Request ID here..."
            value={requestId}
            onChange={(e) => setRequestId(e.target.value)}
            className="flex-1 px-4 py-2.5 border-2 border-red-200 rounded-xl text-red-900 focus:outline-none focus:border-red-600"
          />
          <button
            onClick={() => fetchRequestDetails(requestId)}
            className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl flex items-center gap-2 cursor-pointer"
          >
            <Search className="w-4 h-4" /> Track
          </button>
        </div>

        {loading && <p className="text-red-600 font-semibold">Fetching live request status...</p>}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl font-medium">
            {error}
          </div>
        )}

        {requestData && (
          <div className="bg-white border-2 border-red-100 rounded-2xl shadow-lg p-6 sm:p-8 space-y-8">
            <div className="flex flex-wrap justify-between items-center gap-4 border-b border-red-100 pb-4">
              <div>
                <p className="text-xs font-bold uppercase text-red-400">Hospital / Location</p>
                <h2 className="text-xl font-extrabold text-red-600">{requestData.hospitalName}</h2>
                <p className="text-xs text-red-500 mt-1">
                  Search Radius Reached: <strong>{requestData.currentSearchRadiusKm} km</strong>
                </p>
              </div>
              <div className="bg-red-600 text-white px-4 py-2 rounded-xl font-extrabold text-xl">
                {requestData.bloodGroup}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-red-600 mb-4 uppercase tracking-wider">
                Live Request Status
              </h3>
              <div className="grid grid-cols-3 gap-3">
                {steps.map((step, idx) => {
                  const isCompleted = idx <= currentStepIndex;
                  return (
                    <div
                      key={step}
                      className={`p-4 rounded-xl border-2 text-center transition ${
                        isCompleted
                          ? 'bg-red-600 text-white border-red-600 shadow'
                          : 'bg-red-50/50 text-red-400 border-red-100'
                      }`}
                    >
                      <CheckCircle2 className="w-6 h-6 mx-auto mb-1.5" />
                      <p className="text-xs sm:text-sm font-bold">{step}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-extrabold text-red-600 mb-3 flex items-center gap-2">
                <UserCheck className="w-5 h-5" />
                Donors Who Accepted ({requestData.acceptedDonors?.length || 0})
              </h3>

              {!requestData.acceptedDonors || requestData.acceptedDonors.length === 0 ? (
                <div className="bg-red-50 border border-red-200 rounded-xl p-5 text-center text-red-600 text-sm font-medium">
                  Searching nearby donors... Their name and phone number will appear right here as soon as someone clicks "Yes, I am happy to donate".
                </div>
              ) : (
                <div className="space-y-3">
                  {requestData.acceptedDonors.map((donor, idx) => (
                    <div
                      key={idx}
                      className="flex flex-wrap items-center justify-between gap-4 p-4 bg-green-50 border-2 border-green-500 rounded-xl"
                    >
                      <div>
                        <p className="font-extrabold text-green-900 text-lg">{donor.name}</p>
                        <p className="text-sm text-green-700 font-semibold">
                          Contact: {donor.mobile}
                        </p>
                      </div>
                      <a
                        href={`tel:${donor.mobile}`}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg text-sm"
                      >
                        <PhoneCall className="w-4 h-4" /> Call Donor
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
