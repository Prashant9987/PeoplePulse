import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

const RESOURCES = [
  { icon: '◷', category: 'Attendance', title: 'Attendance guide', description: 'Check in and out, and review your attendance history.', path: '/app/attendance', roles: ['admin', 'employee'] },
  { icon: '✈', category: 'Leave', title: 'Leave requests', description: 'Review leave balances, submit requests, or manage approvals.', path: '/app/leave', roles: ['admin', 'employee'] },
  { icon: '₹', category: 'Payroll', title: 'Payroll and payslips', description: 'Review salary breakdowns and available payslips.', path: '/app/payroll', roles: ['admin', 'employee'] },
  { icon: '⚑', category: 'Hiring', title: 'Recruitment pipeline', description: 'Track applicants through each hiring stage.', path: '/app/recruitment', roles: ['admin', 'recruiter'] },
  { icon: '✓', category: 'Hiring', title: 'Signup approvals', description: 'Review pending account requests for your team.', path: '/app/signup-requests', roles: ['admin', 'recruiter'] },
  { icon: '☺', category: 'People', title: 'Employee directory', description: 'Search employee records and manage team details.', path: '/app/employees', roles: ['admin'] },
];

export default function Resources() {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All categories');
  const resources = useMemo(() => RESOURCES.filter((item) => item.roles.includes(user.role)), [user.role]);
  const categories = ['All categories', ...new Set(resources.map((item) => item.category))];
  const visible = resources.filter((item) => {
    const matchesCategory = category === 'All categories' || item.category === category;
    const text = `${item.title} ${item.description} ${item.category}`.toLowerCase();
    return matchesCategory && text.includes(query.trim().toLowerCase());
  });

  return (
    <div className="resource-page">
      <header className="resource-heading">
        <div><p className="eyebrow">PEOPLEPULSE LIBRARY</p><h2>Resources</h2><p>Guides and shortcuts for your day-to-day work.</p></div>
        <Link className="btn" to="/app/progress">View progress <span aria-hidden="true">→</span></Link>
      </header>

      <section className="cd resource-search" aria-label="Find resources">
        <label className="resource-query">
          <span aria-hidden="true">⌕</span>
          <input type="search" placeholder="Search resources..." value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <select aria-label="Filter by category" value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((item) => <option key={item}>{item}</option>)}
        </select>
      </section>

      <section className="cd resource-quick">
        <div className="section-heading"><div><p className="eyebrow">QUICK ACCESS</p><h3>Browse by category</h3></div><span className="tag">{resources.length} resources</span></div>
        <div className="resource-categories">
          {categories.slice(1).map((item) => {
            const count = resources.filter((resource) => resource.category === item).length;
            return (
              <button key={item} type="button" className={'resource-category' + (category === item ? ' selected' : '')} onClick={() => setCategory(category === item ? 'All categories' : item)}>
                <span aria-hidden="true">{resources.find((resource) => resource.category === item)?.icon}</span>
                <b>{item}</b><small>{count} {count === 1 ? 'guide' : 'guides'}</small>
              </button>
            );
          })}
        </div>
      </section>

      <section className="resource-list-section">
        <div className="section-heading"><div><p className="eyebrow">YOUR WORKSPACE</p><h3>All resources</h3></div></div>
        {visible.length ? (
          <div className="resource-grid">
            {visible.map((item) => (
              <article className="cd resource-card" key={item.title}>
                <div className="resource-card-top"><span className="resource-icon" aria-hidden="true">{item.icon}</span><span className="tag">{item.category}</span></div>
                <h3>{item.title}</h3><p>{item.description}</p>
                <Link to={item.path} className="resource-link">Open section <span aria-hidden="true">→</span></Link>
              </article>
            ))}
          </div>
        ) : <div className="cd resource-empty"><b>No matching resources</b><p>Try a different search or category.</p></div>}
      </section>
    </div>
  );
}
