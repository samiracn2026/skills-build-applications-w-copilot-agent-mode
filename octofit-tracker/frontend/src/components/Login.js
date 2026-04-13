import React, { useState } from 'react';
import { loginUser, createUser } from '../services/api';

export default function Login({ onLogin }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ username: '', password: '', email: '', first_name: '', last_name: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await loginUser({ username: form.username, password: form.password });
        onLogin(res.data.user);
      } else {
        const res = await createUser(form);
        onLogin(res.data);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center" style={{ backgroundColor: '#f0fdf4' }}>
      <div className="card p-4" style={{ width: '100%', maxWidth: '420px' }}>
        <div className="text-center mb-4">
          <div style={{ fontSize: '3rem' }}>🐙</div>
          <h2 className="fw-bold" style={{ color: '#1f883d' }}>OctoFit Tracker</h2>
          <p className="text-muted">Your personal fitness companion</p>
        </div>

        <div className="btn-group mb-4 w-100">
          <button
            className={`btn ${mode === 'login' ? 'btn-success' : 'btn-outline-success'}`}
            onClick={() => setMode('login')}
          >Login</button>
          <button
            className={`btn ${mode === 'register' ? 'btn-success' : 'btn-outline-success'}`}
            onClick={() => setMode('register')}
          >Register</button>
        </div>

        {error && <div className="alert alert-danger py-2">{error}</div>}

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <div className="row g-2 mb-3">
                <div className="col">
                  <input className="form-control" name="first_name" placeholder="First name" value={form.first_name} onChange={handleChange} />
                </div>
                <div className="col">
                  <input className="form-control" name="last_name" placeholder="Last name" value={form.last_name} onChange={handleChange} />
                </div>
              </div>
              <input className="form-control mb-3" type="email" name="email" placeholder="Email" value={form.email} onChange={handleChange} />
            </>
          )}
          <input className="form-control mb-3" name="username" placeholder="Username" value={form.username} onChange={handleChange} required />
          <input className="form-control mb-3" type="password" name="password" placeholder="Password" value={form.password} onChange={handleChange} required />
          <button className="btn btn-success w-100" type="submit" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
