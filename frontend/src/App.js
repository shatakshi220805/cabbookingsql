import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import BookCab from './pages/BookCab';
import MyRides from './pages/MyRides';
import Payments from './pages/Payments';
import Reviews from './pages/Reviews';
import Profile from './pages/Profile';
import './index.css';

function AppInner() {
  const { user, loading } = useAuth();
  const [page, setPage] = useState('dashboard');

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🚖</div>
        <span className="spinner" />
      </div>
    </div>
  );

  if (!user) return <Auth />;

  const pages = {
    dashboard: <Dashboard setPage={setPage} />,
    book: <BookCab setPage={setPage} />,
    rides: <MyRides />,
    payments: <Payments />,
    reviews: <Reviews />,
    profile: <Profile setPage={setPage} />,
  };

  return (
    <div className="app">
      <Sidebar page={page} setPage={setPage} />
      <main className="main">
        {pages[page] || pages.dashboard}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
