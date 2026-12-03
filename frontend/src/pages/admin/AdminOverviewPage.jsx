import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Building2, Briefcase, TrendingUp, Check, X } from 'lucide-react';
import AdminShell from '../../components/admin/AdminShell';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { adminAPI } from '../../services/api';

export default function AdminOverviewPage() {
  const [analytics, setAnalytics] = useState(null);
  const [pendingCompanies, setPendingCompanies] = useState([]);
  const [openReports, setOpenReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAll = () => {
    Promise.all([
      adminAPI.getAnalytics(),
      adminAPI.getCompanies({ status: 'pending' }),
      adminAPI.getReports({ status: 'open' }),
    ])
      .then(([aRes, cRes, rRes]) => {
        setAnalytics(aRes.data.data);
        setPendingCompanies(cRes.data.data || []);
        setOpenReports(rRes.data.data || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleQuickApprove = async (id) => {
    await adminAPI.verifyCompany(id, { verificationStatus: 'approved' });
    loadAll();
  };

  const handleQuickResolveReport = async (id, status) => {
    await adminAPI.resolveReport(id, { status });
    loadAll();
  };

  if (loading) {
    return (
      <AdminShell>
        <div className="p-16 flex justify-center">
          <LoadingSpinner label="Loading platform telemetry..." />
        </div>
      </AdminShell>
    );
  }

  const maxStageCount = Math.max(
    1,
    ...(analytics?.applications?.funnel?.map((f) => f.count) || [1])
  );

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="workspace-overview">
          <h1 className="font-display text-2xl font-bold text-white">
            Admin Control Center &amp; Operations Overview
          </h1>
          <p className="text-sm leading-relaxed text-emerald-50/90 mt-2">
            Platform governance, company verification queue, and hiring funnel analytics.
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="bg-white border border-outline-variant rounded-2xl p-5 shadow-level1">
            <div className="flex items-center justify-between text-xs font-semibold text-on-surface-variant">
              <span>TOTAL PLATFORM USERS</span>
              <Users className="w-4 h-4 text-primary" />
            </div>
            <p className="font-display text-3xl font-bold text-on-surface mt-2 tabular-nums">
              {analytics?.users?.total || 0}
            </p>
            <p className="text-xs text-on-surface-variant mt-1 tabular-nums">
              {analytics?.users?.candidates || 0} Candidates • {analytics?.users?.recruiters || 0}{' '}
              Recruiters
            </p>
          </div>

          <div className="bg-white border border-outline-variant rounded-2xl p-5 shadow-level1">
            <div className="flex items-center justify-between text-xs font-semibold text-on-surface-variant">
              <span>VERIFIED COMPANIES</span>
              <Building2 className="w-4 h-4 text-[#10B981]" />
            </div>
            <p className="font-display text-3xl font-bold text-on-surface mt-2 tabular-nums">
              {analytics?.companies?.approved || 0}
            </p>
            <p className="text-xs text-[#B45309] mt-1 font-medium tabular-nums">
              {analytics?.companies?.pending || 0} pending review
            </p>
          </div>

          <div className="bg-white border border-outline-variant rounded-2xl p-5 shadow-level1">
            <div className="flex items-center justify-between text-xs font-semibold text-on-surface-variant">
              <span>ACTIVE JOB POSTINGS</span>
              <Briefcase className="w-4 h-4 text-primary" />
            </div>
            <p className="font-display text-3xl font-bold text-on-surface mt-2 tabular-nums">
              {analytics?.jobs?.open || 0}
            </p>
            <p className="text-xs text-on-surface-variant mt-1 tabular-nums">
              {analytics?.jobs?.total || 0} total posted
            </p>
          </div>

          <div className="bg-white border border-outline-variant rounded-2xl p-5 shadow-level1">
            <div className="flex items-center justify-between text-xs font-semibold text-on-surface-variant">
              <span>PLACEMENT CONVERSION</span>
              <TrendingUp className="w-4 h-4 text-[#10B981]" />
            </div>
            <p className="font-display text-3xl font-bold text-on-surface mt-2 tabular-nums">
              {analytics?.applications?.conversionRate || 0}%
            </p>
            <p className="text-xs text-on-surface-variant mt-1 tabular-nums">
              Avg Skill Match: {analytics?.applications?.avgSkillMatch || 0}%
            </p>
          </div>
        </div>

        {/* Queue + Funnel + Reports */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Pending Company Verification Queue */}
          <div className="xl:col-span-2 bg-white border border-outline-variant rounded-2xl shadow-level1 overflow-hidden">
            <div className="px-5 py-4 border-b border-outline-variant flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-on-surface">
                Pending Company Verification Queue ({pendingCompanies.length})
              </h2>
              <Link to="/admin/companies" className="text-xs font-semibold text-primary">
                Review All
              </Link>
            </div>
            {pendingCompanies.length === 0 ? (
              <div className="p-10 text-center text-sm text-on-surface-variant">
                All company verification requests are up to date.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-surface text-[11px] font-semibold text-on-surface-variant uppercase border-b border-outline-variant">
                    <tr>
                      <th className="px-5 py-3">Company</th>
                      <th className="px-4 py-3">Industry &amp; Location</th>
                      <th className="px-4 py-3">Owner</th>
                      <th className="px-5 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {pendingCompanies.slice(0, 5).map((comp) => (
                      <tr key={comp._id} className="hover:bg-surface">
                        <td className="px-5 py-3.5 font-semibold text-on-surface">{comp.name}</td>
                        <td className="px-4 py-3.5 text-xs text-on-surface-variant">
                          {comp.industry} • {comp.location}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-on-surface-variant">{comp.owner?.email}</td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleQuickApprove(comp._id)}
                            className="h-7 px-2.5 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] text-xs font-semibold inline-flex items-center gap-1"
                          >
                            <Check className="w-3.5 h-3.5" /> Approve
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Right Rail: Funnel Throughput + Flagged Reports */}
          <div className="space-y-6">
            <div className="bg-white border border-outline-variant rounded-2xl p-5 shadow-level1 space-y-3">
              <h2 className="font-display text-base font-semibold text-on-surface">
                Hiring Funnel Throughput
              </h2>
              <div className="space-y-2.5">
                {(analytics?.applications?.funnel || []).map((item) => {
                  const widthPct = Math.round((item.count / maxStageCount) * 100);
                  return (
                    <div key={item.stage} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-on-surface">{item.stage}</span>
                        <span className="font-semibold text-on-surface-variant tabular-nums">
                          {item.count}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-surface-container overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full"
                          style={{ width: `${widthPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white border border-outline-variant rounded-2xl p-5 shadow-level1 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-on-surface">
                  Open Reports ({openReports.length})
                </h2>
                <Link to="/admin/reports" className="text-xs font-semibold text-primary">
                  View All
                </Link>
              </div>
              {openReports.length === 0 ? (
                <p className="text-xs text-on-surface-variant py-4 text-center">No open moderation reports.</p>
              ) : (
                <div className="space-y-2.5">
                  {openReports.slice(0, 3).map((rep) => (
                    <div
                      key={rep._id}
                      className="p-3 rounded-lg bg-[#FEF2F2]/60 border border-[#FECACA] text-xs space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#B91C1C]">
                          {rep.targetType} Flagged
                        </span>
                        <StatusBadge status={rep.status} />
                      </div>
                      <p className="text-on-surface line-clamp-2">{rep.reason}</p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleQuickResolveReport(rep._id, 'resolved')}
                          className="h-7 px-2 rounded bg-[#EF4444] text-white font-semibold"
                        >
                          Resolve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickResolveReport(rep._id, 'dismissed')}
                          className="h-7 px-2 rounded border border-outline-variant bg-white text-on-surface-variant font-semibold inline-flex items-center gap-1"
                        >
                          <X className="w-3 h-3" /> Dismiss
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
