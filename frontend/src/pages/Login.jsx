import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios.js';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/api/auth/login', { email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      if (data.user.role === 'ADMIN') navigate('/admin');
      else if (data.user.role === 'RECRUITER') navigate('/recruiter');
      else navigate('/student');
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-split">
      <div className="auth-hero">
        <div>
          <div className="navbar-brand" style={{ marginBottom: '48px' }}>
            <div className="brand-mark">C</div>
            <span>CampusHire</span>
          </div>
          <h1>One platform for campus placements.</h1>
          <p>Automated eligibility checks, verified academic profiles, live application tracking, and instant CSV shortlists.</p>
          <div className="feature-list">
            <div className="feature-item">⚡ Deterministic CGPA, backlog & branch eligibility engine</div>
            <div className="feature-item">🛡️ Role-based portals for Admin, Student & Recruiter</div>
            <div className="feature-item">📊 Real-time status pipeline with one-click CSV exports</div>
          </div>
        </div>
        <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>CampusHire Placement Management System</div>
      </div>

      <div className="auth-panel">
        <div className="auth-card">
          <h2>Welcome back</h2>
          <p className="auth-subtitle">Sign in to continue to your dashboard</p>
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={handleSubmit} className="form-stack">
            <div className="field">
              <label>Email address</label>
              <input type="email" placeholder="you@college.edu" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="field">
              <label>Password</label>
              <input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary" style={{ marginTop: '6px', padding: '12px' }}>
              {loading ? 'Signing in...' : 'Sign In →'}
            </button>
          </form>
          <p className="auth-footer">
            New to CampusHire? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}