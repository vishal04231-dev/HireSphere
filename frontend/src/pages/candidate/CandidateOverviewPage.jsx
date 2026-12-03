import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ShieldCheck, Send, Calendar, Bookmark, ArrowRight, Video, MapPin } from 'lucide-react';
import CandidateShell from '../../components/candidate/CandidateShell';
import StatusBadge from '../../components/common/StatusBadge';
import SkillMatchBadge from '../../components/common/SkillMatchBadge';
import useAuth from '../../hooks/useAuth';
import { fetchMyApplications } from '../../features/applications/applicationSlice';
import { fetchMyInterviews } from '../../features/interviews/interviewSlice';
import { fetchSavedJobs } from '../../features/jobs/jobSlice';

export default function CandidateOverviewPage() {
  const dispatch = useDispatch();
  const { user, profile } = useAuth();
  const { myApplications } = useSelector((state) => state.applications);
  const { items: interviews } = useSelector((state) => state.interviews);
  const { savedJobs } = useSelector((state) => state.jobs);

  useEffect(() => {
    dispatch(fetchMyApplications());
    dispatch(fetchMyInterviews());
    dispatch(fetchSavedJobs());
  }, [dispatch]);

  const strength = profile?.completionPercentage ?? 0;
  const upcomingInterviews = interviews.filter(
    (i) => i.status !== 'Cancelled' && i.status !== 'Completed'
  );

  return (
    <CandidateShell>
      <div className="space-y-6">
        <div className="workspace-overview flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              Welcome back, {user?.name?.split(' ')[0]}
            </h1>
            <p className="text-sm leading-relaxed text-emerald-50/90 mt-2">
              Track your applications, skill match scores, and upcoming interview rounds.
            </p>
          </div>
          <Link
            to="/candidate/profile"
            className="h-9 px-4 rounded-lg border border-outline-variant bg-white hover:bg-surface text-xs font-semibold text-on-surface inline-flex items-center self-start whitespace-nowrap shrink-0"
          >
            Update Profile &amp; Resume
          </Link>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="bg-white border border-outline-variant rounded-2xl p-5 shadow-level1">
            <div className="flex items-center justify-between text-xs font-semibold text-on-surface-variant">
              <span>PROFILE STRENGTH</span>
              <ShieldCheck className="w-4 h-4 text-primary" />
            </div>
            <p className="font-display text-3xl font-bold text-on-surface mt-2 tabular-nums">
              {strength}%
            </p>
            <div className="h-1.5 w-full rounded-full bg-outline-variant mt-3 overflow-hidden">
              <div className="h-full bg-primary rounded-full" style={{ width: `${strength}%` }} />
            </div>
          </div>

          <div className="bg-white border border-outline-variant rounded-2xl p-5 shadow-level1">
            <div className="flex items-center justify-between text-xs font-semibold text-on-surface-variant">
              <span>TOTAL APPLICATIONS</span>
              <Send className="w-4 h-4 text-primary" />
            </div>
            <p className="font-display text-3xl font-bold text-on-surface mt-2 tabular-nums">
              {myApplications.length}
            </p>
            <p className="text-xs text-on-surface-variant mt-2">
              {myApplications.filter((a) => a.status === 'Shortlisted').length} shortlisted
            </p>
          </div>

          <div className="bg-white border border-outline-variant rounded-2xl p-5 shadow-level1">
            <div className="flex items-center justify-between text-xs font-semibold text-on-surface-variant">
              <span>ACTIVE INTERVIEWS</span>
              <Calendar className="w-4 h-4 text-[#F59E0B]" />
            </div>
            <p className="font-display text-3xl font-bold text-on-surface mt-2 tabular-nums">
              {upcomingInterviews.length}
            </p>
            <p className="text-xs text-on-surface-variant mt-2">
              {upcomingInterviews[0]
                ? `Next: ${new Date(upcomingInterviews[0].scheduledAt).toLocaleDateString()}`
                : 'No upcoming rounds'}
            </p>
          </div>

          <div className="bg-white border border-outline-variant rounded-2xl p-5 shadow-level1">
            <div className="flex items-center justify-between text-xs font-semibold text-on-surface-variant">
              <span>SAVED OPPORTUNITIES</span>
              <Bookmark className="w-4 h-4 text-[#10B981]" />
            </div>
            <p className="font-display text-3xl font-bold text-on-surface mt-2 tabular-nums">
              {savedJobs.length}
            </p>
            <Link
              to="/candidate/saved-jobs"
              className="text-xs font-semibold text-primary mt-2 inline-flex items-center gap-1"
            >
              View saved <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Two-column Application Pipeline + Upcoming Interviews */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 bg-white border border-outline-variant rounded-2xl shadow-level1 overflow-hidden">
            <div className="px-5 py-4 border-b border-outline-variant flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-on-surface">
                Application Pipeline
              </h2>
              <Link
                to="/candidate/applications"
                className="text-xs font-semibold text-primary hover:underline"
              >
                View All
              </Link>
            </div>

            {myApplications.length === 0 ? (
              <div className="p-10 text-center text-sm text-on-surface-variant">
                You haven&apos;t applied to any roles yet.{' '}
                <Link to="/" className="text-primary font-semibold">
                  Browse open jobs
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-surface text-[11px] font-semibold text-on-surface-variant uppercase">
                    <tr>
                      <th className="px-5 py-3">Role &amp; Company</th>
                      <th className="px-4 py-3">Applied</th>
                      <th className="px-4 py-3">Skill Match</th>
                      <th className="px-5 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant">
                    {myApplications.slice(0, 6).map((app) => (
                      <tr key={app._id} className="hover:bg-surface">
                        <td className="px-5 py-3.5">
                          <Link
                            to={`/jobs/${app.job?._id}`}
                            className="font-semibold text-on-surface hover:text-primary"
                          >
                            {app.job?.title}
                          </Link>
                          <p className="text-xs text-on-surface-variant">{app.company?.name}</p>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-on-surface-variant tabular-nums">
                          {new Date(app.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3.5">
                          <SkillMatchBadge percentage={app.skillMatch?.percentage || 0} />
                        </td>
                        <td className="px-5 py-3.5">
                          <StatusBadge status={app.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="bg-white border border-outline-variant rounded-2xl shadow-level1 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-on-surface">
                Upcoming Interviews
              </h2>
              <Link to="/candidate/interviews" className="text-xs font-semibold text-primary">
                All
              </Link>
            </div>

            {upcomingInterviews.length === 0 ? (
              <p className="text-xs text-on-surface-variant py-6 text-center">
                No scheduled interviews at the moment.
              </p>
            ) : (
              <div className="space-y-3">
                {upcomingInterviews.slice(0, 4).map((iv) => (
                  <div
                    key={iv._id}
                    className="p-3.5 rounded-lg border border-outline-variant bg-surface space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#B45309] tabular-nums">
                        {new Date(iv.scheduledAt).toLocaleString()}
                      </span>
                      <StatusBadge status={iv.status} />
                    </div>
                    <p className="text-sm font-semibold text-on-surface">{iv.roundTitle}</p>
                    <p className="text-xs text-on-surface-variant">{iv.job?.title}</p>
                    <div className="flex items-center gap-1.5 text-xs text-primary pt-1">
                      {iv.interviewType === 'Video' ? (
                        <Video className="w-3.5 h-3.5" />
                      ) : (
                        <MapPin className="w-3.5 h-3.5" />
                      )}
                      <span className="truncate">{iv.meetingLinkOrLocation}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </CandidateShell>
  );
}
