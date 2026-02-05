import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Layout() {
  const { user, logout } = useAuth();
  return (
    <div className="app-shell">
      <aside>
        <h2>Patient Manager</h2>
        <nav>
          <Link to="/">Dashboard</Link>
          <Link to="/patients">Patients</Link>
          <Link to="/appointments">Appointments</Link>
          <Link to="/visits">Visits</Link>
          {user?.role === 'ADMIN' && <Link to="/admin">Admin</Link>}
        </nav>
        <p>{user?.fullName} ({user?.role})</p>
        <button onClick={logout}>Logout</button>
      </aside>
      <main><Outlet /></main>
    </div>
  );
}
