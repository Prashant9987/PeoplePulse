import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import { useUI } from '../ui.jsx';

const ROLE_NAMES = { admin: 'HR Admin', recruiter: 'Recruiter', employee: 'Employee' };

export default function SignupRequests() {
  const { user } = useAuth();
  const { say } = useUI();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => api('/auth/signup-requests')
    .then(setRows)
    .catch((e) => say(e.message))
    .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const decide = async (id, decision) => {
    try {
      const result = await api(`/auth/signup-requests/${id}`, { method: 'PATCH', body: { decision } });
      say(result.message);
      load();
    } catch (e) { say(e.message); }
  };

  return (
    <>
      <h2>Signup approvals</h2>
      <p>{user.role === 'admin'
        ? 'HR Admins can review all signup requests, including requests for new HR Admin accounts.'
        : 'Recruiters can review Employee signup requests. HR Admins review Recruiter and HR Admin requests.'}</p>
      <div className="cd"><div className="tw"><table>
        <thead><tr><th>Name</th><th>Email</th><th>Requested role</th><th>Employee ID</th><th>Requested</th><th></th></tr></thead>
        <tbody>
          {rows.map((request) => (
            <tr key={request.id}>
              <td>{request.name}</td>
              <td>{request.email}</td>
              <td>{ROLE_NAMES[request.role]}</td>
              <td>{request.employeeId || '—'}</td>
              <td>{new Date(request.createdAt).toLocaleDateString()}</td>
              <td>
                <button className="btn s" onClick={() => decide(request.id, 'approve')}>Approve</button>{' '}
                <button className="btn s r" onClick={() => decide(request.id, 'reject')}>Reject</button>
              </td>
            </tr>
          ))}
          {!loading && !rows.length && <tr><td colSpan="6">No signup requests are waiting for approval.</td></tr>}
          {loading && <tr><td colSpan="6">Loading signup requests...</td></tr>}
        </tbody>
      </table></div></div>
    </>
  );
}
