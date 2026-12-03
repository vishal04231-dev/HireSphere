import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ClipboardCheck, XCircle } from 'lucide-react';
import RecruiterShell from '../../components/recruiter/RecruiterShell';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { interviewAPI } from '../../services/api';

export default function RecruiterInterviewsPage() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadInterviews = () => {
    interviewAPI
      .getMy()
      .then((res) => setInterviews(res.data.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadInterviews();
  }, []);

  const handleCancel = async (id) => {
    await interviewAPI.update(id, { status: 'Cancelled' });
    loadInterviews();
  };

  return (
    <RecruiterShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-on-surface">
            Interviews &amp; Scorecards
          </h1>
          <p className="text-sm text-on-surface-variant">
            Launch the live split-screen scorecard workspace or manage interview rounds.
          </p>
        </div>

        {loading ? (
          <div className="bg-white border border-outline-variant rounded-2xl p-12 flex justify-center">
            <LoadingSpinner label="Loading interviews..." />
          </div>
        ) : interviews.length === 0 ? (
          <div className="bg-white border border-outline-variant rounded-2xl p-12 text-center text-sm text-on-surface-variant">
            No interviews scheduled yet. Schedule interviews from the Recruitment Overview page.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {interviews.map((iv) => (
              <div
                key={iv._id}
                className="bg-white border border-outline-variant rounded-2xl p-5 shadow-level1 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold text-primary uppercase">
                      Round {iv.roundNumber}
                    </span>
                    <h3 className="font-display text-base font-semibold text-on-surface">
                      {iv.candidate?.name} — {iv.roundTitle}
                    </h3>
                    <p className="text-xs text-on-surface-variant">{iv.job?.title}</p>
                  </div>
                  <StatusBadge status={iv.status} />
                </div>

                <div className="text-xs text-on-surface-variant space-y-1">
                  <p className="flex items-center gap-1.5 tabular-nums">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(iv.scheduledAt).toLocaleString()} ({iv.durationMinutes}m •{' '}
                    {iv.interviewType})
                  </p>
                  <p className="truncate text-primary">{iv.meetingLinkOrLocation}</p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-outline-variant">
                  <Link
                    to={`/recruiter/scorecard/${iv._id}`}
                    state={{ interview: iv }}
                    className="h-8 px-3 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <ClipboardCheck className="w-3.5 h-3.5" /> Open Live Scorecard
                  </Link>
                  {iv.status !== 'Cancelled' && iv.status !== 'Completed' && (
                    <button
                      type="button"
                      onClick={() => handleCancel(iv._id)}
                      className="h-8 px-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </RecruiterShell>
  );
}
