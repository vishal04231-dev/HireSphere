import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Download, Clock, CheckCircle2, XCircle } from 'lucide-react';
import CandidateShell from '../../components/candidate/CandidateShell';
import StatusBadge from '../../components/common/StatusBadge';
import SkillMatchBadge from '../../components/common/SkillMatchBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { fetchMyApplications } from '../../features/applications/applicationSlice';
import { applicationAPI } from '../../services/api';

const TABS = ['All', 'Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'];

export default function CandidateApplicationsPage() {
  const dispatch = useDispatch();
  const { myApplications, loading } = useSelector((state) => state.applications);
  const [activeTab, setActiveTab] = useState('All');
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    dispatch(fetchMyApplications());
  }, [dispatch]);

  const filtered =
    activeTab === 'All'
      ? myApplications
      : myApplications.filter((app) => app.status === activeTab);

  const handleDownloadOffer = async (appId) => {
    setDownloadingId(appId);
    try {
      const { data } = await applicationAPI.downloadOfferLetter(appId);
      const blob = new Blob([data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `HireSphere_Offer_${appId.slice(-6)}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <CandidateShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-on-surface">My Applications</h1>
          <p className="text-sm text-on-surface-variant mt-0.5">
            Track ATS pipeline milestones, transparent skill matching, and offer letters.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`h-8 px-3 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === tab
                  ? 'bg-primary text-white'
                  : 'bg-white border border-outline-variant text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="bg-white border border-outline-variant rounded-2xl p-12 flex justify-center">
            <LoadingSpinner label="Loading applications..." />
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-outline-variant rounded-2xl p-10 text-center text-sm text-on-surface-variant">
            No applications in &ldquo;{activeTab}&rdquo; stage.
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((app) => (
              <div
                key={app._id}
                className="bg-white border border-outline-variant rounded-2xl p-5 shadow-level1 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/jobs/${app.job?._id}`}
                        className="font-display text-base font-semibold text-on-surface hover:text-primary"
                      >
                        {app.job?.title}
                      </Link>
                      <StatusBadge status={app.status} />
                      <SkillMatchBadge percentage={app.skillMatch?.percentage || 0} />
                    </div>
                    <p className="text-xs text-on-surface-variant mt-1">
                      {app.company?.name} • {app.job?.location} • Applied{' '}
                      {new Date(app.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  {app.status === 'Selected' && (
                    <button
                      type="button"
                      disabled={downloadingId === app._id}
                      onClick={() => handleDownloadOffer(app._id)}
                      className="h-9 px-4 rounded-lg bg-[#006C49] hover:bg-[#005236] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {downloadingId === app._id ? 'Generating PDF...' : 'Download Offer Letter'}
                    </button>
                  )}
                </div>

                {/* Transparent Skill Match Breakdown */}
                <div className="flex flex-wrap gap-4 text-xs pt-2 border-t border-outline-variant">
                  <div className="flex items-center flex-wrap gap-1.5">
                    <span className="font-semibold text-[#047857]">Matched:</span>
                    {app.skillMatch?.matchedSkills?.length ? (
                      app.skillMatch.matchedSkills.map((s) => (
                        <span
                          key={s}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#ECFDF5] text-[#047857]"
                        >
                          <CheckCircle2 className="w-3 h-3" /> {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-muted">None</span>
                    )}
                  </div>
                  {app.skillMatch?.missingSkills?.length > 0 && (
                    <div className="flex items-center flex-wrap gap-1.5">
                      <span className="font-semibold text-[#B45309]">Missing:</span>
                      {app.skillMatch.missingSkills.map((s) => (
                        <span
                          key={s}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FFFBEB] text-[#B45309]"
                        >
                          <XCircle className="w-3 h-3" /> {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Status History Timeline */}
                {app.statusHistory?.length > 0 && (
                  <div className="bg-surface rounded-lg p-3 border border-outline-variant">
                    <p className="text-[11px] font-semibold text-on-surface-variant uppercase mb-2">
                      Status Timeline
                    </p>
                    <div className="space-y-1.5">
                      {app.statusHistory.map((h, i) => (
                        <div key={h._id || i} className="flex items-center gap-2 text-xs">
                          <Clock className="w-3.5 h-3.5 text-muted shrink-0" />
                          <span className="font-semibold text-on-surface">{h.status}</span>
                          <span className="text-muted tabular-nums">
                            {new Date(h.changedAt).toLocaleString()}
                          </span>
                          {h.note && <span className="text-on-surface-variant">— {h.note}</span>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </CandidateShell>
  );
}
