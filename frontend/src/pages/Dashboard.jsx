import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

function Stat({ icon, label, value, note }) {
  return (
    <article className="cd dashboard-stat">
      <span className="dashboard-stat-icon" aria-hidden="true">{icon}</span>
      <div><small>{label}</small><strong>{value}</strong><span>{note}</span></div>
    </article>
  );
}

function Bar({ label, value, total, detail }) {
  const percent = total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0;
  return (
    <div className="dashboard-bar">
      <div><span>{label}</span><small>{detail || `${value} / ${total}`}</small></div>
      <div className="progress-track" role="progressbar" aria-label={label} aria-valuemin="0" aria-valuemax="100" aria-valuenow={percent}><span style={{ width: `${percent}%` }} /></div>
    </div>
  );
}

function DepartmentChart({ rows }) {
  if (!rows.length) return <p className="progress-empty">Department data is not available yet.</p>;

  const width = 620, baseline = 188, plotHeight = 142, plotLeft = 44, plotWidth = 558;
  const maxValue = Math.max(1, ...rows.map((row) => row.count));
  const axisMax = Math.max(4, Math.ceil(maxValue / 4) * 4);
  const step = plotWidth / rows.length;
  const barWidth = Math.min(42, step * 0.58);

  return (
    <figure className="department-chart">
      <figcaption>Employees by department</figcaption>
      <svg viewBox={`0 0 ${width} 238`} role="img" aria-label={`Employees by department: ${rows.map((row) => `${row._id}, ${row.count}`).join('; ')}`}>
        <defs>
          <linearGradient id="department-bar" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--pur)" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
        {[0, axisMax / 2, axisMax].map((tick) => {
          const y = baseline - (tick / axisMax) * plotHeight;
          return (
            <g key={tick}>
              <line x1={plotLeft} x2={plotLeft + plotWidth} y1={y} y2={y} className="chart-gridline" />
              <text x={plotLeft - 9} y={y + 4} textAnchor="end" className="chart-axis-label">{tick}</text>
            </g>
          );
        })}
        {rows.map((row, index) => {
          const height = (row.count / axisMax) * plotHeight;
          const x = plotLeft + (index * step) + ((step - barWidth) / 2);
          const label = row._id.length > 10 ? `${row._id.slice(0, 9)}…` : row._id;
          return (
            <g key={row._id} className="department-bar">
              <rect x={x} y={baseline - height} width={barWidth} height={height} rx="6" fill="url(#department-bar)">
                <title>{`${row._id}: ${row.count} ${row.count === 1 ? 'employee' : 'employees'}`}</title>
              </rect>
              <text x={x + barWidth / 2} y={baseline - height - 8} textAnchor="middle" className="chart-value">{row.count}</text>
              <text x={x + barWidth / 2} y={baseline + 22} textAnchor="middle" className="chart-axis-label">{label}</text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

function WorkforceChart({ active, total }) {
  const circumference = 2 * Math.PI * 45;
  const activePercent = total ? Math.round((active / total) * 100) : 0;
  const inactive = Math.max(0, total - active);
  return (
    <div className="workforce-chart">
      <p className="chart-caption">Workforce status</p>
      <div className="workforce-donut">
        <svg viewBox="0 0 120 120" role="img" aria-label={`${active} active and ${inactive} inactive employees`}>
          <circle className="donut-track" cx="60" cy="60" r="45" />
          <circle className="donut-value" cx="60" cy="60" r="45" style={{ strokeDasharray: `${circumference} ${circumference}`, strokeDashoffset: circumference * (1 - activePercent / 100) }} />
        </svg>
        <div className="donut-center"><strong>{activePercent}%</strong><span>active</span></div>
      </div>
      <div className="chart-legend">
        <span><i className="legend-active" />Active <b>{active}</b></span>
        <span><i className="legend-inactive" />Inactive <b>{inactive}</b></span>
      </div>
    </div>
  );
}

function Panel({ eyebrow, title, children, action }) {
  return <section className="cd dashboard-panel"><div className="section-heading"><div><p className="eyebrow">{eyebrow}</p><h3>{title}</h3></div>{action}</div>{children}</section>;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api('/stats').then(setData).catch((e) => setError(e.message)); }, []);

  if (error) return <p className="err" role="alert">{error}</p>;
  if (!data) return <p role="status">Loading dashboard...</p>;

  const name = user.name.split(' ')[0];
  if (data.role === 'employee') {
    const balances = Object.entries(data.balances);
    const checkedIn = Boolean(data.today);
    const checkedOut = Boolean(data.today?.checkOut);
    return (
      <div className="dashboard-page">
        <header className="dashboard-heading">
          <div><p className="eyebrow">MY WORKSPACE</p><h2>Welcome back, {name}</h2><p>Your attendance and time-off overview.</p></div>
          <Link className="btn" to="/app/progress">View my progress <span aria-hidden="true">→</span></Link>
        </header>
        <div className="dashboard-stat-grid">
          <Stat icon="◷" label="Today's attendance" value={checkedOut ? 'Complete' : checkedIn ? 'Checked in' : 'Not checked in'} note={checkedOut ? 'You are all set for today' : checkedIn ? 'Remember to check out' : 'Check in when you start'} />
          {balances.map(([type, value]) => <Stat key={type} icon="✈" label={`${type} leave`} value={`${value} days`} note="Current balance" />)}
        </div>
        <div className="two dashboard-lower">
          <Panel eyebrow="TODAY" title="Attendance">
            <div className="dashboard-status"><span className={'status-dot' + (checkedIn ? ' active' : '')} /><div><b>{checkedOut ? 'Your workday is complete' : checkedIn ? 'You are checked in' : 'You have not checked in yet'}</b><p>{data.today?.checkIn ? `Check-in recorded at ${new Date(data.today.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.` : 'Use attendance to check in or review your history.'}</p></div></div>
            <Link className="text-link" to="/app/attendance">Go to attendance <span aria-hidden="true">→</span></Link>
          </Panel>
          <Panel eyebrow="SHORTCUTS" title="Quick access">
            <div className="dashboard-shortcuts">
              <Link to="/app/leave"><span aria-hidden="true">✈</span> Request time off <span aria-hidden="true">→</span></Link>
              <Link to="/app/payroll"><span aria-hidden="true">₹</span> View payslips <span aria-hidden="true">→</span></Link>
              <Link to="/app/resources"><span aria-hidden="true">▤</span> Browse resources <span aria-hidden="true">→</span></Link>
            </div>
          </Panel>
        </div>
      </div>
    );
  }

  if (data.role === 'recruiter') {
    const interviews = data.pipeline.find((item) => item.stage === 'Interview')?.count ?? 0;
    const selected = data.pipeline.find((item) => item.stage === 'Selected')?.count ?? 0;
    const active = data.pipeline.filter((item) => !['Selected', 'Rejected'].includes(item.stage)).reduce((sum, item) => sum + item.count, 0);
    return (
      <div className="dashboard-page">
        <header className="dashboard-heading">
          <div><p className="eyebrow">HIRING WORKSPACE</p><h2>Welcome back, {name}</h2><p>Keep candidate reviews moving through the pipeline.</p></div>
          <Link className="btn" to="/app/recruitment">Open pipeline <span aria-hidden="true">→</span></Link>
        </header>
        <div className="dashboard-stat-grid">
          <Stat icon="☺" label="Candidates" value={data.total} note="Across all stages" />
          <Stat icon="◷" label="In progress" value={active} note="Active pipeline candidates" />
          <Stat icon="▦" label="At interview" value={interviews} note="Ready for next steps" />
          <Stat icon="✓" label="Selected" value={selected} note="Moved to selected" />
        </div>
        <div className="two dashboard-lower">
          <Panel eyebrow="HIRING OVERVIEW" title="Pipeline distribution" action={<Link className="text-link" to="/app/progress">Details <span aria-hidden="true">→</span></Link>}>
            {data.pipeline.map((item) => <Bar key={item.stage} label={item.stage} value={item.count} total={data.total} />)}
            {!data.total && <p className="progress-empty">No candidates yet. Add your first candidate to get started.</p>}
          </Panel>
          <Panel eyebrow="SHORTCUTS" title="Quick access">
            <div className="dashboard-shortcuts">
              <Link to="/app/recruitment"><span aria-hidden="true">⚑</span> Manage candidates <span aria-hidden="true">→</span></Link>
              <Link to="/app/signup-requests"><span aria-hidden="true">✓</span> Review signup requests <span aria-hidden="true">→</span></Link>
              <Link to="/app/resources"><span aria-hidden="true">▤</span> Browse resources <span aria-hidden="true">→</span></Link>
            </div>
          </Panel>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <header className="dashboard-heading">
        <div><p className="eyebrow">PEOPLE OPERATIONS</p><h2>Welcome back, {name}</h2><p>Your team's HR activity at a glance.</p></div>
        <Link className="btn" to="/app/progress">View team progress <span aria-hidden="true">→</span></Link>
      </header>
      <div className="dashboard-stat-grid">
        <Stat icon="☺" label="Total employees" value={data.employees} note="Across all departments" />
        <Stat icon="✓" label="Active" value={data.active} note="Active employee records" />
        <Stat icon="✈" label="On leave today" value={data.onLeave} note="Approved leave" />
        <Stat icon="◷" label="Pending leave" value={data.pendingLeave} note="Awaiting review" />
        <Stat icon="⚑" label="Open positions" value={data.openPositions} note="Roles in the pipeline" />
      </div>
      <div className="two dashboard-lower">
        <Panel eyebrow="WORKFORCE" title="Team overview" action={<Link className="text-link" to="/app/progress">Full report <span aria-hidden="true">→</span></Link>}>
          <div className="team-charts">
            <DepartmentChart rows={data.byDept} />
            <WorkforceChart active={data.active} total={data.employees} />
          </div>
        </Panel>
        <Panel eyebrow="SHORTCUTS" title="Quick access">
          <div className="dashboard-shortcuts">
            <Link to="/app/employees"><span aria-hidden="true">☺</span> Manage employees <span aria-hidden="true">→</span></Link>
            <Link to="/app/leave"><span aria-hidden="true">✈</span> Review leave requests <span aria-hidden="true">→</span></Link>
            <Link to="/app/recruitment"><span aria-hidden="true">⚑</span> Open recruitment <span aria-hidden="true">→</span></Link>
            <Link to="/app/resources"><span aria-hidden="true">▤</span> Browse resources <span aria-hidden="true">→</span></Link>
          </div>
        </Panel>
      </div>
    </div>
  );
}
