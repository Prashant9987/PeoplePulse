import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Tag, useUI } from '../ui.jsx';

function EmployeeForm({ emp, onSaved }) {
  const { close, say } = useUI();
  const [f, setF] = useState(emp || { name: '', department: '', designation: '', salary: '', status: 'Active' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = async () => {
    try {
      const body = { ...f, salary: Number(f.salary) };
      if (emp) await api('/employees/' + emp._id, { method: 'PUT', body }); else await api('/employees', { method: 'POST', body });
      close(); onSaved(); say('Employee saved');
    } catch (e) { say(e.message); }
  };
  return (
    <>
      <h3>{emp ? 'Edit' : 'Add'} employee</h3>
      <label htmlFor="fn">Name</label><input id="fn" value={f.name} onChange={set('name')} />
      <label htmlFor="fd">Department</label><input id="fd" value={f.department} onChange={set('department')} />
      <label htmlFor="fr">Designation</label><input id="fr" value={f.designation || ''} onChange={set('designation')} />
      <label htmlFor="fs">Monthly salary</label><input id="fs" type="number" value={f.salary} onChange={set('salary')} />
      <label htmlFor="ft">Status</label>
      <select id="ft" value={f.status} onChange={set('status')}><option>Active</option><option>Inactive</option></select>
      <div className="row"><button className="btn g" onClick={close}>Cancel</button><button className="btn" onClick={save}>Save changes</button></div>
    </>
  );
}

export default function Employees() {
  const { open, close, say } = useUI();
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const [dept, setDept] = useState('');
  const [depts, setDepts] = useState([]);

  const load = () => {
    const qs = new URLSearchParams({ ...(q && { q }), ...(dept && { department: dept }) });
    api('/employees?' + qs).then(setRows).catch((e) => say(e.message));
  };
  useEffect(load, [q, dept]);
  useEffect(() => { api('/employees').then((all) => setDepts([...new Set(all.map((e) => e.department))])); }, [rows.length]);

  const remove = (e) => open(
    <>
      <h3>Delete {e.name}?</h3><p>This removes the employee record.</p>
      <div className="row">
        <button className="btn g" onClick={close}>Keep</button>
        <button className="btn r" onClick={async () => { await api('/employees/' + e._id, { method: 'DELETE' }); close(); load(); say('Employee deleted'); }}>Delete</button>
      </div>
    </>
  );

  return (
    <>
      <h2>Employees</h2>
      <div className="bar2">
        <input placeholder="Search by name or ID" aria-label="Search" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Department" value={dept} onChange={(e) => setDept(e.target.value)}>
          <option value="">All departments</option>{depts.map((d) => <option key={d}>{d}</option>)}
        </select>
        <button className="btn" onClick={() => open(<EmployeeForm onSaved={load} />)}>Add employee</button>
      </div>
      <div className="cd"><div className="tw"><table>
        <thead><tr><th>ID</th><th>Name</th><th>Department</th><th>Role</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {rows.map((e) => (
            <tr key={e._id}>
              <td>{e.employeeId}</td><td>{e.name}</td><td>{e.department}</td><td>{e.designation}</td><td><Tag s={e.status} /></td>
              <td><button className="btn g s" onClick={() => open(<EmployeeForm emp={e} onSaved={load} />)}>Edit</button> <button className="btn g s" onClick={() => remove(e)}>Delete</button></td>
            </tr>
          ))}
          {!rows.length && <tr><td>No employees match.</td></tr>}
        </tbody>
      </table></div></div>
    </>
  );
}
