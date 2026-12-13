import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import { useUI } from './ui.jsx';
import { api } from './api.js';

const NAV = {
  admin: [['/app', 'Dashboard', '▦'], ['/app/employees', 'Employees', '☺'], ['/app/signup-requests', 'Signup approvals', '✓'], ['/app/recruitment', 'Recruitment', '⚑'], ['/app/attendance', 'Attendance', '◷'], ['/app/leave', 'Leave', '✈'], ['/app/payroll', 'Payroll', '₹']],
  recruiter: [['/app', 'Dashboard', '▦'], ['/app/signup-requests', 'Signup approvals', '✓'], ['/app/recruitment', 'Recruitment', '⚑']],
  employee: [['/app', 'My Dashboard', '▦'], ['/app/attendance', 'My Attendance', '◷'], ['/app/leave', 'Apply for Leave', '✈'], ['/app/payroll', 'My Payslips', '₹']],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const { open, close, say } = useUI();
  const nav = useNavigate();
  const [collapsed, setCollapsed] = useState(window.innerWidth < 721);
  const mobile = () => window.innerWidth < 721;

  const toggleTheme = () => {
    const r = document.documentElement;
    const dark = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    r.dataset.theme = dark ? 'light' : 'dark';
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
    <div className="app">
      <nav className={'side' + (collapsed ? ' c' : '')}>
        <b>◉ <span>PeoplePulse</span></b>
        {NAV[user.role].map(([to, label, icon]) => (
          <NavLink key={to} to={to} title={collapsed ? label : undefined} aria-label={label} end={to === '/app'} className={({ isActive }) => (isActive ? 'on' : '')} onClick={() => mobile() && setCollapsed(true)}>
            {icon} <span>{label}</span>
          </NavLink>
        ))}
        <button style={{ marginTop: 'auto' }} onClick={confirmLogout}>⏻ <span>Log out</span></button>
      </nav>
      <div className="main">
        <div className="top">
          <button className="btn g s" aria-label="Toggle menu" onClick={() => setCollapsed(!collapsed)}>☰</button>
          <div className="sp" />
          <button className="btn g s" aria-label="Notifications" onClick={bell}>🔔</button>
          <button className="btn g s" onClick={toggleTheme}>Light/Dark</button>
          <span><b>{user.name}</b> <span className="tag">{user.role}</span></span>
        </div>
        <div className="pg"><Outlet /></div>
      </div>
    </div>
  );
}
