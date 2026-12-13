import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { fmtTime, useUI } from '../ui.jsx';

export default function Attendance() {
  const { user } = useAuth();
  const { say } = useUI();
  const [rows, setRows] = useState([]);
  const admin = user.role === 'admin';
  const load = () => api(admin ? '/attendance/today' : '/attendance/me').then(setRows).catch((e) => say(e.message));
  useEffect(() => { load(); }, []);

  if (admin) return (
    <>
      <h2>Attendance today</h2>
      <div className="cd"><div className="tw"><table>
        <thead><tr><th>Employee</th><th>In</th><th>Out</th><th></th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.employeeId}><td>{r.name}</td><td>{fmtTime(r.checkIn)}</td><td>{fmtTime(r.checkOut)}</td><td>{r.late && <span className="tag warn">Late</span>}</td></tr>)}</tbody>
      </table></div></div>
    </>
  );

  const todayStr = new Date().toISOString().slice(0, 10);
  const t = rows.find((r) => r.date === todayStr);
  const act = async (path, msg) => { try { await api('/attendance/' + path, { method: 'POST' }); load(); say(msg); } catch (e) { say(e.message); } };
  const hours = t?.checkOut ? ((new Date(t.checkOut) - new Date(t.checkIn)) / 36e5).toFixed(2) : null;

  return (
    <>
      <h2>My attendance</h2>
      <div className="cd">
        <p>{t ? `Checked in at ${fmtTime(t.checkIn)}${t.checkOut ? `, out at ${fmtTime(t.checkOut)} (${hours} hrs)` : ''}` : 'You have not checked in today.'}</p>
        {!t && <button className="btn" onClick={() => act('check-in', 'Checked in')}>Check in</button>}
        {t && !t.checkOut && <button className="btn" onClick={() => act('check-out', 'Checked out')}>Check out</button>}
        {t?.checkOut && <span className="tag ok">Day complete</span>}
      </div>
      <div className="cd" style={{ marginTop: 14 }}><b>History</b><div className="tw"><table><tbody>
        {rows.map((r) => <tr key={r._id}><td>{r.date}</td><td>{fmtTime(r.checkIn)}</td><td>{fmtTime(r.checkOut)}</td><td>{r.late && <span className="tag warn">Late</span>}</td></tr>)}
        {!rows.length && <tr><td>No records yet.</td></tr>}
      </tbody></table></div></div>
    </>
  );
}
