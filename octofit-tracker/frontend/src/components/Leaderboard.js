import React, { useEffect, useState } from 'react';
import { getCurrentWeekLeaderboard, getLeaderboard } from '../services/api';

export default function Leaderboard({ user }) {
  const [currentWeek, setCurrentWeek] = useState({ entries: [], week_start: '' });
  const [allTime, setAllTime] = useState([]);
  const [tab, setTab] = useState('week');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [weekRes, allRes] = await Promise.all([
          getCurrentWeekLeaderboard(),
          getLeaderboard(),
        ]);
        setCurrentWeek(weekRes.data);

        // Aggregate all-time points per user
        const totals = {};
        allRes.data.forEach(entry => {
          if (!totals[entry.user]) {
            totals[entry.user] = { ...entry, points: 0, activities_count: 0, total_minutes: 0 };
          }
          totals[entry.user].points += entry.points;
          totals[entry.user].activities_count += entry.activities_count;
          totals[entry.user].total_minutes += entry.total_minutes;
        });
        setAllTime(Object.values(totals).sort((a, b) => b.points - a.points));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const rankStyle = (i) => {
    if (i === 0) return 'gold';
    if (i === 1) return 'silver';
    if (i === 2) return 'bronze';
    return '';
  };

  const rankEmoji = (i) => {
    if (i === 0) return '🥇';
    if (i === 1) return '🥈';
    if (i === 2) return '🥉';
    return `#${i + 1}`;
  };

  const entries = tab === 'week' ? currentWeek.entries : allTime;

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-success"></div></div>;

  return (
    <div>
      <div className="page-header">
        <h2>🏆 Leaderboard</h2>
        <p className="text-muted">Compete with your peers and climb the ranks!</p>
      </div>

      {/* Podium (top 3) */}
      {entries.length >= 3 && (
        <div className="card mb-4" style={{ background: 'linear-gradient(135deg, #fff9e6, #fff3cd)', border: 'none' }}>
          <div className="card-body">
            <div className="row justify-content-center align-items-end text-center g-3">
              {/* 2nd place */}
              <div className="col-4">
                <div style={{ fontSize: '2.5rem' }}>🥈</div>
                <div className="fw-bold">{entries[1]?.full_name}</div>
                <div className="text-muted small">@{entries[1]?.username}</div>
                <div className="badge bg-secondary fs-6 mt-1">{entries[1]?.points} pts</div>
              </div>
              {/* 1st place */}
              <div className="col-4">
                <div style={{ fontSize: '3.5rem' }}>🥇</div>
                <div className="fw-bold fs-5">{entries[0]?.full_name}</div>
                <div className="text-muted small">@{entries[0]?.username}</div>
                <div className="badge bg-warning text-dark fs-5 mt-1">{entries[0]?.points} pts</div>
              </div>
              {/* 3rd place */}
              <div className="col-4">
                <div style={{ fontSize: '2rem' }}>🥉</div>
                <div className="fw-bold">{entries[2]?.full_name}</div>
                <div className="text-muted small">@{entries[2]?.username}</div>
                <div className="badge bg-secondary fs-6 mt-1">{entries[2]?.points} pts</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab Switch */}
      <div className="btn-group mb-3">
        <button className={`btn ${tab === 'week' ? 'btn-success' : 'btn-outline-success'}`}
          onClick={() => setTab('week')}>
          This Week {currentWeek.week_start && <small className="ms-1 opacity-75">({currentWeek.week_start})</small>}
        </button>
        <button className={`btn ${tab === 'alltime' ? 'btn-success' : 'btn-outline-success'}`}
          onClick={() => setTab('alltime')}>
          All Time
        </button>
      </div>

      {/* Rankings Table */}
      <div className="card">
        {entries.length === 0 ? (
          <div className="p-5 text-center text-muted">
            <div style={{ fontSize: '3rem' }}>🏆</div>
            <p>No entries yet. Be the first to log an activity and claim the top spot!</p>
          </div>
        ) : (
          <ul className="list-group list-group-flush">
            {entries.map((entry, i) => (
              <li key={entry.id || i}
                className={`list-group-item d-flex align-items-center gap-3 py-3 ${entry.user === user.id ? 'bg-light' : ''}`}>
                <span className={`leaderboard-rank ${rankStyle(i)}`} style={{ minWidth: '40px', textAlign: 'center' }}>
                  {rankEmoji(i)}
                </span>
                <div className="flex-grow-1">
                  <div className="d-flex align-items-center gap-2">
                    <span className="fw-semibold">{entry.full_name}</span>
                    {entry.user === user.id && <span className="badge bg-success">You</span>}
                  </div>
                  <small className="text-muted">
                    {entry.activities_count} workouts · {entry.total_minutes} min
                  </small>
                </div>
                <span className="badge bg-success fs-6">{entry.points} pts</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Points Info */}
      <div className="card mt-3 border-0 bg-light">
        <div className="card-body small text-muted">
          <strong>How points are calculated:</strong> 1 point per minute exercised + 1 point per 10 calories burned.
          Log more activities to climb the leaderboard!
        </div>
      </div>
    </div>
  );
}
