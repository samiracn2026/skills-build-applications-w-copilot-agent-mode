import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getUserStats, getActivities, getCurrentWeekLeaderboard } from '../services/api';

export default function Dashboard({ user }) {
  const [stats, setStats] = useState(null);
  const [recentActivities, setRecentActivities] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, activitiesRes, lbRes] = await Promise.all([
          getUserStats(user.id),
          getActivities({ user_id: user.id }),
          getCurrentWeekLeaderboard(),
        ]);
        setStats(statsRes.data);
        setRecentActivities(activitiesRes.data.slice(0, 5));
        setLeaderboard(lbRes.data.entries.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user.id]);

  const activityEmoji = {
    running: '🏃', walking: '🚶', cycling: '🚴', swimming: '🏊',
    strength_training: '💪', yoga: '🧘', hiit: '⚡', other: '🏋️',
  };

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-success"></div></div>;

  return (
    <div>
      <div className="page-header d-flex justify-content-between align-items-center">
        <div>
          <h2>Welcome back, {user.first_name || user.username}! 👋</h2>
          <p className="text-muted mb-0">Here's your fitness summary</p>
        </div>
        <Link to="/activities" className="btn btn-success">+ Log Activity</Link>
      </div>

      {/* Stats Row */}
      {stats && (
        <div className="row g-3 mb-4">
          {[
            { value: stats.total_activities_7d, label: 'Workouts This Week' },
            { value: stats.total_activities_30d, label: 'Workouts This Month' },
            { value: `${stats.total_minutes_30d}m`, label: 'Minutes Active (30d)' },
            { value: stats.total_calories_30d.toLocaleString(), label: 'Calories Burned (30d)' },
          ].map((s, i) => (
            <div className="col-6 col-md-3" key={i}>
              <div className="card stat-card">
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="row g-4">
        {/* Recent Activities */}
        <div className="col-md-7">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center bg-white">
              <span>Recent Activities</span>
              <Link to="/activities" className="btn btn-sm btn-outline-success">View All</Link>
            </div>
            <div className="card-body p-0">
              {recentActivities.length === 0 ? (
                <div className="p-4 text-center text-muted">
                  No activities yet. <Link to="/activities">Log your first workout!</Link>
                </div>
              ) : (
                <ul className="list-group list-group-flush">
                  {recentActivities.map(act => (
                    <li key={act.id} className="list-group-item d-flex align-items-center gap-3">
                      <span style={{ fontSize: '1.5rem' }}>{activityEmoji[act.activity_type] || '🏋️'}</span>
                      <div className="flex-grow-1">
                        <div className="fw-semibold text-capitalize">{act.activity_type.replace('_', ' ')}</div>
                        <small className="text-muted">{act.date}</small>
                      </div>
                      <div className="text-end">
                        <div className="fw-semibold">{act.duration_minutes} min</div>
                        <small className="text-muted">{act.calories_burned} kcal</small>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* This Week's Leaderboard */}
        <div className="col-md-5">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center bg-white">
              <span>This Week's Leaders</span>
              <Link to="/leaderboard" className="btn btn-sm btn-outline-success">Full Board</Link>
            </div>
            <div className="card-body p-0">
              {leaderboard.length === 0 ? (
                <div className="p-4 text-center text-muted">No entries yet this week.</div>
              ) : (
                <ul className="list-group list-group-flush">
                  {leaderboard.map((entry, i) => (
                    <li key={entry.id} className="list-group-item d-flex align-items-center gap-3">
                      <span className={`leaderboard-rank ${i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : ''}`}>
                        #{i + 1}
                      </span>
                      <div className="flex-grow-1">
                        <div className="fw-semibold">{entry.full_name}</div>
                        <small className="text-muted">{entry.activities_count} activities</small>
                      </div>
                      <span className="badge bg-success fs-6">{entry.points} pts</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Quick Link to Health Tips */}
          <div className="card mt-3" style={{ background: 'linear-gradient(135deg, #d4edda, #c3e6cb)', border: 'none' }}>
            <div className="card-body text-center py-3">
              <div style={{ fontSize: '2rem' }}>💡</div>
              <h6 className="fw-bold mt-1">Get Your Health Tips</h6>
              <p className="small text-muted mb-2">Personalized advice based on your activity history</p>
              <Link to="/health-tips" className="btn btn-success btn-sm">View My Tips</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
