import React, { useEffect, useState } from 'react';
import { getHealthTips, getUserStats } from '../services/api';

const priorityConfig = {
  high: { badge: 'danger', icon: '🔴', label: 'High Priority' },
  medium: { badge: 'warning', icon: '🟡', label: 'Moderate' },
  low: { badge: 'success', icon: '🟢', label: 'Good Habit' },
};

const categoryIcons = {
  'Motivation': '🎯', 'Frequency': '📅', 'Consistency': '⭐', 'Cardio': '❤️',
  'Strength': '💪', 'Flexibility': '🤸', 'Duration': '⏱️', 'Recovery': '😴',
  'Nutrition': '🥗', 'Hydration': '💧', 'Weight Loss': '⚖️', 'Muscle Gain': '🏋️',
  'Endurance': '🏃', 'Activity Tip': '💡',
};

export default function HealthTips({ user }) {
  const [tips, setTips] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    const load = async () => {
      try {
        const [tipsRes, statsRes] = await Promise.all([
          getHealthTips(user.id),
          getUserStats(user.id),
        ]);
        setTips(tipsRes.data.tips);
        setStats(statsRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user.id]);

  const filteredTips = activeFilter === 'all'
    ? tips
    : tips.filter(t => t.priority === activeFilter);

  const countByPriority = (p) => tips.filter(t => t.priority === p).length;

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-success"></div></div>;

  return (
    <div>
      <div className="page-header">
        <h2>💡 Your Health Tips</h2>
        <p className="text-muted">Personalized recommendations based on your activity history and fitness profile</p>
      </div>

      {/* Activity Context */}
      {stats && (
        <div className="card mb-4" style={{ background: 'linear-gradient(135deg, #d4edda, #c3e6cb)', border: 'none' }}>
          <div className="card-body">
            <h6 className="fw-bold mb-3">Your 30-Day Activity Snapshot</h6>
            <div className="row g-3 text-center">
              <div className="col-3">
                <div className="fw-bold fs-5">{stats.total_activities_30d}</div>
                <small className="text-muted">Workouts</small>
              </div>
              <div className="col-3">
                <div className="fw-bold fs-5">{stats.total_minutes_30d}</div>
                <small className="text-muted">Minutes</small>
              </div>
              <div className="col-3">
                <div className="fw-bold fs-5">{stats.total_calories_30d.toLocaleString()}</div>
                <small className="text-muted">Calories</small>
              </div>
              <div className="col-3">
                <div className="fw-bold fs-5">{Object.keys(stats.activity_breakdown).length}</div>
                <small className="text-muted">Activity Types</small>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Priority Filter */}
      <div className="d-flex gap-2 mb-4 flex-wrap">
        {[
          { key: 'all', label: `All (${tips.length})` },
          { key: 'high', label: `🔴 Action Needed (${countByPriority('high')})` },
          { key: 'medium', label: `🟡 Improve (${countByPriority('medium')})` },
          { key: 'low', label: `🟢 Keep Going (${countByPriority('low')})` },
        ].map(f => (
          <button
            key={f.key}
            className={`btn btn-sm ${activeFilter === f.key ? 'btn-success' : 'btn-outline-secondary'}`}
            onClick={() => setActiveFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Tips */}
      {filteredTips.length === 0 ? (
        <div className="card p-5 text-center text-muted">No tips in this category.</div>
      ) : (
        <div className="row g-3">
          {filteredTips.map((tip, i) => {
            const config = priorityConfig[tip.priority] || priorityConfig.low;
            return (
              <div className="col-12" key={i}>
                <div className={`card tip-card priority-${tip.priority}`}>
                  <div className="card-body">
                    <div className="d-flex align-items-start gap-3">
                      <span style={{ fontSize: '1.8rem', lineHeight: 1 }}>
                        {categoryIcons[tip.category] || '💡'}
                      </span>
                      <div className="flex-grow-1">
                        <div className="d-flex align-items-center gap-2 mb-1">
                          <span className="fw-semibold">{tip.category}</span>
                          <span className={`badge bg-${config.badge}`}>{config.label}</span>
                        </div>
                        <p className="mb-0 text-secondary">{tip.tip}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tips.length === 0 && (
        <div className="card p-5 text-center">
          <div style={{ fontSize: '3rem' }}>🏃</div>
          <h5 className="mt-3">Start Logging Activities!</h5>
          <p className="text-muted">Log your first workout to receive personalized health tips based on your fitness patterns.</p>
        </div>
      )}
    </div>
  );
}
