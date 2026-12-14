import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

const LEAVE_ALLOWANCE = { Casual: 12, Sick: 8, Earned: 15 };
const TERMINAL_STAGES = ['Selected', 'Rejected'];

function percentage(value, total) {
  return total > 0 ? Math.min(100, Math.max(0, Math.round((value / total) * 100))) : 0;
}

function ProgressBar({ label, value, total, detail }) {
  const amount = percentage(value, total);
  return (
    <div className="progress-row">
      <div className="progress-row-label"><b>{label}</b><span>{detail || `${value} / ${total}`}</span></div>
      <div className="progress-track" role="progressbar" aria-label={label} aria-valuemin="0" aria-valuemax="100" aria-valuenow={amount}>
        <span style={{ width: `${amount}%` }} />
      </div>
    </div>
  );
}

function SummaryCard({ label, value, note, icon }) {
  return <article className="cd progress-summary"><span className="progress-summary-icon" aria-hidden="true">{icon}</span><small>{label}</small><strong>{value}</strong><span>{note}</span></article>;
}

function recentWindow() {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const start = new Date(today);
  start.setUTCDate(start.getUTCDate() - 29);
  const startString = start.toISOString().slice(0, 10);
  let weekdays = 0;
  for (const cursor = new Date(start); cursor <= today; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
    const day = cursor.getUTCDay();
    if (day > 0 && day < 6) weekdays += 1;
  }
  return { startString, todayString: today.toISOString().slice(0, 10), weekdays };
}

export default function Progress() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const requests = user.role === 'admin'
      ? [api('/stats'), api('/leaves'), api('/attendance/today'), api('/candidates')]
      : user.role === 'recruiter'
        ? [api('/stats'), api('/candidates')]
        : [api('/stats'), api('/attendance/me'), api('/leaves')];
    Promise.all(requests)
      .then((results) => setData({ stats: results[0], records: results.slice(1) }))
      .catch((e) => setError(e.message));
  }, [user.role]);

  if (error) return <p className="err" role="alert">{error}</p>;
  if (!data) return <p role="status">Loading progress...</p>;

  const { stats, records } = data;

  if (user.role === 'employee') {
    const [attendance, leaves] = records;
    const window = recentWindow();
    const recent = attendance.filter((item) => item.date >= window.startString && item.date <= window.todayString);
    const onTime = recent.filter((item) => !item.late).length;
    return (
      <div className="progress-page">
        <header className="progress-heading"><div><p className="eyebrow">YOUR WORKSPACE</p><h2>My progress</h2><p>A clear view of your attendance and time-off balances.</p></div><Link className="btn g" to="/app">Back to dashboard</Link></header>
        <div className="progress-summary-grid">
          <SummaryCard label="Attendance days" value={recent.length} note="Recorded in the last 30 days" icon="◷" />
          <SummaryCard label="On-time check-ins" value={onTime} note={`Out of ${recent.length} recorded days`} icon="✓" />
          <SummaryCard label="Leave types" value={Object.keys(stats.balances).length} note="Balances tracked" icon="✈" />
        </div>
        <div className="two progress-panels">
          <section className="cd progress-panel">
            <p className="eyebrow">LAST 30 DAYS</p><h3>Attendance consistency</h3>
            <p className="panel-copy">Compared with weekdays in this period; public holidays and individual schedules are not excluded.</p>
            <ProgressBar label="Attendance recorded" value={recent.length} total={window.weekdays} detail={`${recent.length} of ${window.weekdays} weekdays`} />
            <ProgressBar label="On-time check-ins" value={onTime} total={recent.length} detail={recent.length ? `${percentage(onTime, recent.length)}% of recorded days` : 'No check-ins recorded'} />
            <Link className="text-link" to="/app/attendance">View attendance history <span aria-hidden="true">→</span></Link>
          </section>
          <section className="cd progress-panel">
            <p className="eyebrow">TIME OFF</p><h3>Leave balances</h3>
            <p className="panel-copy">Remaining days by leave type, based on your current requests.</p>
            {Object.entries(LEAVE_ALLOWANCE).map(([type, allowance]) => {
              const remaining = stats.balances[type] ?? 0;
              return <ProgressBar key={type} label={`${type} leave`} value={Math.max(0, remaining)} total={allowance} detail={`${remaining} of ${allowance} days remaining`} />;
            })}
            <Link className="text-link" to="/app/leave">Manage leave requests <span aria-hidden="true">→</span></Link>
          </section>
        </div>
        {leaves.length > 0 && <p className="progress-footnote">Leave balances include your current requests.</p>}
      </div>
    );
  }

  if (user.role === 'recruiter') {
    const candidates = records[0];
    const total = stats.total;
    const active = candidates.filter((candidate) => !TERMINAL_STAGES.includes(candidate.stage)).length;
    const selected = candidates.filter((candidate) => candidate.stage === 'Selected').length;
    return (
      <div className="progress-page">
        <header className="progress-heading"><div><p className="eyebrow">HIRING WORKSPACE</p><h2>Recruitment progress</h2><p>Track candidate movement through the hiring pipeline.</p></div><Link className="btn g" to="/app/recruitment">Open pipeline</Link></header>
        <div className="progress-summary-grid">
          <SummaryCard label="Candidates" value={total} note="Across all stages" icon="☺" />
          <SummaryCard label="In progress" value={active} note="Not yet selected or rejected" icon="◷" />
          <SummaryCard label="Selected" value={selected} note="Moved to the final stage" icon="✓" />
        </div>
        <section className="cd progress-panel">
          <p className="eyebrow">CANDIDATE DISTRIBUTION</p><h3>Pipeline progress</h3>
          <p className="panel-copy">Each bar shows the share of candidates currently in that stage.</p>
          {stats.pipeline.map((stage) => <ProgressBar key={stage.stage} label={stage.stage} value={stage.count} total={total} detail={`${stage.count} ${stage.count === 1 ? 'candidate' : 'candidates'}`} />)}
          {!total && <p className="progress-empty">Add a candidate to start tracking pipeline progress.</p>}
        </section>
      </div>
    );
  }

  const [leaves, attendance, candidates] = records;
  const employees = stats.employees;
  const present = attendance.filter((item) => item.checkIn).length;
  const resolvedLeaves = leaves.filter((item) => item.status !== 'Pending').length;
  const selected = candidates.filter((item) => item.stage === 'Selected').length;
  return (
    <div className="progress-page">
      <header className="progress-heading"><div><p className="eyebrow">PEOPLE OPERATIONS</p><h2>Team progress</h2><p>Live workforce, attendance, leave, and hiring indicators.</p></div><Link className="btn g" to="/app">Back to dashboard</Link></header>
      <div className="progress-summary-grid">
        <SummaryCard label="Active employees" value={`${stats.active} / ${employees}`} note={`${percentage(stats.active, employees)}% of the workforce`} icon="☺" />
        <SummaryCard label="Checked in today" value={`${present} / ${employees}`} note="Attendance records today" icon="◷" />
        <SummaryCard label="Leave requests reviewed" value={resolvedLeaves} note={`Out of ${leaves.length} requests`} icon="✈" />
        <SummaryCard label="Candidates selected" value={selected} note={`Out of ${candidates.length} candidates`} icon="✓" />
      </div>
      <section className="cd progress-panel">
        <p className="eyebrow">TEAM OVERVIEW</p><h3>Operational progress</h3>
        <ProgressBar label="Active workforce" value={stats.active} total={employees} detail={`${stats.active} of ${employees} employees`} />
        <ProgressBar label="Attendance today" value={present} total={employees} detail={`${present} of ${employees} employees checked in`} />
        <ProgressBar label="Leave requests reviewed" value={resolvedLeaves} total={leaves.length} detail={`${resolvedLeaves} of ${leaves.length} requests resolved`} />
        <ProgressBar label="Candidates selected" value={selected} total={candidates.length} detail={`${selected} of ${candidates.length} candidates`} />
      </section>
    </div>
  );
}
