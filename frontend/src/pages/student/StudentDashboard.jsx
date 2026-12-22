import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar.jsx';
import api from '../../api/axios.js';

const statusClass = (status) => {
  if (status === 'SELECTED') return 'badge badge-success';
  if (status === 'REJECTED') return 'badge badge-danger';
  if (status === 'SHORTLISTED' || status === 'INTERVIEW') return 'badge badge-warning';
  return 'badge badge-info';
};

export default function StudentDashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [tab, setTab] = useState('drives');
  const [profile, setProfile] = useState({
    rollNo: '', branch: '', cgpa: '', backlogs: 0, tenthScore: '', twelfthScore: '', resumeUrl: '',
  });
  const [drives, setDrives] = useState([]);
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState('ALL');
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const loadData = async () => {
    try {
      const [pRes, dRes, aRes] = await Promise.all([
        api.get('/api/students/profile'),
        api.get('/api/drives'),
        api.get('/api/applications/mine'),
      ]);
      if (pRes.data) setProfile(pRes.data);
      setDrives(dRes.data);
      setApplications(aRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      await api.put('/api/students/profile', profile);
      showToast('Profile saved! Ask T&P Admin to verify it.');
      loadData();
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to save profile');
    }
  };

  const applyToDrive = async (driveId) => {
    try {
      await api.post('/api/applications', { driveId });
      showToast('Application submitted successfully!');
      loadData();
    } catch (err) {
      showToast(err.response?.data?.error || 'Could not apply');
    }
  };

  const appliedIds = new Set(applications.map((a) => a.driveId || a.drive?.id));
  const eligibleCount = drives.filter((d) => d.eligibility?.eligible).length;
  const selectedCount = applications.filter((a) => a.status === 'SELECTED').length;

  const completeness = [
    profile.rollNo, profile.branch, profile.cgpa, profile.tenthScore, profile.twelfthScore, profile.resumeUrl, profile.isVerified,
  ].filter(Boolean).length;
  const readiness = Math.round((completeness / 7) * 100);

  const filteredDrives = drives.filter((d) => {
    const matchText = `${d.company} ${d.roleTitle}`.toLowerCase().includes(search.toLowerCase());
    if (filterMode === 'ELIGIBLE') return matchText && d.eligibility?.eligible;
    if (filterMode === 'APPLIED') return matchText && appliedIds.has(d.id);
    return matchText;
  });

  return (
    <div className="app-shell">
      <Navbar />
      <div className="container">
        <div className="hero-banner">
          <div>
            <h1 className="hero-title">Welcome, {user.name || 'Student'}</h1>
            <p className="hero-sub">Track placement drives, check live eligibility, and monitor every offer stage.</p>
          </div>
          <div className="progress-wrap">
            <div className="progress-label">
              <span>Placement Readiness</span>
              <span>{readiness}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${readiness}%` }} />
            </div>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div>
              <div className="stat-label">Verification</div>
              <div style={{ marginTop: '8px' }}>
                <span className={profile.isVerified ? 'badge badge-success' : 'badge badge-warning'}>
                  {profile.isVerified ? 'VERIFIED' : 'PENDING'}
                </span>
              </div>
            </div>
            <div className="stat-icon" style={{ background: '#d1fae5' }}>🛡️</div>
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-label">Eligible Drives</div>
              <div className="stat-value">{eligibleCount}</div>
            </div>
            <div className="stat-icon" style={{ background: '#eef2ff' }}>🚀</div>
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-label">Applications</div>
              <div className="stat-value">{applications.length}</div>
            </div>
            <div className="stat-icon" style={{ background: '#e0f2fe' }}>📨</div>
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-label">Offers Won</div>
              <div className="stat-value">{selectedCount}</div>
            </div>
            <div className="stat-icon" style={{ background: '#fef3c7' }}>🏆</div>
          </div>
        </div>

        <div className="tabs">
          <button className={`tab-btn ${tab === 'drives' ? 'active' : ''}`} onClick={() => setTab('drives')}>Placement Drives ({drives.length})</button>
          <button className={`tab-btn ${tab === 'applications' ? 'active' : ''}`} onClick={() => setTab('applications')}>My Applications ({applications.length})</button>
          <button className={`tab-btn ${tab === 'profile' ? 'active' : ''}`} onClick={() => setTab('profile')}>Academic Profile</button>
        </div>

        {tab === 'drives' && (
          <div className="card">
            <div className="card-header">
              <h3>Open Placement Drives</h3>
              <div className="toolbar">
                <input style={{ width: '210px' }} placeholder="Search company or role..." value={search} onChange={(e) => setSearch(e.target.value)} />
                <select style={{ width: '150px' }} value={filterMode} onChange={(e) => setFilterMode(e.target.value)}>
                  <option value="ALL">All Drives</option>
                  <option value="ELIGIBLE">Eligible Only</option>
                  <option value="APPLIED">Applied</option>
                </select>
              </div>
            </div>

            {filteredDrives.length === 0 ? (
              <div className="empty-state">No placement drives match your filter.</div>
            ) : (
              <div className="drives-grid">
                {filteredDrives.map((drive) => {
                  const alreadyApplied = appliedIds.has(drive.id);
                  return (
                    <div key={drive.id} className="drive-card">
                      <div>
                        <div className="drive-top">
                          <div className="company-badge">{drive.company?.[0]?.toUpperCase() || 'C'}</div>
                          <div>
                            <div className="drive-company">{drive.company}</div>
                            <div className="drive-role">{drive.roleTitle}</div>
                          </div>
                        </div>
                        <div className="chip-row" style={{ marginTop: '14px' }}>
                          <span className="chip">💰 {drive.packageLpa} LPA</span>
                          <span className="chip">CGPA ≥ {drive.minCgpa}</span>
                          <span className="chip">Backlogs ≤ {drive.maxBacklogs}</span>
                        </div>
                        {!drive.eligibility?.eligible && (
                          <p className="item-meta" style={{ color: '#be123c', marginTop: '10px' }}>
                            {drive.eligibility?.reasons?.join(' ')}
                          </p>
                        )}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        {alreadyApplied ? (
                          <span className="badge badge-info">APPLIED</span>
                        ) : drive.eligibility?.eligible ? (
                          <button onClick={() => applyToDrive(drive.id)} className="btn btn-success" style={{ width: '100%' }}>
                            1-Click Apply
                          </button>
                        ) : (
                          <span className="badge badge-danger">Not Eligible</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === 'applications' && (
          <div className="card">
            <div className="card-header"><h3>My Applications</h3></div>
            {applications.length === 0 ? (
              <div className="empty-state">You haven't applied to any drives yet.</div>
            ) : (
              applications.map((app) => (
                <div key={app.id} className="item-row">
                  <div className="drive-top">
                    <div className="company-badge">{app.drive.company?.[0]?.toUpperCase() || 'C'}</div>
                    <div>
                      <strong>{app.drive.company} — {app.drive.roleTitle}</strong>
                      <div className="item-meta">{app.drive.packageLpa} LPA</div>
                    </div>
                  </div>
                  <span className={statusClass(app.status)}>{app.status}</span>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'profile' && (
          <div className="card">
            <div className="card-header">
              <h3>Academic Profile</h3>
              <span className={profile.isVerified ? 'badge badge-success' : 'badge badge-warning'}>
                {profile.isVerified ? 'Verified by T&P' : 'Pending Verification'}
              </span>
            </div>
            <form onSubmit={saveProfile} className="form-grid">
              <div className="field">
                <label>University Roll No</label>
                <input placeholder="e.g. 2401001" value={profile.rollNo} onChange={(e) => setProfile({ ...profile, rollNo: e.target.value })} required />
              </div>
              <div className="field">
                <label>Branch / Program</label>
                <input placeholder="e.g. BCA, CSE" value={profile.branch} onChange={(e) => setProfile({ ...profile, branch: e.target.value })} required />
              </div>
              <div className="field">
                <label>Current CGPA</label>
                <input type="number" step="0.01" placeholder="e.g. 8.4" value={profile.cgpa} onChange={(e) => setProfile({ ...profile, cgpa: e.target.value })} required />
              </div>
              <div className="field">
                <label>Active Backlogs</label>
                <input type="number" value={profile.backlogs} onChange={(e) => setProfile({ ...profile, backlogs: e.target.value })} />
              </div>
              <div className="field">
                <label>10th Percentage (%)</label>
                <input type="number" step="0.01" placeholder="e.g. 88.5" value={profile.tenthScore} onChange={(e) => setProfile({ ...profile, tenthScore: e.target.value })} required />
              </div>
              <div className="field">
                <label>12th Percentage (%)</label>
                <input type="number" step="0.01" placeholder="e.g. 85.0" value={profile.twelfthScore} onChange={(e) => setProfile({ ...profile, twelfthScore: e.target.value })} required />
              </div>
              <div className="field form-full">
                <label>Resume PDF Link (Google Drive / Portfolio)</label>
                <input placeholder="https://..." value={profile.resumeUrl || ''} onChange={(e) => setProfile({ ...profile, resumeUrl: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-primary form-full" style={{ padding: '12px' }}>Save Academic Profile</button>
            </form>
          </div>
        )}
      </div>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}