import React, { useEffect, useState } from 'react';
import { getActivities, createActivity, deleteActivity } from '../services/api';

const ACTIVITY_TYPES = [
  { value: 'running', label: '🏃 Running' },
  { value: 'walking', label: '🚶 Walking' },
  { value: 'cycling', label: '🚴 Cycling' },
  { value: 'swimming', label: '🏊 Swimming' },
  { value: 'strength_training', label: '💪 Strength Training' },
  { value: 'yoga', label: '🧘 Yoga' },
  { value: 'hiit', label: '⚡ HIIT' },
  { value: 'other', label: '🏋️ Other' },
];

const defaultForm = {
  activity_type: 'running',
  duration_minutes: '',
  calories_burned: '',
  distance_km: '',
  notes: '',
  date: new Date().toISOString().split('T')[0],
};

export default function ActivityLog({ user }) {
  const [activities, setActivities] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('');

  const load = async () => {
    try {
      const res = await getActivities({ user_id: user.id });
      setActivities(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [user.id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createActivity({ ...form, user: user.id });
      setForm(defaultForm);
      setShowForm(false);
      await load();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this activity?')) return;
    await deleteActivity(id);
    setActivities(activities.filter(a => a.id !== id));
  };

  const filtered = filter
    ? activities.filter(a => a.activity_type === filter)
    : activities;

  const activityEmoji = {
    running: '🏃', walking: '🚶', cycling: '🚴', swimming: '🏊',
    strength_training: '💪', yoga: '🧘', hiit: '⚡', other: '🏋️',
  };

  return (
    <div>
      <div className="page-header d-flex justify-content-between align-items-center">
        <h2>Activity Log</h2>
        <button className="btn btn-success" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Log Activity'}
        </button>
      </div>

      {/* Log Form */}
      {showForm && (
        <div className="card mb-4">
          <div className="card-header bg-success text-white">Log New Activity</div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label">Activity Type</label>
                  <select className="form-select" value={form.activity_type}
                    onChange={e => setForm({ ...form, activity_type: e.target.value })}>
                    {ACTIVITY_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div className="col-md-2">
                  <label className="form-label">Duration (min)</label>
                  <input type="number" className="form-control" min="1" required
                    value={form.duration_minutes}
                    onChange={e => setForm({ ...form, duration_minutes: e.target.value })} />
                </div>
                <div className="col-md-2">
                  <label className="form-label">Calories</label>
                  <input type="number" className="form-control" min="0"
                    value={form.calories_burned}
                    onChange={e => setForm({ ...form, calories_burned: e.target.value })} />
                </div>
                <div className="col-md-2">
                  <label className="form-label">Distance (km)</label>
                  <input type="number" className="form-control" step="0.1" min="0"
                    value={form.distance_km}
                    onChange={e => setForm({ ...form, distance_km: e.target.value })} />
                </div>
                <div className="col-md-2">
                  <label className="form-label">Date</label>
                  <input type="date" className="form-control" required
                    value={form.date}
                    onChange={e => setForm({ ...form, date: e.target.value })} />
                </div>
                <div className="col-12">
                  <label className="form-label">Notes (optional)</label>
                  <input type="text" className="form-control" placeholder="How did it feel?"
                    value={form.notes}
                    onChange={e => setForm({ ...form, notes: e.target.value })} />
                </div>
              </div>
              <div className="mt-3">
                <button type="submit" className="btn btn-success" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Activity'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filter */}
      <div className="mb-3 d-flex gap-2 flex-wrap">
        <button className={`btn btn-sm ${filter === '' ? 'btn-success' : 'btn-outline-success'}`}
          onClick={() => setFilter('')}>All</button>
        {ACTIVITY_TYPES.map(t => (
          <button key={t.value}
            className={`btn btn-sm ${filter === t.value ? 'btn-success' : 'btn-outline-secondary'}`}
            onClick={() => setFilter(t.value)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Activity List */}
      {loading ? (
        <div className="text-center py-5"><div className="spinner-border text-success"></div></div>
      ) : filtered.length === 0 ? (
        <div className="card p-5 text-center text-muted">
          <div style={{ fontSize: '3rem' }}>🏃</div>
          <p>No activities logged yet. Start tracking your fitness journey!</p>
        </div>
      ) : (
        <div className="card">
          <ul className="list-group list-group-flush">
            {filtered.map(act => (
              <li key={act.id} className="list-group-item d-flex align-items-center gap-3 py-3">
                <span style={{ fontSize: '1.8rem' }}>{activityEmoji[act.activity_type] || '🏋️'}</span>
                <div className="flex-grow-1">
                  <div className="fw-semibold text-capitalize">{act.activity_type.replace('_', ' ')}</div>
                  <small className="text-muted">{act.date}{act.notes ? ` · ${act.notes}` : ''}</small>
                </div>
                <div className="d-flex gap-3 text-center">
                  <div>
                    <div className="fw-bold">{act.duration_minutes}</div>
                    <small className="text-muted">min</small>
                  </div>
                  {act.calories_burned > 0 && (
                    <div>
                      <div className="fw-bold">{act.calories_burned}</div>
                      <small className="text-muted">kcal</small>
                    </div>
                  )}
                  {act.distance_km > 0 && (
                    <div>
                      <div className="fw-bold">{act.distance_km}</div>
                      <small className="text-muted">km</small>
                    </div>
                  )}
                </div>
                <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(act.id)}>✕</button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
