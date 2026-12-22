import { useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : 'U';

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <div className="brand-mark">C</div>
        <span>CampusHire</span>
      </div>
      {user && (
        <div className="navbar-user">
          <div className="avatar-circle">{initials}</div>
          <span>{user.name}</span>
          <span className="role-pill">{user.role}</span>
          <button onClick={handleLogout} className="btn btn-light">Logout</button>
        </div>
      )}
    </nav>
  );
}