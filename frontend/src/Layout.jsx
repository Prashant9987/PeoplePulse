import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import { useUI } from './ui.jsx';
import { api } from './api.js';

const NAV = {
  admin: [['/app', 'Dashboard', '▦'], ['/app/employees', 'Employees', '☺'], ['/app/signup-requests', 'Signup approvals', '✓'], ['/app/recruitment', 'Recruitment', '⚑'], ['/app/attendance', 'Attendance', '◷'], ['/app/leave', 'Leave', '✈'], ['/app/payroll', 'Payroll', '₹'], ['/app/resources', 'Resources', '▤'], ['/app/progress', 'Progress', '↗']],
  recruiter: [['/app', 'Dashboard', '▦'], ['/app/signup-requests', 'Signup approvals', '✓'], ['/app/recruitment', 'Recruitment', '⚑'], ['/app/resources', 'Resources', '▤'], ['/app/progress', 'Progress', '↗']],
  employee: [['/app', 'My Dashboard', '▦'], ['/app/attendance', 'My Attendance', '◷'], ['/app/leave', 'Apply for Leave', '✈'], ['/app/payroll', 'My Payslips', '₹'], ['/app/resources', 'Resources', '▤'], ['/app/progress', 'Progress', '↗']],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const { open, close, say } = useUI();
  const nav = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(window.innerWidth < 721);
  const [darkMode, setDarkMode] = useState(() => {
    const theme = document.documentElement.dataset.theme;
    return theme ? theme === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const mobile = () => window.innerWidth < 721;
  const glassPointer = (e) => {
    const surface = e.target.closest('.app .cd, .app .top, .app .side');
    if (!surface) return;
    const bounds = surface.getBoundingClientRect();
    surface.style.setProperty('--glass-x', `${e.clientX - bounds.left}px`);
    surface.style.setProperty('--glass-y', `${e.clientY - bounds.top}px`);
  };

  const toggleTheme = () => {
    const nextDarkMode = !darkMode;
    document.documentElement.dataset.theme = nextDarkMode ? 'dark' : 'light';
    setDarkMode(nextDarkMode);
  };

  const confirmLogout = () => open(
    <>
      <h3>Log out?</h3><p>You will return to the home page.</p>
      <div className="row">
        <button className="btn g" onClick={close}>Stay</button>
        <button className="btn r" onClick={() => { close(); logout(); nav('/'); say('Signed out'); }}>Log out</button>
      </div>
    </>
  );

  const bell = async () => {
    const s = await api('/stats').catch(() => ({}));
    const items = user.role === 'admin' ? [`${s.pendingLeave ?? 0} leave requests need approval`, `${s.pipeline?.find((p) => p.stage === 'Interview')?.count ?? 0} candidates at interview stage`]
      : user.role === 'recruiter' ? [`${s.total ?? 0} candidates in the pipeline`]
      : ['Remember to check in each morning'];
    open(<><h3>Notifications</h3>{items.map((t) => <p className="cd" key={t}>{t}</p>)}<div className="row"><button className="btn" onClick={close}>Close</button></div></>);
  };

  return (
    <div className="app" onPointerMove={glassPointer}>
      <nav className={'side glass-surface' + (collapsed ? ' c' : '')}>
        <Link className="side-brand" to="/" title={collapsed ? 'PeoplePulse home' : undefined} aria-label="PeoplePulse home">◉ <span>PeoplePulse</span></Link>
        {NAV[user.role].map(([to, label, icon]) => (
          <NavLink key={to} to={to} title={collapsed ? label : undefined} aria-label={label} end={to === '/app'} className={({ isActive }) => (isActive ? 'on' : '')} onClick={() => mobile() && setCollapsed(true)}>
            <span className="nav-icon" aria-hidden="true">{icon}</span><span>{label}</span>
          </NavLink>
        ))}
        <button style={{ marginTop: 'auto' }} onClick={confirmLogout}><span className="nav-icon" aria-hidden="true">⏻</span><span>Log out</span></button>
      </nav>
      <div className="main">
        <div className="top glass-surface">
          <button className="btn g s" aria-label="Toggle menu" onClick={() => setCollapsed(!collapsed)}>☰</button>
          <div className="sp" />
          <button className="btn g s" aria-label="Notifications" onClick={bell}>🔔</button>
          <button className="btn g s theme-toggle" type="button" onClick={toggleTheme} title={`Switch to ${darkMode ? 'light' : 'dark'} mode`} aria-label={`Switch to ${darkMode ? 'light' : 'dark'} mode`}>
            <span aria-hidden="true">{darkMode ? '☀' : '☾'}</span>
          </button>
          <span><b>{user.name}</b> <span className="tag">{user.role}</span></span>
        </div>
        <div className="pg" key={location.pathname}><Outlet /></div>
      </div>
    </div>
  );
}
