import { useEffect, useState } from 'react';
import Navbar from '../../components/Navbar.jsx';
import api from '../../api/axios.js';

const statusClass = (status) => {
  if (status === 'SELECTED') return 'badge badge-success';
  if (status === 'REJECTED') return 'badge badge-danger';
  if (status === 'SHORTLISTED' || status === 'INTERVIEW') return 'badge badge-warning';
  return 'badge badge-info';
};

export default function RecruiterDashboard() {
  const [drives, setDrives] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [selectedDrive, setSelectedDrive] = useState(null);
  const [stageFilter, setStageFilter] = useState('ALL');
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const loadDrives = async () => {
    const { data } = await api.get('/api/drives');
    setDrives(data);
  };

  useEffect(() => {
    loadDrives();
  }, []);

  const viewApplicants = async (drive) => {
    setSelectedDrive(drive);
    const { data } = await api.get(`/api/applications/drive/${drive.id}`);
    setApplicants(data);
  };

  const updateStatus = async (appId, status) => {
    await api.patch(`/api/applications/${appId}/status`, { status });
    showToast(`Status updated to ${status}`);
    if (selectedDrive) viewApplicants(selectedDrive);
  };

  const countBy = (st) => applicants.filter((a) => a.status === st).length;
  const visibleApplicants = stageFilter === 'ALL' ? applicants : applicants.filter((a) => a.status === stageFilter);

  return (
    <div className="app-shell">
      <Navbar />
      <div className="container">
        <div className="hero-banner">
          <div>
            <h1 className="hero-title">Recruiter Pipeline</h1>
            <p className="hero-sub">Screen eligible candidates and move them cleanly from Applied to Selected.</p>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h3>Select a Placement Drive</h3></div>
          {drives.length === 0 ? (
            <div className="empty-state">No drives available yet.</div>
          ) : (
            <div className="drives-grid">
              {drives.map((d) => (
                <div key={d.id} className="drive-card" style={selectedDrive?.id === d.id ? { borderColor: '#4f46e5', background: '#f5f3ff' } : {}}>
                  <div className="drive-top">
                    <div className="company-badge">{d.company?.[0]?.toUpperCase() || 'C'}</div>
                    <div>
                      <div className="drive-company">{d.company}</div>
                      <div className="drive-role">{d.roleTitle}</div>
                    </div>
                  </div>
                  <div className="chip-row">
                    <span className="chip">💰 {d.packageLpa} LPA</span>
                    <span className="chip">👥 {d._count?.applications || 0} Applicants</span>
                  </div>
                  <button onClick={() => viewApplicants(d)} className="btn btn-primary" style={{ width: '100%' }}>
                    {selectedDrive?.id === d.id ? 'Viewing Applicants' : 'View Applicants'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {selectedDrive && (
          <>
            <div className="stats-grid">
              <div className="stat-card"><div><div className="stat-label">Applied</div><div className="stat-value">{countBy('APPLIED')}</div></div></div>
              <div className="stat-card"><div><div className="stat-label">Shortlisted</div><div className="stat-value">{countBy('SHORTLISTED')}</div></div></div>
              <div className="stat-card"><div><div className="stat-label">Interview</div><div className="stat-value">{countBy('INTERVIEW')}</div></div></div>
              <div className="stat-card"><div><div className="stat-label">Selected</div><div className="stat-value">{countBy('SELECTED')}</div></div></div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3>Applicants — {selectedDrive.company} ({selectedDrive.roleTitle})</h3>
                <select style={{ width: '160px' }} value={stageFilter} onChange={(e) => setStageFilter(e.target.value)}>
                  <option value="ALL">All Stages</option>
                  <option value="APPLIED">APPLIED</option>
                  <option value="SHORTLISTED">SHORTLISTED</option>
                  <option value="INTERVIEW">INTERVIEW</option>
                  <option value="SELECTED">SELECTED</option>
                  <option value="REJECTED">REJECTED</option>
                </select>
              </div>
              {visibleApplicants.length === 0 ? (
                <div className="empty-state">No applicants in this stage.</div>
              ) : (
                visibleApplicants.map((app) => (
                  <div key={app.id} className="item-row">
                    <div>
                      <strong>{app.student.user.name}</strong> <span className="chip" style={{ marginLeft: '6px' }}>{app.student.rollNo}</span>
                      <div className="item-meta">CGPA: {app.student.cgpa} • Branch: {app.student.branch}</div>
                    </div>
                    <div className="toolbar">
                      <span className={statusClass(app.status)}>{app.status}</span>
                      <select value={app.status} onChange={(e) => updateStatus(app.id, e.target.value)} style={{ width: 'auto' }}>
                        <option value="APPLIED">APPLIED</option>
                        <option value="SHORTLISTED">SHORTLISTED</option>
                        <option value="INTERVIEW">INTERVIEW</option>
                        <option value="SELECTED">SELECTED</option>
                        <option value="REJECTED">REJECTED</option>
                      </select>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}