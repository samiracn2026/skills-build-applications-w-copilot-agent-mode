import React, { useEffect, useState } from 'react';
import { getUser, updateProfile, getUserStats } from '../services/api';

const FITNESS_GOALS = [
  { value: 'general_fitness', label: '🏅 General Fitness' },
  { value: 'weight_loss', label: '⚖️ Weight Loss' },
  { value: 'muscle_gain', label: '💪 Muscle Gain' },
  { value: 'endurance', label: '🏃 Endurance' },
];

export default function Profile({ user, onUpdate }) {
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [form, setForm] = useState({ age: '', weight_kg: '', height_cm: '', fitness_goal: 'general_fitness' });
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [userRes, statsRes] = await Promise.all([
          getUser(user.id),
          getUserStats(user.id),
        ]);
        const p = userRes.data.profile;
        setProfile(p);
        setStats(statsRes.data);
        if (p) {
          setForm({
            age: p.age || '',
            weight_kg: p.weight_kg || '',
            height_cm: p.height_cm || '',
            fitness_goal: p.fitness_goal || 'general_fitness',
          });
        }
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, [user.id]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(profile.id, form);
      setSaved(true);
      setEditing(false);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const bmi = form.height_cm && form.weight_kg
    ? (parseFloat(form.weight_kg) / Math.pow(parseFloat(form.height_cm) / 100, 2)).toFixed(1)
    : null;

  const bmiCategory = (bmi) => {
    if (!bmi) return null;
    const b = parseFloat(bmi);
    if (b < 18.5) return { label: 'Underweight', color: 'info' };
    if (b < 25) return { label: 'Normal', color: 'success' };
    if (b < 30) return { label: 'Overweight', color: 'warning' };
    return { label: 'Obese', color: 'danger' };
  };

  const bmiInfo = bmiCategory(bmi);

  return (
    <div>
      <div className="page-header">
        <h2>👤 My Profile</h2>
      </div>

      <div className="row g-4">
        {/* Profile Card */}
        <div className="col-md-5">
          <div className="card">
            <div className="card-body text-center py-4">
              <div style={{ fontSize: '4rem', lineHeight: 1 }}>🐙</div>
              <h4 className="fw-bold mt-2">{user.first_name} {user.last_name}</h4>
              <div className="text-muted">@{user.username}</div>
              {user.email && <div className="text-muted small">{user.email}</div>}

              {bmi && (
                <div className="mt-3">
                  <div className="d-flex justify-content-center gap-2 align-items-center">
                    <span className="fw-bold fs-5">BMI: {bmi}</span>
                    <span className={`badge bg-${bmiInfo?.color}`}>{bmiInfo?.label}</span>
                  </div>
                </div>
              )}

              {profile?.fitness_goal && (
                <div className="mt-2">
                  <span className="badge bg-success fs-6">
                    {FITNESS_GOALS.find(g => g.value === profile.fitness_goal)?.label}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Stats Summary */}
          {stats && (
            <div className="card mt-3">
              <div className="card-header bg-white fw-semibold">Activity Summary (30 days)</div>
              <ul className="list-group list-group-flush">
                <li className="list-group-item d-flex justify-content-between">
                  <span>Workouts</span><strong>{stats.total_activities_30d}</strong>
                </li>
                <li className="list-group-item d-flex justify-content-between">
                  <span>Minutes Active</span><strong>{stats.total_minutes_30d}</strong>
                </li>
                <li className="list-group-item d-flex justify-content-between">
                  <span>Calories Burned</span><strong>{stats.total_calories_30d.toLocaleString()}</strong>
                </li>
                <li className="list-group-item d-flex justify-content-between">
                  <span>Activity Types</span>
                  <strong>{Object.keys(stats.activity_breakdown).length}</strong>
                </li>
              </ul>
            </div>
          )}
        </div>

        {/* Edit Profile */}
        <div className="col-md-7">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center bg-white">
              <span className="fw-semibold">Health Profile</span>
              {!editing && (
                <button className="btn btn-sm btn-outline-success" onClick={() => setEditing(true)}>
                  Edit
                </button>
              )}
            </div>
            <div className="card-body">
              {saved && <div className="alert alert-success py-2">Profile updated successfully!</div>}

              <form onSubmit={handleSave}>
                <div className="row g-3">
                  <div className="col-md-4">
                    <label className="form-label">Age</label>
                    <input type="number" className="form-control" min="5" max="120"
                      value={form.age} disabled={!editing}
                      onChange={e => setForm({ ...form, age: e.target.value })} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Weight (kg)</label>
                    <input type="number" className="form-control" step="0.1" min="20"
                      value={form.weight_kg} disabled={!editing}
                      onChange={e => setForm({ ...form, weight_kg: e.target.value })} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label">Height (cm)</label>
                    <input type="number" className="form-control" step="0.1" min="50"
                      value={form.height_cm} disabled={!editing}
                      onChange={e => setForm({ ...form, height_cm: e.target.value })} />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Fitness Goal</label>
                    <select className="form-select" value={form.fitness_goal} disabled={!editing}
                      onChange={e => setForm({ ...form, fitness_goal: e.target.value })}>
                      {FITNESS_GOALS.map(g => (
                        <option key={g.value} value={g.value}>{g.label}</option>
                      ))}
                    </select>
                    <div className="form-text">
                      Your goal personalizes the health tips you receive.
                    </div>
                  </div>
                </div>

                {editing && (
                  <div className="mt-3 d-flex gap-2">
                    <button type="submit" className="btn btn-success" disabled={saving}>
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button type="button" className="btn btn-outline-secondary"
                      onClick={() => setEditing(false)}>
                      Cancel
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>

          {/* BMI Guide */}
          {bmi && (
            <div className="card mt-3 border-0 bg-light">
              <div className="card-body small">
                <strong>BMI Guide:</strong>
                <div className="d-flex gap-3 mt-1">
                  <span className="text-info">Under 18.5 = Underweight</span>
                  <span className="text-success">18.5–24.9 = Normal</span>
                  <span className="text-warning">25–29.9 = Overweight</span>
                  <span className="text-danger">30+ = Obese</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
