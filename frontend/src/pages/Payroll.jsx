import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { useUI } from '../ui.jsx';

const inr = (n) => '₹' + n.toLocaleString('en-IN');

function Payslip({ p }) {
  const { close } = useUI();
  const row = (a, b) => <tr key={a}><td>{a}</td><td>{b}</td></tr>;
  return (
    <>
      <h3>Payslip</h3>
      <p>{p.name} ({p.employeeId})<br /><small>{p.designation}, {p.department}</small></p>
      <table><tbody>
        {row('Basic', inr(p.basic))}{row('House rent allowance', inr(p.hra))}{row('Other allowances', inr(p.other))}
        {row('Gross', inr(p.gross))}{row('Provident fund (12% of basic)', '-' + inr(p.pf))}{row('Income tax (flat 8%, demo)', '-' + inr(p.tax))}
        {row('Net pay', inr(p.net))}
      </tbody></table>
      <small>Demo figures only. No real payment is made.</small>
      <div className="row">
        <button className="btn g" onClick={() => window.print()}>Print or save as PDF</button>
        <button className="btn" onClick={close}>Close</button>
      </div>
    </>
  );
}

export default function Payroll() {
  const { user } = useAuth();
  const { open, say } = useUI();
  const [rows, setRows] = useState([]);
  useEffect(() => { api('/payroll').then(setRows).catch((e) => say(e.message)); }, []);
  return (
    <>
      <h2>{user.role === 'admin' ? 'Payroll' : 'My payslips'}</h2>
      <div className="cd"><small>Demo figures only. No real payments are made.</small><div className="tw"><table>
        <thead><tr><th>Employee</th><th>Gross</th><th>Deductions</th><th>Net pay</th><th></th></tr></thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.employeeId}><td>{p.name}</td><td>{inr(p.gross)}</td><td>{inr(p.pf + p.tax)}</td><td><b>{inr(p.net)}</b></td>
              <td><button className="btn g s" onClick={() => open(<Payslip p={p} />)}>View payslip</button></td></tr>
          ))}
        </tbody>
      </table></div></div>
    </>
  );
}
