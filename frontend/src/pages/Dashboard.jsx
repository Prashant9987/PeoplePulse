import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

const Card = ({ l, n }) => <div className="cd"><small>{l}</small><div className="n">{n}</div></div>;

function Bars({ rows }) {
  const max = Math.max(1, ...rows.map((r) => r.v));
  return rows.map((r) => (
    <div className="bar" key={r.k}><span>{r.k}</span><i style={{ width: (r.v / max) * 60 + '%' }} /><span>{r.v}</span></div>
  ));
}

export default function Dashboard() {
  const { user } = useAuth();
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api('/stats').then(setD).catch((e) => setErr(e.message)); }, []);
  if (err) return <p className="err">{err}</p>;
  if (!d) return <p>Loading...</p>;

  if (d.role === 'employee') return (
    <>
      <h2>Hello, {user.name.split(' ')[0]}</h2>
      <div className="grid">
        <Card l="Today" n={d.today ? (d.today.checkOut ? 'Checked out' : 'Checked in') : 'Not checked in'} />
        {Object.entries(d.balances).map(([k, v]) => <Card key={k} l={`${k} leave left`} n={v} />)}
      </div>
    </>
  );

  const pipe = <div className="cd"><b>Hiring pipeline</b><Bars rows={d.pipeline.map((p) => ({ k: p.stage, v: p.count }))} /></div>;
  if (d.role === 'recruiter') return (
    <>
      <h2>Recruitment overview</h2>
      <div className="grid"><Card l="Candidates" n={d.total} />{d.pipeline.filter((p) => ['Interview', 'Selected'].includes(p.stage)).map((p) => <Card key={p.stage} l={p.stage} n={p.count} />)}</div>
      {pipe}
    </>
  );

  return (
    <>
      <h2>HR dashboard</h2>
      <div className="grid">
        <Card l="Total employees" n={d.employees} /><Card l="Active" n={d.active} /><Card l="On leave today" n={d.onLeave} />
        <Card l="Pending leave" n={d.pendingLeave} /><Card l="Open positions" n={d.openPositions} />
      </div>
      <div className="two">
        <div className="cd"><b>Employees by department</b><Bars rows={d.byDept.map((x) => ({ k: x._id, v: x.count }))} /></div>
        {pipe}
      </div>
    </>
  );
}
