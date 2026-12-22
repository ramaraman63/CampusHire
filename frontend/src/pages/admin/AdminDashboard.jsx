import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar.jsx';
import api from '../../api/axios.js';

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview');
  const [students, setStudents] = useState([]);
  const [drives, setDrives] = useState([]);
  const [studentSearch, setStudentSearch] = useState('');
  const [verifyFilter, setVerifyFilter] = useState('ALL');
  const [form, setForm] = useState({ company: '', roleTitle: '', packageLpa: '', minCgpa: 0, maxBacklogs: 0, allowedBranches: '' });
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const loadData = async () => {
    try {
      const [sRes, dRes] = await Promise.all([
        api.get('/api/students'),
        api.get('/api/drives'),
      ]);
      setStudents(sRes.data);
      setDrives(dRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleVerify = async (id, current) => {
    await api.patch(`/api/students/${id}/verify`, { isVerified: !current });
    showToast(!current ? 'Student verified!' : 'Verification removed.');
    loadData();
  };

  const createDrive = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/drives', form);
      showToast('Placement drive published!');
      setForm({ company: '', roleTitle: '', packageLpa: '', minCgpa: 0, maxBacklogs: 0, allowedBranches: '' });
      setTab('drives');
      loadData();
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to create drive');
    }
  };

  const exportCsv = async (driveId, company) => {
    try {
      const res = await api.get(`/api/applications/drive/${driveId}/export`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${company}-applicants.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      showToast(`Exported ${company}-applicants.csv`);
    } catch {
      showToast('Could not export CSV.');
    }
  };

  const verifiedCount = students.filter((s) => s.isVerified).length;
  const totalApplicants = drives.reduce((sum, d) => sum + (d._count?.applications || 0), 0);
  const highestPackage = drives.length ? Math.max(...drives.map((d) => Number(d.packageLpa) || 0)) : 0;

  const filteredStudents = students.filter((s) => {
    const matchText = `${s.user.name} ${s.rollNo} ${s.branch}`.toLowerCase().includes(studentSearch.toLowerCase());
    if (verifyFilter === 'VERIFIED') return matchText && s.isVerified;
    if (verifyFilter === 'PENDING') return matchText && !s.isVerified;
    return matchText;
  });

  return (
    <div className="app-shell">
      <Navbar />
      <div className="container">
        <div className="hero-banner">
          <div>
            <h1 className="hero-title">T&P Command Center</h1>
            <p className="hero-sub">Verify student records, publish placement drives, and export shortlist sheets.</p>
          </div>
          <button className="btn btn-light" onClick={() => setTab('create')}>+ Post New Drive</button>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div>
              <div className="stat-label">Total Students</div>
              <div className="stat-value">{students.length}</div>
            </div>
            <div className="stat-icon" style={{ background: '#eef2ff' }}>👥</div>
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-label">Verified</div>
              <div className="stat-value">{verifiedCount}</div>
            </div>
            <div className="stat-icon" style={{ background: '#d1fae5' }}>✅</div>
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-label">Total Applications</div>
              <div className="stat-value">{totalApplicants}</div>
            </div>
            <div className="stat-icon" style={{ background: '#e0f2fe' }}>📄</div>
          </div>
          <div className="stat-card">
            <div>
              <div className="stat-label">Highest Package</div>
              <div className="stat-value">{highestPackage} <span style={{ fontSize: '0.9rem' }}>LPA</span></div>
            </div>
            <div className="stat-icon" style={{ background: '#fef3c7' }}>💰</div>
          </div>
        </div>

        <div className="tabs">
          <button className={`tab-btn ${tab === 'overview' ? 'active' : ''}`} onClick={() => setTab('overview')}>Students ({students.length})</button>
          <button className={`tab-btn ${tab === 'drives' ? 'active' : ''}`} onClick={() => setTab('drives')}>Drives ({drives.length})</button>
          <button className={`tab-btn ${tab === 'create' ? 'active' : ''}`} onClick={() => setTab('create')}>+ Post Drive</button>
        </div>

        {tab === 'create' && (
          <div className="card">
            <div className="card-header"><h3>Publish New Placement Drive</h3></div>
            <form onSubmit={createDrive} className="form-grid">
              <div className="field">
                <label>Company Name</label>
                <input placeholder="e.g. TCS, Infosys" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} required />
              </div>
              <div className="field">
                <label>Role Title</label>
                <input placeholder="e.g. Software Engineer" value={form.roleTitle} onChange={(e) => setForm({ ...form, roleTitle: e.target.value })} required />
              </div>
              <div className="field">
                <label>Package (LPA)</label>
                <input type="number" step="0.1" placeholder="e.g. 7.5" value={form.packageLpa} onChange={(e) => setForm({ ...form, packageLpa: e.target.value })} required />
              </div>
              <div className="field">
                <label>Minimum CGPA</label>
                <input type="number" step="0.01" value={form.minCgpa} onChange={(e) => setForm({ ...form, minCgpa: e.target.value })} />
              </div>
              <div className="field">
                <label>Max Active Backlogs</label>
                <input type="number" value={form.maxBacklogs} onChange={(e) => setForm({ ...form, maxBacklogs: e.target.value })} />
              </div>
              <div className="field">
                <label>Allowed Branches (comma separated)</label>
                <input placeholder="BCA,CSE,IT" value={form.allowedBranches} onChange={(e) => setForm({ ...form, allowedBranches: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-primary form-full" style={{ padding: '12px' }}>Publish Placement Drive</button>
            </form>
          </div>
        )}

        {tab === 'overview' && (
          <div className="card">
            <div className="card-header">
              <h3>Student Verification Queue</h3>
              <div className="toolbar">
                <input style={{ width: '220px' }} placeholder="Search name, roll no, branch..." value={studentSearch} onChange={(e) => setStudentSearch(e.target.value)} />
                <select style={{ width: '150px' }} value={verifyFilter} onChange={(e) => setVerifyFilter(e.target.value)}>
                  <option value="ALL">All Students</option>
                  <option value="PENDING">Pending Only</option>
                  <option value="VERIFIED">Verified Only</option>
                </select>
              </div>
            </div>
            {filteredStudents.length === 0 ? (
              <div className="empty-state">No students match this filter.</div>
            ) : (
              filteredStudents.map((s) => (
                <div key={s.id} className="item-row">
                  <div>
                    <strong>{s.user.name}</strong> <span className="chip" style={{ marginLeft: '6px' }}>{s.rollNo}</span>
                    <div className="item-meta">{s.branch} • CGPA: {s.cgpa} • Backlogs: {s.backlogs}</div>
                  </div>
                  <button onClick={() => toggleVerify(s.id, s.isVerified)} className={s.isVerified ? 'btn btn-outline' : 'btn btn-success'}>
                    {s.isVerified ? 'Verified (Undo)' : 'Verify Student'}
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'drives' && (
          <div className="card">
            <div className="card-header"><h3>Active Placement Drives</h3></div>
            {drives.length === 0 ? (
              <div className="empty-state">No drives posted yet. Click "+ Post Drive" to create one.</div>
            ) : (
              <div className="drives-grid">
                {drives.map((d) => (
                  <div key={d.id} className="drive-card">
                    <div>
                      <div className="drive-top">
                        <div className="company-badge">{d.company?.[0]?.toUpperCase() || 'C'}</div>
                        <div>
                          <div className="drive-company">{d.company}</div>
                          <div className="drive-role">{d.roleTitle}</div>
                        </div>
                      </div>
                      <div className="chip-row" style={{ marginTop: '14px' }}>
                        <span className="chip">💰 {d.packageLpa} LPA</span>
                        <span className="chip">👥 {d._count?.applications || 0} Applicants</span>
                      </div>
                    </div>
                    <button onClick={() => exportCsv(d.id, d.company)} className="btn btn-outline" style={{ width: '100%' }}>
                      ⬇ Export CSV Shortlist
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}