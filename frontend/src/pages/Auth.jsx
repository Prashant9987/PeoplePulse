import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { useUI } from '../ui.jsx';
import { roleHome } from '../roleHome.js';

const ROLES = [
  { value: 'employee', label: 'Employee', icon: '◷', loginHint: 'Attendance, leave and payslips.', signupHint: 'Use an Employee ID already added by HR. HR Admins or Recruiters review employee requests.' },
  { value: 'recruiter', label: 'Recruiter', icon: '⚑', loginHint: 'Hiring pipeline and employee signup reviews.', signupHint: 'An existing HR Admin reviews recruiter requests.' },
  { value: 'admin', label: 'HR Admin', icon: '▦', loginHint: 'HR dashboard and team management.', signupHint: 'An existing HR Admin reviews HR Admin requests.' },
];

function Shell({ title, hero, children }) {
  return (
    <div className="auth">
      <div className="hero">
        <h1>{hero}</h1>
        <p>Smarter HR. Happier People. Better Workplaces.</p>
        <div className="auth-hero-art"><img src="/team-illustration.svg" alt="" /></div>
      </div>
      <div className="box"><Link className="auth-back" to="/"><span aria-hidden="true">←</span> Back to home</Link><h2>{title}</h2>{children}</div>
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
  const [submitting, setSubmitting] = useState(false);
  if (user) return <Navigate to={roleHome[user.role]} replace />;

  const submit = async (e) => {
    e.preventDefault(); setErr('');
    setSubmitting(true);
    try { const u = await login(f.email, f.password, role); say('Welcome back, ' + u.name.split(' ')[0]); nav(roleHome[u.role]); }
    catch (x) { setErr(x.message); }
    finally { setSubmitting(false); }
  };
  const demo = (accountRole, email, password) => {
    setRole(accountRole);
    setF({ email, password });
  };

  return (
    <Shell title="Log in" hero="PeoplePulse">
      <form onSubmit={submit}>
        <span className="field-label">Log in as</span>
        <div className="auth-role-picker" role="group" aria-label="Log in as">
          {ROLES.map((item) => (
            <button key={item.value} type="button" aria-pressed={role === item.value} className={'auth-role-option' + (role === item.value ? ' selected' : '')} onClick={() => setRole(item.value)}>
              <span aria-hidden="true">{item.icon}</span>{item.label}
            </button>
          ))}
        </div>
        <p className="auth-role-hint" aria-live="polite">{ROLES.find((item) => item.value === role).loginHint}</p>
        <label htmlFor="e">Work email</label>
        <input id="e" type="email" autoComplete="email" placeholder="name@company.com" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <label htmlFor="p">Password</label>
        <input id="p" type={show ? 'text' : 'password'} autoComplete="current-password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        <label className="show-password"><input type="checkbox" checked={show} onChange={() => setShow(!show)} /> Show password</label>
        <div className="err" role="alert">{err}</div>
        <button className="btn" disabled={submitting}>{submitting ? 'Signing in…' : 'Log in'}</button>
      </form>
      <p className="auth-switch">No account? <Link className="auth-action" to="/signup">Create one <span aria-hidden="true">→</span></Link></p>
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
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const passwordLongEnough = f.password.length >= 8;
  const passwordHasNumber = /\d/.test(f.password);
  const passwordsMatch = f.confirm.length > 0 && f.password === f.confirm;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setErr('');
    if (f.password !== f.confirm) return setErr('Passwords do not match.');
    setSubmitting(true);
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
    finally { setSubmitting(false); }
  };

  return (
    <Shell title="Create account" hero="Join your team on PeoplePulse">
      {submitted ? (
        <div className="request-state" role="status">
          <span className="request-check" aria-hidden="true">✓</span>
          <h3>Request submitted</h3>
          <p>Your {ROLES.find((item) => item.value === role).label} signup request is pending approval. You can log in once it has been approved.</p>
          <Link className="auth-action" to="/login">Go to log in <span aria-hidden="true">→</span></Link>
        </div>
      ) : (
        <form onSubmit={submit}>
          <span className="field-label">Sign up as</span>
          <div className="auth-role-picker" role="group" aria-label="Sign up as">
            {ROLES.map((item) => (
              <button key={item.value} type="button" aria-pressed={role === item.value} className={'auth-role-option' + (role === item.value ? ' selected' : '')} onClick={() => { setRole(item.value); setErr(''); }}>
                <span aria-hidden="true">{item.icon}</span>{item.label}
              </button>
            ))}
          </div>
          <p className="auth-role-hint" aria-live="polite">{ROLES.find((item) => item.value === role).signupHint}</p>
          <label htmlFor="n">Full name</label><input id="n" autoComplete="name" required value={f.name} onChange={set('name')} />
          <label htmlFor="e">Work email</label><input id="e" type="email" autoComplete="email" placeholder="name@company.com" required value={f.email} onChange={set('email')} />
          {role === 'employee' && <>
            <label htmlFor="i">Employee ID</label><input id="i" required placeholder="e.g. E003" value={f.employeeId} onChange={set('employeeId')} />
          </>}
          <label htmlFor="p">Password</label><input id="p" type={showPassword ? 'text' : 'password'} autoComplete="new-password" required value={f.password} onChange={set('password')} />
          <div className="password-feedback" aria-live="polite">
            <span className={passwordLongEnough ? 'met' : ''}>✓ At least 8 characters</span>
            <span className={passwordHasNumber ? 'met' : ''}>✓ Includes a number</span>
          </div>
          <label htmlFor="c">Confirm password</label><input id="c" type={showPassword ? 'text' : 'password'} autoComplete="new-password" required aria-invalid={f.confirm.length > 0 && !passwordsMatch} value={f.confirm} onChange={set('confirm')} />
          {f.confirm && <p className={'password-match' + (passwordsMatch ? ' met' : '')} aria-live="polite">{passwordsMatch ? 'Passwords match.' : 'Passwords do not match yet.'}</p>}
          <label className="show-password"><input type="checkbox" checked={showPassword} onChange={() => setShowPassword(!showPassword)} /> Show passwords</label>
          <div className="err" role="alert">{err}</div>
          <button className="btn" disabled={submitting}>{submitting ? 'Sending request…' : 'Submit signup request'}</button>
        </form>
      )}
      <p className="auth-switch">Already registered? <Link className="auth-action" to="/login">Log in <span aria-hidden="true">→</span></Link></p>
    </Shell>
  );
}
