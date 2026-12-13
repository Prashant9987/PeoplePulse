import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { Tag, useUI } from '../ui.jsx';

export default function Leave() {
  const { user } = useAuth();
  const { say } = useUI();
  const admin = user.role === 'admin';
  const [rows, setRows] = useState([]);
  const today = new Date().toISOString().slice(0, 10);
  const [f, setF] = useState({ type: 'Casual', from: today, to: today, reason: '' });
  const load = () => api('/leaves').then(setRows).catch((e) => say(e.message));
  useEffect(() => { load(); }, []);

  const decide = async (id, status) => {
    try { await api(`/leaves/${id}/status`, { method: 'PATCH', body: { status } }); load(); say('Leave ' + status.toLowerCase()); }
    catch (e) { say(e.message); }
  };
  const apply = async () => {
    try { await api('/leaves', { method: 'POST', body: f }); setF({ ...f, reason: '' }); load(); say('Leave request submitted'); }
    catch (e) { say(e.message); }
  };

  const table = (
    <div className="cd"><div className="tw"><table>
      <thead><tr><th>Employee</th><th>Type</th><th>Dates</th><th>Reason</th><th>Status</th>{admin && <th></th>}</tr></thead>
      <tbody>
        {rows.map((l) => (
          <tr key={l._id}>
            <td>{l.employeeName}</td><td>{l.type}</td><td>{l.from} to {l.to}</td><td>{l.reason}</td><td><Tag s={l.status} /></td>
            {admin && <td>{l.status === 'Pending' && <><button className="btn s" onClick={() => decide(l._id, 'Approved')}>Approve</button> <button className="btn s r" onClick={() => decide(l._id, 'Rejected')}>Reject</button></>}</td>}
          </tr>
        ))}
        {!rows.length && <tr><td>No requests yet.</td></tr>}
      </tbody>
    </table></div></div>
  );

  if (admin) return <><h2>Leave management</h2>{table}</>;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <>
      <h2>Apply for leave</h2>
      <div className="two">
        <div className="cd">
          <label htmlFor="lt">Leave type</label>
          <select id="lt" value={f.type} onChange={set('type')}><option>Casual</option><option>Sick</option><option>Earned</option></select>
          <label htmlFor="lf">From</label><input id="lf" type="date" value={f.from} onChange={set('from')} />
          <label htmlFor="lo">To</label><input id="lo" type="date" value={f.to} onChange={set('to')} />
          <label htmlFor="lw">Reason</label><input id="lw" value={f.reason} onChange={set('reason')} />
          <div className="row"><button className="btn" onClick={apply}>Submit request</button></div>
        </div>
        {table}
      </div>
    </>
  );
}
