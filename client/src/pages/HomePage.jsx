import { useEffect, useState } from 'react';
import { Droplet, HeartHandshake, Search, Activity, Award, ShieldAlert } from 'lucide-react';
import API from '../api';
import { useAuth } from '../context/AuthContext';

export default function HomePage({ setActivePage }) {
  const { user } = useAuth();
  const [pastDonors, setPastDonors] = useState([]);
  const [loadingDonors, setLoadingDonors] = useState(true);

  useEffect(() => {
    const fetchHallOfFame = async () => {
      try {
        const res = await API.get('/admin/past-donors');
        setPastDonors(res.data.donors || []);
      } catch (err) {
        console.error('Failed to load past donors:', err);
      } finally {
        setLoadingDonors(false);
      }
    };
    fetchHallOfFame();
  }, []);

  return (
    <div className="bg-white min-h-screen text-red-600">
      <section className="max-w-6xl mx-auto px-4 py-12 grid md:grid-cols-2 gap-10 items-center">
        <div>
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-200 text-red-600 text-xs font-bold uppercase tracking-wider mb-4">
            <Droplet className="w-4 h-4 fill-red-600" /> Welcome, {user?.name}
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-red-600 leading-tight">
            Every Drop of Blood Connects a Life.
          </h1>
          <p className="text-red-500 text-lg mt-4 leading-relaxed">
            RaktSetu alerts verified blood donors within 1 km to 10 km in seconds and connects families directly with lifesavers in real time.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <button
              onClick={() => setActivePage('find')}
              className="flex items-center gap-2 px-6 py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-md transition cursor-pointer"
            >
              <Search className="w-5 h-5" /> Find a Blood Donor
            </button>

            <button
              onClick={() => setActivePage('track')}
              className="flex items-center gap-2 px-6 py-3.5 bg-white border-2 border-red-600 text-red-600 hover:bg-red-50 font-bold rounded-xl transition cursor-pointer"
            >
              <Activity className="w-5 h-5" /> Track Live Request
            </button>
          </div>
        </div>

        <div className="bg-red-50 border-2 border-red-100 rounded-3xl p-8 flex flex-col items-center text-center shadow-sm">
          <svg
            viewBox="0 0 200 200"
            className="w-44 h-44 mb-4"
            fill="none"
            xmlns="http://w3.org"
          >
            <circle cx="100" cy="100" r="90" fill="#FFFFFF" stroke="#DC2626" strokeWidth="4" />
            <path
              d="M100 35C100 35 55 88 55 120C55 144.853 75.1472 165 100 165C124.853 165 145 144.853 145 120C145 88 100 35 100 35Z"
              fill="#DC2626"
            />
            <path
              d="M100 95V135M80 115H120"
              stroke="#FFFFFF"
              strokeWidth="10"
              strokeLinecap="round"
            />
          </svg>
          <h3 className="text-xl font-extrabold text-red-600">120-Day Safe Donor Protection</h3>
          <p className="text-red-500 text-sm mt-2 max-w-sm">
            Our matching engine protects donors who donated within the last 120 days while expanding search radiuses from 1 km up to 10 km.
          </p>
        </div>
      </section>

      <section className="bg-red-50/60 border-y border-red-100 py-10">
        <div className="max-w-6xl mx-auto px-4 grid sm:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-red-100 shadow-xs">
            <Search className="w-8 h-8 text-red-600 mb-3" />
            <h3 className="font-bold text-lg text-red-600">1 km to 10 km Auto-Search</h3>
            <p className="text-sm text-red-500 mt-1">
              Starts at 1 km and automatically expands by 1 km until at least 10 eligible donors are alerted.
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-red-100 shadow-xs">
            <HeartHandshake className="w-8 h-8 text-red-600 mb-3" />
            <h3 className="font-bold text-lg text-red-600">One-Click Email Response</h3>
            <p className="text-sm text-red-500 mt-1">
              Donors receive hospital details and confirm availability with a single click right from their inbox.
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-red-100 shadow-xs">
            <ShieldAlert className="w-8 h-8 text-red-600 mb-3" />
            <h3 className="font-bold text-lg text-red-600">Instant Contact Reveal</h3>
            <p className="text-sm text-red-500 mt-1">
              The moment a donor accepts, their name and phone number appear live on your tracking dashboard.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-14">
        <div className="flex items-center gap-3 mb-2">
          <Award className="w-8 h-8 text-red-600" />
          <h2 className="text-3xl font-extrabold text-red-600">Our Lifesavers — Past Donors Hall of Fame</h2>
        </div>
        <p className="text-red-500 mb-8">
          Honoring and respecting the real heroes who stepped forward to donate blood through RaktSetu.
        </p>

        {loadingDonors ? (
          <p className="text-red-500 font-semibold">Loading our lifesavers...</p>
        ) : pastDonors.length === 0 ? (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center text-red-600">
            No past donor entries added yet. Admins can upload donor photos from the Admin Panel!
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {pastDonors.map((donor) => (
              <div
                key={donor._id}
                className="bg-white border-2 border-red-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition"
              >
                <div className="h-52 w-full bg-red-50 relative">
                  <img
                    src={donor.imageUrl}
                    alt={donor.donorName}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 right-3 bg-red-600 text-white font-extrabold text-xs px-3 py-1 rounded-full shadow">
                    {donor.bloodGroup}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-extrabold text-lg text-red-600">{donor.donorName}</h3>
                  <p className="text-xs text-red-500 mt-1">{donor.caption}</p>
                  <p className="text-[11px] text-red-400 mt-3 font-medium">
                    Donated on {new Date(donor.donationDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

