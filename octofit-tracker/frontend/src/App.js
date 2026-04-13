import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import ActivityLog from './components/ActivityLog';
import Leaderboard from './components/Leaderboard';
import Teams from './components/Teams';
import HealthTips from './components/HealthTips';
import Profile from './components/Profile';
import Login from './components/Login';

function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('octofit_user');
    return saved ? JSON.parse(saved) : null;
  });

  const handleLogin = (user) => {
    setCurrentUser(user);
    localStorage.setItem('octofit_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('octofit_user');
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Router>
      <Navbar user={currentUser} onLogout={handleLogout} />
      <div className="container py-4">
        <Routes>
          <Route path="/" element={<Dashboard user={currentUser} />} />
          <Route path="/activities" element={<ActivityLog user={currentUser} />} />
          <Route path="/leaderboard" element={<Leaderboard user={currentUser} />} />
          <Route path="/teams" element={<Teams user={currentUser} />} />
          <Route path="/health-tips" element={<HealthTips user={currentUser} />} />
          <Route path="/profile" element={<Profile user={currentUser} onUpdate={handleLogin} />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
