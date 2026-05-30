import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import './Layout.css';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/auth');
  }

  const initials = user?.display_name
    ?.split(/[\s_]/).map(w => w[0]).join('').toUpperCase().slice(0, 2) || '??';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="logo">SplitEnds</div>
        <nav>
          <NavLink to="/"        end>🏠 Home</NavLink>
          <NavLink to="/splits"     >↔ Splits & Owes</NavLink>
          <NavLink to="/people"     >👥 People</NavLink>
          <NavLink to="/history"    >🕐 History</NavLink>
        </nav>
        <div className="user-pill">
          <div className="avatar">{initials}</div>
          <div className="user-info">
            <span className="uname">@{user?.username}</span>
            <span className="ucur">{user?.currency}</span>
          </div>
          <button onClick={handleLogout} className="logout-btn" title="Log out">⏻</button>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
