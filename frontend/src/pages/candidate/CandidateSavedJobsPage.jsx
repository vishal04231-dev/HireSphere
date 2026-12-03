import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Bookmark, MapPin, ArrowRight } from 'lucide-react';
import CandidateShell from '../../components/candidate/CandidateShell';
import { fetchSavedJobs, toggleSaveJob } from '../../features/jobs/jobSlice';

export default function CandidateSavedJobsPage() {
  const dispatch = useDispatch();
  const { savedJobs } = useSelector((state) => state.jobs);

  useEffect(() => {
    dispatch(fetchSavedJobs());
  }, [dispatch]);

  return (
    <CandidateShell>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-on-surface">Saved Jobs</h1>
          <p className="text-sm text-on-surface-variant mt-0.5">Roles bookmarked for quick application.</p>
        </div>

        {savedJobs.length === 0 ? (
          <div className="bg-white border border-outline-variant rounded-2xl p-12 text-center text-sm text-on-surface-variant">
            Your saved jobs list is empty.{' '}
            <Link to="/" className="text-primary font-semibold">
              Discover roles
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedJobs.map((item) => (
              <div
                key={item._id}
                className="bg-white border border-outline-variant rounded-2xl p-5 shadow-level1 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-on-surface-variant">
                        {item.job?.company?.name}
                      </p>
                      <Link
                        to={`/jobs/${item.job?._id}`}
                        className="font-display text-base font-semibold text-on-surface hover:text-primary"
                      >
                        {item.job?.title}
                      </Link>
                    </div>
                    <button
                      type="button"
                      onClick={() => dispatch(toggleSaveJob(item.job?._id))}
                      className="p-2 rounded-lg bg-primary-soft text-primary"
                      title="Remove from saved"
                    >
                      <Bookmark className="w-4 h-4 fill-current" />
                    </button>
                  </div>

                  <p className="text-xs text-on-surface-variant mt-2 inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {item.job?.location} • {item.job?.jobType}
                  </p>
                </div>

                <Link
                  to={`/jobs/${item.job?._id}`}
                  className="h-9 px-3.5 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  View &amp; Apply <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </CandidateShell>
  );
}
