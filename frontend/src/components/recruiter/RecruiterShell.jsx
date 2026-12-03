import { LayoutDashboard, Building2, Briefcase, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../common/DashboardLayout';

const recruiterNav = [
  { to: '/recruiter/overview', label: 'Recruitment & ATS', icon: LayoutDashboard },
  { to: '/recruiter/company', label: 'Company Profile', icon: Building2 },
  { to: '/recruiter/jobs', label: 'Manage Jobs', icon: Briefcase },
  { to: '/recruiter/interviews', label: 'Interviews & Scorecards', icon: Calendar },
];

export default function RecruiterShell({ children }) {
  return (
    <DashboardLayout
      navItems={recruiterNav}
      roleBadge="ATS RECRUITER"
      headerActions={
        <Link
          to="/recruiter/jobs"
          className="h-8 px-3 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold inline-flex items-center"
        >
          + Post New Job
        </Link>
      }
    >
      {children}
    </DashboardLayout>
  );
}
