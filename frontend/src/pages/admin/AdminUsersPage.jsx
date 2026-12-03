import { useEffect, useState } from 'react';
import AdminShell from '../../components/admin/AdminShell';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import useDebounce from '../../hooks/useDebounce';
import { adminAPI } from '../../services/api';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const debouncedSearch = useDebounce(search, 300);

  const loadUsers = () => {
    setLoading(true);
    adminAPI
      .getUsers({ search: debouncedSearch || undefined, role: role || undefined, page, limit: 15 })
      .then((res) => {
        setUsers(res.data.data || []);
        if (res.data.pagination) setPagination(res.data.pagination);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadUsers();
  }, [debouncedSearch, role, page]);

  const handleToggle = async (u) => {
    await adminAPI.toggleUserStatus(u._id, { isActive: !u.isActive });
    loadUsers();
  };

  return (
    <AdminShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-on-surface">User Management</h1>
          <p className="text-sm text-on-surface-variant">Search accounts and activate or suspend access.</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name or email..."
            className="h-9 px-3 rounded-lg border border-control-border bg-white text-sm w-64"
          />
          <select
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setPage(1);
            }}
            className="h-9 px-3 rounded-lg border border-control-border bg-white text-sm"
          >
            <option value="">All Roles</option>
            <option value="candidate">Candidate</option>
            <option value="recruiter">Recruiter</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        {loading ? (
          <div className="bg-white border border-outline-variant rounded-2xl p-12 flex justify-center">
            <LoadingSpinner label="Loading users..." />
          </div>
        ) : (
          <div className="bg-white border border-outline-variant rounded-2xl shadow-level1 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface text-[11px] font-semibold text-on-surface-variant uppercase border-b border-outline-variant">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Account Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-surface">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-on-surface">{u.name}</p>
                      <p className="text-xs text-on-surface-variant">{u.email}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold capitalize text-primary">
                      {u.role}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[11px] font-semibold border ${
                          u.isActive
                            ? 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]'
                            : 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]'
                        }`}
                      >
                        {u.isActive ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {u.role !== 'admin' && (
                        <button
                          type="button"
                          onClick={() => handleToggle(u)}
                          className={`h-7 px-3 rounded-lg text-xs font-semibold border ${
                            u.isActive
                              ? 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
                              : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                          }`}
                        >
                          {u.isActive ? 'Suspend' : 'Activate'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          onPageChange={setPage}
        />
      </div>
    </AdminShell>
  );
}
