import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import { roleHome } from './roleHome.js';
import Layout from './Layout.jsx';
import Home from './pages/Home.jsx';
import { Login, Signup } from './pages/Auth.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Employees from './pages/Employees.jsx';
import Recruitment from './pages/Recruitment.jsx';
import Attendance from './pages/Attendance.jsx';
import Leave from './pages/Leave.jsx';
import Payroll from './pages/Payroll.jsx';
import SignupRequests from './pages/SignupRequests.jsx';
import Resources from './pages/Resources.jsx';
import Progress from './pages/Progress.jsx';

// Redirects to /login when signed out, and to the dashboard when the role is not allowed.
function Guard({ roles, children }) {
  const { user, ready } = useAuth();
  if (!ready) return <p style={{ padding: 24 }}>Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={roleHome[user.role]} replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/app" element={<Guard><Layout /></Guard>}>
        <Route index element={<Dashboard />} />
        <Route path="resources" element={<Resources />} />
        <Route path="progress" element={<Progress />} />
        <Route path="employees" element={<Guard roles={['admin']}><Employees /></Guard>} />
        <Route path="signup-requests" element={<Guard roles={['admin', 'recruiter']}><SignupRequests /></Guard>} />
        <Route path="recruitment" element={<Guard roles={['admin', 'recruiter']}><Recruitment /></Guard>} />
        <Route path="attendance" element={<Guard roles={['admin', 'employee']}><Attendance /></Guard>} />
        <Route path="leave" element={<Guard roles={['admin', 'employee']}><Leave /></Guard>} />
        <Route path="payroll" element={<Guard roles={['admin', 'employee']}><Payroll /></Guard>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
