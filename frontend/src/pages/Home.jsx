import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useUI } from '../ui.jsx';

const FEATURES = [
  ['🧑‍💼', 'Employee management', 'Add, edit and search every employee record, with department filters and safe deletes.'],
  ['🎯', 'Recruitment pipeline', 'Move candidates from Applied to Selected on a visual board.'],
  ['🕒', 'Attendance', 'One-tap check in and out, with late arrivals marked for you.'],
  ['✈️', 'Leave management', 'Apply, track balances, and approve or reject in a click.'],
  ['💰', 'Payroll', 'Salary breakdowns and a payslip for every employee.'],
  ['🔐', 'Role-based access', 'Admins, recruiters and employees each see only their own tools.'],
];
const TOUR = [
  ['Pick your role', 'Log in as an HR admin, a recruiter or an employee. Each one gets its own sidebar and dashboard.'],
  ['Run the daily work', 'Check in, apply for leave, approve requests and move candidates through hiring.'],
  ['See it all at a glance', 'Dashboards show headcount, pending leave and the hiring pipeline as they change.'],
];

// Fades and un-blurs its children when they scroll into view.
function Reveal({ children, className = '' }) {
  const ref = useRef();
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { e.target.classList.add('in'); io.disconnect(); } }, { threshold: 0.15 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={'rv ' + className}>{children}</div>;
}

function Tour({ i = 0 }) {
  const { open, close } = useUI();
  const nav = useNavigate();
  return (
    <>
      <h3>{TOUR[i][0]}</h3><p>{TOUR[i][1]}</p><small>Step {i + 1} of {TOUR.length}</small>
      <div className="row">
        <button className="btn g" onClick={close}>Close</button>
        {i < TOUR.length - 1
          ? <button className="btn" onClick={() => open(<Tour i={i + 1} />)}>Next</button>
          : <button className="btn" onClick={() => { close(); nav('/signup'); }}>Get started</button>}
      </div>
    </>
  );
}

export default function Home() {
  const { open, close, say } = useUI();
  const nav = useNavigate();
  const [menu, setMenu] = useState(false);
  const [c, setC] = useState({ name: '', email: '', message: '' });
  const root = useRef();

  const go = (id) => { setMenu(false); document.getElementById(id).scrollIntoView({ behavior: 'smooth' }); };
  const glow = (e) => { root.current.style.setProperty('--mx', e.clientX + 'px'); root.current.style.setProperty('--my', e.clientY + 'px'); };
  const tilt = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    e.currentTarget.querySelector('.mock').style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
  };

  const feature = ([icon, title, text]) => open(
    <>
      <h3>{icon} {title}</h3><p>{text}</p>
      <div className="row"><button className="btn g" onClick={close}>Close</button><button className="btn" onClick={() => { close(); nav('/login'); }}>Try the demo</button></div>
    </>
  );

  // The contact form is a demo: it validates, but nothing is sent anywhere.
  const send = () => {
    if (!c.name.trim() || !/^\S+@\S+\.\S+$/.test(c.email) || !c.message.trim()) return say('Fill in your name, a valid email and a message.');
    open(<><h3>Thanks, {c.name.split(' ')[0]}</h3><p>This is a demo, so nothing was sent.</p><div className="row"><button className="btn" onClick={close}>Done</button></div></>);
    setC({ name: '', email: '', message: '' });
  };

  return (
    <div className="hm" ref={root} onPointerMove={glow}>
      <div className="glow" />
      <header className={'hn' + (menu ? ' open' : '')}>
        <div className="lg">People<span className="gt">Pulse</span></div>
        <nav className="lk">
          {[['top', 'Home'], ['about', 'About'], ['features', 'Features'], ['contact', 'Contact']].map(([id, t]) => <button key={id} type="button" className="nav-tab" onClick={() => go(id)}>{t}</button>)}
        </nav>
        <div className="hr">
          <Link className="btn hb" to="/login">Login</Link>
          <Link className="btn hb f" to="/signup">Sign Up</Link>
          <button className="hbg" aria-label="Menu" onClick={() => setMenu(!menu)}>☰</button>
        </div>
      </header>

      <section className="hero2" id="top">
        <Reveal>
          <h1>The Future of <span className="gt">Smarter HR</span></h1>
          <p className="sub">Smarter HR. Happier People. Better Workplaces. Hiring, attendance, leave and payroll in one calm dashboard.</p>
          <div className="cta">
            <Link className="btn hb f big" to="/signup">Get Started</Link>
            <button className="btn hb big" onClick={() => open(<Tour />)}>Learn More</button>
          </div>
        </Reveal>
        <Reveal className="mw">
          <div onPointerMove={tilt} onPointerLeave={(e) => (e.currentTarget.querySelector('.mock').style.transform = '')}>
            <div className="fl"><div className="mock">
              <div className="mock-top">
                <div className="mk"><i /><i /><i /></div>
                <img className="team-art" src="/team-illustration.svg" alt="Illustration of coworkers planning together" />
              </div>
              <div className="mb">{[40, 70, 55, 90, 65].map((h, i) => <span key={i} style={{ height: h + '%' }} />)}</div>
              <div className="mr"><b>128</b> <small>employees</small></div>
            </div></div>
            <div className="chip c1">Leave approved ✓</div><div className="chip c2">12 new candidates</div>
          </div>
        </Reveal>
      </section>

      <section className="sec" id="about">
        <Reveal>
          <h2>Built for <span className="gt">people teams</span></h2>
          <p className="sub">PeoplePulse shows how an admin, a recruiter and an employee can each get a focused workspace on one shared system.</p>
        </Reveal>
      </section>

      <section className="sec" id="features">
        <Reveal><h2>Everything HR needs</h2></Reveal>
        <Reveal className="fg">
          {FEATURES.map((f) => (
            <div className="fc" key={f[1]} role="button" tabIndex={0} onClick={() => feature(f)} onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                feature(f);
              }
            }}>
              <span>{f[0]}</span><h3>{f[1]}</h3><p>{f[2]}</p>
            </div>
          ))}
        </Reveal>
      </section>

      <section className="sec" id="contact">
        <Reveal>
          <h2>Get in touch</h2>
          <div className="cf">
            <input placeholder="Your name" aria-label="Your name" value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} />
            <input type="email" placeholder="Email" aria-label="Email" value={c.email} onChange={(e) => setC({ ...c, email: e.target.value })} />
            <textarea rows="4" placeholder="How can we help?" aria-label="Message" value={c.message} onChange={(e) => setC({ ...c, message: e.target.value })} />
            <button className="btn hb f big" onClick={send}>Send message</button>
          </div>
        </Reveal>
      </section>
      <footer className="ft">PeoplePulse. Smarter HR. Happier People. Better Workplaces.</footer>
    </div>
  );
}
