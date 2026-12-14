import { useEffect, useMemo, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { fmtTime, useUI } from '../ui.jsx';

function dateValue(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function localDate(value) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function getRange(period, anchor, customFrom, customTo) {
  if (period === 'custom') return { from: customFrom, to: customTo };
  const selected = localDate(anchor);
  const today = dateValue(new Date());
  if (period === 'week') {
    const from = new Date(selected);
    from.setDate(from.getDate() - ((from.getDay() + 6) % 7));
    const to = new Date(from);
    to.setDate(to.getDate() + 6);
    return { from: dateValue(from), to: dateValue(to) > today ? today : dateValue(to) };
  }
  const from = new Date(selected.getFullYear(), selected.getMonth(), 1);
  const to = new Date(selected.getFullYear(), selected.getMonth() + 1, 0);
  return { from: dateValue(from), to: dateValue(to) > today ? today : dateValue(to) };
}

function StatusTag({ day }) {
  if (day.status === 'Present') return <><span className="tag ok">Present</span>{day.late && <span className="tag late">Late punch-in</span>}</>;
  if (day.status === 'On leave') return <span className="tag warn">On leave</span>;
  return <span className="tag bad">Absent</span>;
}

function AttendanceDetails({ employeeId, from, to }) {
  const { close } = useUI();
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    const query = new URLSearchParams({ employeeId, from, to });
    api('/attendance/report?' + query).then((result) => {
      if (active) setReport(result);
    }).catch((e) => {
      if (active) setError(e.message);
    });
    return () => { active = false; };
  }, [employeeId, from, to]);

  if (error) return <div className="attendance-details"><h3>Attendance details</h3><p className="err" role="alert">{error}</p><div className="row"><button className="btn" onClick={close}>Close</button></div></div>;
  if (!report) return <div className="attendance-details"><h3>Loading attendance...</h3></div>;

  return (
    <div className="attendance-details">
      <header className="attendance-detail-heading">
        <div><p className="eyebrow">{report.department} · {report.employeeId}</p><h3>{report.name}</h3><p>{report.from} to {report.to}</p></div>
        <button className="btn g s" type="button" aria-label="Close attendance details" onClick={close}>×</button>
      </header>
      <div className="attendance-detail-summary">
        <div><b>{report.summary.present}</b><span>Present</span></div>
        <div><b>{report.summary.absent}</b><span>Absent</span></div>
        <div><b>{report.summary.onLeave}</b><span>On leave</span></div>
        <div><b>{report.summary.late}</b><span>Late punch-ins</span></div>
      </div>
      <p className="attendance-note">Weekdays only; company holidays are not configured in this report.</p>
      <div className="tw attendance-days">
        <table>
          <thead><tr><th>Date</th><th>Status</th><th>Check in</th><th>Check out</th></tr></thead>
          <tbody>
            {report.days.map((day) => (
              <tr key={day.date}>
                <td>{day.date}</td>
                <td><div className="attendance-status">{<StatusTag day={day} />}</div></td>
                <td>{fmtTime(day.checkIn)}</td><td>{fmtTime(day.checkOut)}</td>
              </tr>
            ))}
            {!report.days.length && <tr><td colSpan="4">No scheduled weekdays in this range.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="row"><button className="btn g" onClick={close}>Close</button></div>
    </div>
  );
}

function AdminAttendance() {
  const { open } = useUI();
  const [period, setPeriod] = useState('month');
  const [anchor, setAnchor] = useState(dateValue(new Date()));
  const [customFrom, setCustomFrom] = useState(() => {
    const date = new Date();
    return dateValue(new Date(date.getFullYear(), date.getMonth(), 1));
  });
  const [customTo, setCustomTo] = useState(dateValue(new Date()));
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const range = useMemo(() => getRange(period, anchor, customFrom, customTo), [period, anchor, customFrom, customTo]);
  const today = dateValue(new Date());

  useEffect(() => {
    let active = true;
    if (!range.from || !range.to || range.from > range.to) {
      setLoading(false);
      setError('Choose a valid date range with the start on or before the end.');
      setReport(null);
      return () => { active = false; };
    }
    setLoading(true);
    setError('');
    const query = new URLSearchParams(range);
    api('/attendance/report?' + query).then((result) => {
      if (active) setReport(result);
    }).catch((e) => {
      if (active) { setError(e.message); setReport(null); }
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [range.from, range.to]);

  const totals = (report?.employees || []).reduce((all, employee) => ({
    present: all.present + employee.present,
    absent: all.absent + employee.absent,
    onLeave: all.onLeave + employee.onLeave,
    late: all.late + employee.late,
  }), { present: 0, absent: 0, onLeave: 0, late: 0 });

  return (
    <>
      <header className="attendance-heading">
        <div><p className="eyebrow">PEOPLE OPERATIONS</p><h2>Attendance overview</h2><p>Choose a period, then select an employee to inspect daily records.</p></div>
        <div className="attendance-period">
          <label htmlFor="attendance-period">View</label>
          <select id="attendance-period" value={period} onChange={(e) => setPeriod(e.target.value)}>
            <option value="week">Week</option><option value="month">Month</option><option value="custom">Custom range</option>
          </select>
        </div>
      </header>
      <section className="cd attendance-controls" aria-label="Attendance date filters">
        {period !== 'custom' ? (
          <label>{period === 'week' ? 'Choose a date in the week' : 'Choose a month'}<input type="date" max={today} value={anchor} onChange={(e) => setAnchor(e.target.value)} /></label>
        ) : (
          <>
            <label htmlFor="attendance-from">From<input id="attendance-from" type="date" max={today} value={customFrom} onChange={(e) => setCustomFrom(e.target.value)} /></label>
            <label htmlFor="attendance-to">To<input id="attendance-to" type="date" max={today} value={customTo} onChange={(e) => setCustomTo(e.target.value)} /></label>
          </>
        )}
        {range.from && range.to && <span className="attendance-range">{range.from} <span aria-hidden="true">→</span> {range.to}</span>}
      </section>
      {error && <p className="err" role="alert">{error}</p>}
      {!error && <div className="attendance-summary-grid">
        <article className="cd"><small>Present days</small><strong>{loading ? '—' : totals.present}</strong></article>
        <article className="cd"><small>Absent days</small><strong>{loading ? '—' : totals.absent}</strong></article>
        <article className="cd"><small>Approved leave days</small><strong>{loading ? '—' : totals.onLeave}</strong></article>
        <article className="cd"><small>Late punch-ins</small><strong>{loading ? '—' : totals.late}</strong></article>
      </div>}
      <section className="cd attendance-report">
        <div className="section-heading"><div><p className="eyebrow">TEAM REPORT</p><h3>Employee attendance</h3></div><span className="tag">{report?.employees.length ?? 0} employees</span></div>
        <p className="attendance-note">Weekdays only; company holidays are not configured. Click an employee name for daily check-in details.</p>
        <div className="tw">
          <table>
            <thead><tr><th>Employee</th><th>Department</th><th>Present</th><th>Absent</th><th>On leave</th><th>Late punch-ins</th></tr></thead>
            <tbody>
              {loading && <tr><td colSpan="6">Loading attendance report...</td></tr>}
              {!loading && report?.employees.map((employee) => (
                <tr key={employee.employeeId}>
                  <td><button className="attendance-name" type="button" onClick={() => open(<AttendanceDetails employeeId={employee.employeeId} from={range.from} to={range.to} />)}>{employee.name}<span aria-hidden="true">↗</span></button></td>
                  <td>{employee.department}</td><td><span className="tag ok">{employee.present}</span></td><td><span className="tag bad">{employee.absent}</span></td><td><span className="tag warn">{employee.onLeave}</span></td><td><span className="tag late">{employee.late}</span></td>
                </tr>
              ))}
              {!loading && report?.employees.length === 0 && <tr><td colSpan="6">No employees found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

function EmployeeAttendance() {
  const { say } = useUI();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const load = () => api('/attendance/me').then(setRows).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const todayStr = new Date().toISOString().slice(0, 10);
  const today = rows.find((row) => row.date === todayStr);
  const act = async (path, message) => {
    try { await api('/attendance/' + path, { method: 'POST' }); await load(); say(message); }
    catch (e) { say(e.message); }
  };
  const hours = today?.checkOut ? ((new Date(today.checkOut) - new Date(today.checkIn)) / 36e5).toFixed(2) : null;

  return (
    <>
      <h2>My attendance</h2>
      {error && <p className="err" role="alert">{error}</p>}
      <div className="cd attendance-self">
        <div><p className="eyebrow">TODAY</p><h3>{today ? (today.checkOut ? 'Your workday is complete' : 'You are checked in') : 'Ready to start your day?'}</h3><p>{today ? `Checked in at ${fmtTime(today.checkIn)}${today.checkOut ? `, out at ${fmtTime(today.checkOut)} (${hours} hrs)` : ''}` : 'Check in to record your attendance.'}</p></div>
        {!today && <button className="btn" onClick={() => act('check-in', 'Checked in')}>Check in</button>}
        {today && !today.checkOut && <button className="btn" onClick={() => act('check-out', 'Checked out')}>Check out</button>}
        {today?.checkOut && <span className="tag ok">Day complete</span>}
      </div>
      <section className="cd attendance-report attendance-history">
        <div className="section-heading"><div><p className="eyebrow">RECENT ACTIVITY</p><h3>Attendance history</h3></div><span className="tag">{rows.length} days</span></div>
        <div className="tw"><table>
          <thead><tr><th>Date</th><th>Check in</th><th>Check out</th><th>Status</th></tr></thead>
          <tbody>
            {rows.map((row) => <tr key={row._id}><td>{row.date}</td><td>{fmtTime(row.checkIn)}</td><td>{fmtTime(row.checkOut)}</td><td><div className="attendance-status"><span className="tag ok">{row.checkOut ? 'Complete' : 'Checked in'}</span>{row.late && <span className="tag late">Late punch-in</span>}</div></td></tr>)}
            {!rows.length && !error && <tr><td colSpan="4">No attendance records yet.</td></tr>}
          </tbody>
        </table></div>
      </section>
    </>
  );
}

export default function Attendance() {
  const { user } = useAuth();
  return user.role === 'admin' ? <AdminAttendance /> : <EmployeeAttendance />;
}
