import React, { useEffect, useState } from 'react';
import { getTeams, createTeam, joinTeam, leaveTeam } from '../services/api';

export default function Teams({ user }) {
  const [teams, setTeams] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const res = await getTeams();
      setTeams(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const isMember = (team) => team.members.some(m => m.id === user.id);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createTeam({ ...form, created_by: user.id });
      setForm({ name: '', description: '' });
      setShowForm(false);
      await load();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleJoin = async (teamId) => {
    await joinTeam(teamId, user.id);
    await load();
  };

  const handleLeave = async (teamId) => {
    if (!window.confirm('Leave this team?')) return;
    await leaveTeam(teamId, user.id);
    await load();
  };

  if (loading) return <div className="text-center py-5"><div className="spinner-border text-success"></div></div>;

  return (
    <div>
      <div className="page-header d-flex justify-content-between align-items-center">
        <div>
          <h2>👥 Teams</h2>
          <p className="text-muted mb-0">Join a team and compete together!</p>
        </div>
        <button className="btn btn-success" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Create Team'}
        </button>
      </div>

      {/* Create Team Form */}
      {showForm && (
        <div className="card mb-4">
          <div className="card-header bg-success text-white">Create New Team</div>
          <div className="card-body">
            <form onSubmit={handleCreate}>
              <div className="mb-3">
                <label className="form-label">Team Name</label>
                <input className="form-control" required value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Morning Runners" />
              </div>
              <div className="mb-3">
                <label className="form-label">Description</label>
                <textarea className="form-control" rows={2} value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  placeholder="What's your team about?" />
              </div>
              <button type="submit" className="btn btn-success" disabled={saving}>
                {saving ? 'Creating...' : 'Create Team'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Teams Grid */}
      {teams.length === 0 ? (
        <div className="card p-5 text-center text-muted">
          <div style={{ fontSize: '3rem' }}>👥</div>
          <p>No teams yet. Create the first one!</p>
        </div>
      ) : (
        <div className="row g-4">
          {teams.map(team => (
            <div className="col-md-6" key={team.id}>
              <div className={`card h-100 ${isMember(team) ? 'border-success' : ''}`}>
                <div className="card-body">
                  <div className="d-flex align-items-start justify-content-between">
                    <div>
                      <h5 className="fw-bold mb-1">
                        {team.name}
                        {isMember(team) && <span className="badge bg-success ms-2 small">Joined</span>}
                      </h5>
                      {team.description && <p className="text-muted small mb-2">{team.description}</p>}
                      <div className="d-flex gap-3 small text-muted">
                        <span>👥 {team.members.length} members</span>
                        <span>🏆 {team.total_points} pts</span>
                        {team.created_by_username && <span>Created by @{team.created_by_username}</span>}
                      </div>
                    </div>
                    <div>
                      {isMember(team) ? (
                        <button className="btn btn-sm btn-outline-danger" onClick={() => handleLeave(team.id)}>
                          Leave
                        </button>
                      ) : (
                        <button className="btn btn-sm btn-success" onClick={() => handleJoin(team.id)}>
                          Join
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Members */}
                  {team.members.length > 0 && (
                    <div className="mt-3">
                      <small className="text-muted fw-semibold">Members:</small>
                      <div className="d-flex flex-wrap gap-1 mt-1">
                        {team.members.map(m => (
                          <span key={m.id}
                            className={`badge ${m.id === user.id ? 'bg-success' : 'bg-secondary'}`}>
                            {m.username}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
