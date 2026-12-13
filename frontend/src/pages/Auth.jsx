import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { useUI } from '../ui.jsx';
import { roleHome } from '../roleHome.js';

function Shell({ title, hero, children }) {
  return (
    <div className="auth">
      <div className="hero"><h1>{hero}</h1><p>Smarter HR. Happier People. Better Workplaces.</p></div>
      <div className="box"><Link to="/">← Back to home</Link><h2>{title}</h2>{children}</div>
    </div>
  );
}

export function Login() {
  const { user, login } = useAuth();
  const { say } = useUI();
  const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' });
  const [role, setRole] = useState('employee');
  const [err, setErr] = useState('');
  const [show, setShow] = useState(false);
  if (user) return <Navigate to={roleHome[user.role]} replace />;

  const submit = async (e) => {
    e.preventDefault(); setErr('');
    try { const u = await login(f.email, f.password, role); say('Welcome back, ' + u.name.split(' ')[0]); nav(roleHome[u.role]); }
    catch (x) { setErr(x.message); }
  };
  const demo = (accountRole, email, password) => {
    setRole(accountRole);
    setF({ email, password });
  };

  return (
    <Shell title="Log in" hero="PeoplePulse">
      <form onSubmit={submit}>
        <label htmlFor="role">Log in as</label>
        <select id="role" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="employee">Employee</option>
          <option value="recruiter">Recruiter</option>
          <option value="admin">HR Admin</option>
        </select>
        <label htmlFor="e">Work email</label>
        <input id="e" type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <label htmlFor="p">Password</label>
        <input id="p" type={show ? 'text' : 'password'} required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        <label style={{ fontWeight: 400 }}><input type="checkbox" style={{ width: 'auto' }} checked={show} onChange={() => setShow(!show)} /> Show password</label>
        <div className="err">{err}</div>
        <button className="btn">Log in</button>
      </form>
      <p>No account? <Link to="/signup">Create one</Link></p>
      <small><b>Demo accounts:</b></small>
      <div className="demo">
        <button type="button" className="btn g s" onClick={() => demo('admin', 'admin@peoplepulse.demo', 'admin123')}>HR Admin</button>
        <button type="button" className="btn g s" onClick={() => demo('recruiter', 'hr@peoplepulse.demo', 'hr12345')}>Recruiter</button>
        <button type="button" className="btn g s" onClick={() => demo('employee', 'anita@peoplepulse.demo', 'emp12345')}>Employee</button>
      </div>
    </Shell>
  );
}

export function Signup() {
  const { signup } = useAuth();
  const { say } = useUI();
  const [f, setF] = useState({ name: '', email: '', employeeId: '', password: '', confirm: '' });
  const [role, setRole] = useState('employee');
  const [err, setErr] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setErr('');
    if (f.password !== f.confirm) return setErr('Passwords do not match.');
    try {
      const result = await signup({
        name: f.name,
        email: f.email,
        employeeId: role === 'employee' ? f.employeeId : undefined,
        password: f.password,
        role,
      });
      setSubmitted(true);
      say(result.message);
    }
    catch (x) { setErr(x.message); }
  };

  return (
    <Shell title="Create account" hero="Join your team on PeoplePulse">
      <small>Employee requests go to HR Admins or Recruiters. Recruiter and HR Admin requests go to an HR Admin.</small>
      {submitted ? (
        <div className="cd" role="status">
          <p>Your signup request is pending approval. You can log in after it has been approved.</p>
          <Link to="/login">Go to log in</Link>
        </div>
      ) : (
        <form onSubmit={submit}>
          <label htmlFor="signup-role">Sign up as</label>
          <select id="signup-role" value={role} onChange={(e) => { setRole(e.target.value); setErr(''); }}>
            <option value="employee">Employee</option>
            <option value="recruiter">Recruiter</option>
            <option value="admin">HR Admin</option>
          </select>
          <label htmlFor="n">Full name</label><input id="n" required value={f.name} onChange={set('name')} />
          <label htmlFor="e">Work email</label><input id="e" type="email" required value={f.email} onChange={set('email')} />
          {role === 'employee' && <>
            <label htmlFor="i">Employee ID</label><input id="i" required placeholder="e.g. E003" value={f.employeeId} onChange={set('employeeId')} />
          </>}
          <label htmlFor="p">Password (8+ characters, one number)</label><input id="p" type="password" required value={f.password} onChange={set('password')} />
          <label htmlFor="c">Confirm password</label><input id="c" type="password" required value={f.confirm} onChange={set('confirm')} />
          <div className="err">{err}</div>
          <button className="btn">Submit signup request</button>
        </form>
      )}
      <p>Already registered? <Link to="/login">Log in</Link></p>
    </Shell>
  );
}
