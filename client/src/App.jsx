import { useState } from 'react';
import { useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import FindDonorPage from './pages/FindDonorPage';
import TrackRequestPage from './pages/TrackRequestPage';
import AdminPage from './pages/AdminPage';

export default function App() {
  const { user } = useAuth();
  const [activePage, setActivePage] = useState('home');
  const [trackedRequestId, setTrackedRequestId] = useState('');

  if (!user) {
    return <AuthPage />;
  }

  const handleRequestCreated = (newRequestId) => {
    setTrackedRequestId(newRequestId);
    setActivePage('track');
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar activePage={activePage} setActivePage={setActivePage} />

      {activePage === 'home' && <HomePage setActivePage={setActivePage} />}
      {activePage === 'find' && <FindDonorPage onRequestCreated={handleRequestCreated} />}
      {activePage === 'track' && <TrackRequestPage initialRequestId={trackedRequestId} />}
      {activePage === 'admin' && user.role === 'admin' && <AdminPage />}
    </div>
  );
}


