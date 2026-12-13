import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useUI } from '../ui.jsx';

const STAGES = ['Applied', 'Screening', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];
const JOBS = ['Frontend Developer', 'Data Analyst', 'Sales Executive'];

function CandidateForm({ onSaved }) {
  const { close, say } = useUI();
  const [name, setName] = useState('');
  const [job, setJob] = useState(JOBS[0]);
  const save = async () => {
    if (!name.trim()) return say('Enter the candidate name.');
    try { await api('/candidates', { method: 'POST', body: { name, job } }); close(); onSaved(); say('Candidate added'); }
    catch (e) { say(e.message); }
  };
  return (
    <>
      <h3>Add candidate</h3>
      <label htmlFor="cn">Name</label><input id="cn" value={name} onChange={(e) => setName(e.target.value)} />
      <label htmlFor="cj">Applying for</label>
      <select id="cj" value={job} onChange={(e) => setJob(e.target.value)}>{JOBS.map((j) => <option key={j}>{j}</option>)}</select>
      <div className="row"><button className="btn g" onClick={close}>Cancel</button><button className="btn" onClick={save}>Add candidate</button></div>
    </>
  );
}

export default function Recruitment() {
  const { open, say } = useUI();
  const [list, setList] = useState([]);
  const load = () => api('/candidates').then(setList).catch((e) => say(e.message));
  useEffect(() => { load(); }, []);

  const move = async (c, stage) => {
    try { await api(`/candidates/${c._id}/stage`, { method: 'PATCH', body: { stage } }); load(); say('Moved to ' + stage); }
    catch (e) { say(e.message); }
  };

  return (
    <>
      <h2>Recruitment pipeline</h2>
      <div className="bar2"><button className="btn" onClick={() => open(<CandidateForm onSaved={load} />)}>Add candidate</button></div>
      <div className="kan">
        {STAGES.map((s) => (
          <div className="col" key={s}>
            <h4>{s} ({list.filter((c) => c.stage === s).length})</h4>
            {list.filter((c) => c.stage === s).map((c) => (
              <div className="cd" key={c._id}>
                <b>{c.name}</b><br /><small>{c.job}</small>
                <select aria-label={'Move ' + c.name} value={c.stage} onChange={(e) => move(c, e.target.value)} style={{ marginTop: 6 }}>
                  {STAGES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}
