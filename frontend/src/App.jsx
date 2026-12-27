
import './App.css';

import Analytics from './components/Analytics';
import Alerts from './components/Alerts';
import LiveMap from './components/LiveMap';
import Traffic from './components/Traffic';
import AirQuality from './components/AirQuality';
import WasteManagement from './components/WasteManagement';
import Complaints from './components/Complaints';
import BackendStatus from './components/BackendStatus';

import { useState, useEffect } from 'react';

function App() {
  const [activeSection, setActiveSection] = useState('overview');

  const [lastUpdated, setLastUpdated] = useState(
    new Date().toLocaleTimeString()
  );

  const [complaints, setComplaints] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [statsError, setStatsError] = useState('');

  const menuItems = [
    { icon: '◫', name: 'Overview', target: 'overview' },
    { icon: '🚦', name: 'Traffic Monitoring', target: 'traffic' },
    { icon: '☁', name: 'Air Quality', target: 'air-quality' },
    { icon: '♻', name: 'Waste Management', target: 'waste' },
    { icon: '⚠', name: 'Civic Complaints', target: 'complaints' },
    { icon: '🔔', name: 'Recent Alerts', target: 'alerts' },
    { icon: '⌁', name: 'Live Map', target: 'live-map' },
    { icon: '▤', name: 'Reports', target: 'analytics' },
  ];

  // Fetch complaint data from Python backend
  const fetchDashboardData = async () => {
    try {
      const response = await fetch(
        'http://127.0.0.1:8000/api/complaints'
      );

      if (!response.ok) {
        throw new Error('Could not fetch dashboard data');
      }

      const data = await response.json();

      setComplaints(data);
      setStatsError('');
      setLastUpdated(new Date().toLocaleTimeString());

    } catch (error) {
      setStatsError('Unable to load complaint statistics.');
    } finally {
      setLoadingStats(false);
    }
  };

  // Load data when dashboard opens
  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Refresh dashboard data
  const handleRefresh = async () => {
    setLoadingStats(true);
    await fetchDashboardData();
  };

  // Calculate complaint statistics
  const totalComplaints = complaints.length;

  const pendingComplaints = complaints.filter(
    (item) => item.status === 'Pending'
  ).length;

  const inProgressComplaints = complaints.filter(
    (item) => item.status === 'In Progress'
  ).length;

  const resolvedComplaints = complaints.filter(
    (item) => item.status === 'Resolved'
  ).length;


// Detect active section while scrolling
useEffect(() => {
  const handleScroll = () => {
    const sections = menuItems
      .map((item) => document.getElementById(item.target))
      .filter(Boolean)
      .sort(
        (a, b) =>
          a.getBoundingClientRect().top -
          b.getBoundingClientRect().top
      );

    let currentSection = 'overview';

    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= 150) {
        currentSection = section.id;
      }
    });

    setActiveSection(currentSection);
  };

  window.addEventListener('scroll', handleScroll);
  handleScroll();

  return () => {
    window.removeEventListener('scroll', handleScroll);
  };
}, []);

  return (
    <div className="app-container">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">S</div>
          <div>
            <h2>SmartCity AI</h2>
            <p>INTELLIGENT CITY SYSTEM</p>
          </div>
        </div>

        <div className="menu-heading">MAIN MENU</div>

        <nav className="navigation">
          {menuItems.map((item) => (
            <a
              href={`#${item.target}`}
              className={`nav-item ${
                activeSection === item.target ? 'active' : ''
              }`}
              key={item.name}
              onClick={() => setActiveSection(item.target)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.name}</span>
            </a>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="admin-avatar">A</div>
          <div>
            <h4>City Administrator</h4>
            <p>System Admin</p>
          </div>
        </div>

      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Topbar */}
        <header className="topbar">
          <div>
            <h2>City Overview</h2>
            <p>Monitor your city's activities and performance.</p>
          </div>

          <div className="system-status">
            <span className="status-dot"></span>
            SYSTEM ONLINE
          </div>
        </header>

        {/* Overview */}
        <section className="welcome-section" id="overview">
          <div>
            <h1>Smart City Dashboard</h1>
            <p>
              Welcome back, Administrator. Here's what's happening today.
            </p>
          </div>

          <div>
            <button
              className="refresh-button"
              onClick={handleRefresh}
              disabled={loadingStats}
            >
              ↻ {loadingStats ? 'Loading...' : 'Refresh Data'}
            </button>

            <p className="last-updated">
              Last updated: {lastUpdated}
            </p>
          </div>
        </section>

        {/* Python Backend Connection */}
        <BackendStatus />

        {/* Dynamic Complaint Statistics */}
        <section className="stats-grid">

          <div className="stat-card">
            <p>Total Complaints</p>
            <h2>{loadingStats ? '...' : totalComplaints}</h2>
            <span>All reported incidents</span>
          </div>

          <div className="stat-card">
            <p>Pending Complaints</p>
            <h2>{loadingStats ? '...' : pendingComplaints}</h2>
            <span>Awaiting action</span>
          </div>

          <div className="stat-card">
            <p>In Progress</p>
            <h2>{loadingStats ? '...' : inProgressComplaints}</h2>
            <span>Currently being handled</span>
          </div>

          <div className="stat-card">
            <p>Resolved Complaints</p>
            <h2>{loadingStats ? '...' : resolvedComplaints}</h2>
            <span>Successfully resolved</span>
          </div>

        </section>

        {statsError && (
          <p style={{ color: '#dc2626', marginTop: '10px' }}>
            {statsError}
          </p>
        )}

        {/* Dashboard Components */}
        <Analytics />
        <Traffic />
        <AirQuality />
        <WasteManagement />
        <Complaints onComplaintsChange={fetchDashboardData} />
        <LiveMap />
        <Alerts />

      </main>
    </div>
  );
}

export default App;
