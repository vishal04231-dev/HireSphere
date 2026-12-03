import { BarChart3, Building2, Users, Flag } from 'lucide-react';
import DashboardLayout from '../common/DashboardLayout';

const adminNav = [
  { to: '/admin/overview', label: 'Platform Analytics', icon: BarChart3 },
  { to: '/admin/companies', label: 'Company Approvals', icon: Building2 },
  { to: '/admin/users', label: 'User Management', icon: Users },
  { to: '/admin/reports', label: 'Reports & Moderation', icon: Flag },
];

export default function AdminShell({ children }) {
  return (
    <DashboardLayout navItems={adminNav} roleBadge="SUPERADMIN" darkSidebar>
      {children}
    </DashboardLayout>
  );
}
