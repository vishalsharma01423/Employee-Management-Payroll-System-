import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', roles: ['ADMIN', 'HR', 'EMPLOYEE'] },
  { to: '/employees', label: 'Employees', roles: ['ADMIN', 'HR'] },
  { to: '/departments', label: 'Departments', roles: ['ADMIN', 'HR'] },
  { to: '/payroll', label: 'Payroll', roles: ['ADMIN', 'HR'] },
  { to: '/my-profile', label: 'My Profile', roles: ['EMPLOYEE'] },
  { to: '/my-payslips', label: 'My Payslips', roles: ['EMPLOYEE'] },
];

function pageTitle(pathname) {
  const map = {
    '/dashboard': 'Dashboard',
    '/employees': 'Employees',
    '/departments': 'Departments',
    '/payroll': 'Payroll',
    '/my-profile': 'My Profile',
    '/my-payslips': 'My Payslips',
  };
  return map[pathname] || 'PayrollHQ';
}

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(user.role));

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar__brand">
          <div className="sidebar__brand-mark">PH</div>
          <div className="sidebar__brand-name">PayrollHQ</div>
        </div>
        <nav className="sidebar__nav">
          {visibleItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `sidebar__link${isActive ? ' active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar__footer">
          <div className="sidebar__user">
            <strong>{user.username}</strong>
            {user.role}
          </div>
          <button className="sidebar__logout" onClick={handleLogout}>
            Sign out
          </button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="topbar__title">{pageTitle(location.pathname)}</div>
          <span className="role-badge">{user.role}</span>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
