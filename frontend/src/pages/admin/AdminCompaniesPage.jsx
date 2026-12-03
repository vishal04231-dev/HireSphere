import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import AdminShell from '../../components/admin/AdminShell';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { adminAPI } from '../../services/api';

export default function AdminCompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [rejectModal, setRejectModal] = useState({ open: false, id: '', name: '', reason: '' });

  const loadCompanies = () => {
    setLoading(true);
    adminAPI
      .getCompanies({ status: statusFilter === 'all' ? undefined : statusFilter })
      .then((res) => setCompanies(res.data.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCompanies();
  }, [statusFilter]);

  const handleApprove = async (id) => {
    await adminAPI.verifyCompany(id, { verificationStatus: 'approved' });
    loadCompanies();
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    await adminAPI.verifyCompany(rejectModal.id, {
      verificationStatus: 'rejected',
      rejectionReason: rejectModal.reason,
    });
    setRejectModal({ open: false, id: '', name: '', reason: '' });
    loadCompanies();
  };

  return (
    <AdminShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-on-surface">Company Approvals</h1>
          <p className="text-sm text-on-surface-variant">
            Approve or reject employer registrations before allowing job postings.
          </p>
        </div>

        <div className="flex gap-2">
          {['pending', 'approved', 'rejected', 'all'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`h-8 px-3 rounded-lg text-xs font-semibold capitalize ${
                statusFilter === st
                  ? 'bg-primary text-white'
                  : 'bg-white border border-outline-variant text-on-surface-variant'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="bg-white border border-outline-variant rounded-2xl p-12 flex justify-center">
            <LoadingSpinner label="Loading companies..." />
          </div>
        ) : companies.length === 0 ? (
          <div className="bg-white border border-outline-variant rounded-2xl p-12 text-center text-sm text-on-surface-variant">
            No companies in &ldquo;{statusFilter}&rdquo; state.
          </div>
        ) : (
          <div className="bg-white border border-outline-variant rounded-2xl shadow-level1 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface text-[11px] font-semibold text-on-surface-variant uppercase border-b border-outline-variant">
                <tr>
                  <th className="px-5 py-3">Company</th>
                  <th className="px-4 py-3">Industry &amp; Location</th>
                  <th className="px-4 py-3">Recruiter Owner</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {companies.map((c) => (
                  <tr key={c._id} className="hover:bg-surface">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-on-surface">{c.name}</p>
                      {c.website && (
                        <a
                          href={c.website}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-primary hover:underline"
                        >
                          {c.website}
                        </a>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-on-surface-variant">
                      {c.industry} • {c.location}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-on-surface-variant">
                      {c.owner?.name} ({c.owner?.email})
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={c.verificationStatus} />
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      {c.verificationStatus !== 'approved' && (
                        <button
                          type="button"
                          onClick={() => handleApprove(c._id)}
                          className="h-7 px-2.5 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" /> Approve
                        </button>
                      )}
                      {c.verificationStatus !== 'rejected' && (
                        <button
                          type="button"
                          onClick={() =>
                            setRejectModal({ open: true, id: c._id, name: c.name, reason: '' })
                          }
                          className="h-7 px-2.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-xs font-semibold inline-flex items-center gap-1"
                        >
                          <X className="w-3.5 h-3.5" /> Reject
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={rejectModal.open}
        onClose={() => setRejectModal({ open: false, id: '', name: '', reason: '' })}
        title={`Reject ${rejectModal.name}`}
      >
        <form onSubmit={handleRejectSubmit} className="space-y-4">
          <textarea
            required
            rows={3}
            value={rejectModal.reason}
            onChange={(e) => setRejectModal((p) => ({ ...p, reason: e.target.value }))}
            placeholder="Provide reason for rejection..."
            className="w-full p-2.5 rounded-lg border border-control-border text-sm"
          />
          <div className="flex justify-end gap-2">
            <button
              type="submit"
              className="h-9 px-4 rounded-lg bg-[#EF4444] text-white text-xs font-semibold"
            >
              Confirm Rejection
            </button>
          </div>
        </form>
      </Modal>
    </AdminShell>
  );
}
