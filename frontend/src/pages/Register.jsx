import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios.js';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('STUDENT');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/api/auth/register', { name, email, password, role });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      if (data.user.role === 'ADMIN') navigate('/admin');
      else if (data.user.role === 'RECRUITER') navigate('/recruiter');
      else navigate('/student');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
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
          <h1>Launch your placement season faster.</h1>
          <p>Create your account to verify profiles, publish placement drives, or shortlist top candidates in seconds.</p>
          <div className="feature-list">
            <div className="feature-item">🎓 Students: Build profile once, apply with one click</div>
            <div className="feature-item">🏢 Recruiters: Review eligible applicants & update stages</div>
            <div className="feature-item">🛠️ T&P Admins: Verify records & export drive reports</div>
          </div>
        </div>
        <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>CampusHire Placement Management System</div>
      </div>

      <div className="auth-panel">
        <div className="auth-card">
          <h2>Create account</h2>
          <p className="auth-subtitle">Select your role to get started</p>
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={handleSubmit} className="form-stack">
            <div className="field">
              <label>Full name</label>
              <input type="text" placeholder="Rahul Verma" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="field">
              <label>Email address</label>
              <input type="email" placeholder="you@college.edu" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="field">
              <label>Password</label>
              <input type="password" placeholder="Create a strong password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <div className="field">
              <label>Account Role</label>
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="STUDENT">Student</option>
                <option value="RECRUITER">Recruiter</option>
                <option value="ADMIN">T&P Admin</option>
              </select>
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary" style={{ marginTop: '6px', padding: '12px' }}>
              {loading ? 'Creating account...' : 'Create Account →'}
            </button>
          </form>
          <p className="auth-footer">
            Already registered? <Link to="/login">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}