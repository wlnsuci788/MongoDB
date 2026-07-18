import { Link, useNavigate } from 'react-router-dom';
import { clearToken } from '../utils/auth';

const Layout = ({ children }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    clearToken();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div>SP</div>
          <span>Smart Parking</span>
        </div>
        <nav className="sidebar-nav">
          <Link to="/">Dashboard</Link>
          <Link to="/users">Users</Link>
          <Link to="/parking-areas">Parking Area</Link>
          <Link to="/parking-slots">Parking Slot</Link>
          <Link to="/reservations">Reservation</Link>
          <Link to="/parking-history">Parking History</Link>
          <Link to="/reports">Reports</Link>
          <Link to="/profile">Profile</Link>
          <button type="button" className="sidebar-logout" onClick={handleLogout}>Logout</button>
        </nav>
      </aside>
      <div className="page-wrapper">
        <header className="topbar">Smart Parking Management System</header>
        <main className="content-area">{children}</main>
      </div>
    </div>
  );
};

export default Layout;
