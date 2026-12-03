import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Search,
  MapPin,
  Briefcase,
  Bookmark,
  ArrowRight,
  SlidersHorizontal,
  BadgeCheck,
  DollarSign,
  Users,
} from 'lucide-react';
import PublicNavbar from '../../components/common/PublicNavbar';
import SkillMatchBadge from '../../components/common/SkillMatchBadge';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import useDebounce from '../../hooks/useDebounce';
import useAuth from '../../hooks/useAuth';
import { fetchJobs, fetchSavedJobs, toggleSaveJob } from '../../features/jobs/jobSlice';

const JOB_TYPES = ['Full-Time', 'Remote', 'Contract', 'Internship', 'Part-Time'];
const EXPERIENCE_LEVELS = ['Entry', 'Mid', 'Senior', 'Lead', 'Executive'];
const POPULAR_TAGS = ['React', 'Node.js', 'TypeScript', 'Python', 'DevOps'];

export default function JobDiscoveryPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, role } = useAuth();
  const { items: rawJobs, pagination, savedIds, loading, error } = useSelector((state) => state.jobs);
  const jobs = Array.isArray(rawJobs) ? rawJobs : [];

  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [selectedJobTypes, setSelectedJobTypes] = useState([]);
  const [selectedExpLevels, setSelectedExpLevels] = useState([]);
  const [minSalary, setMinSalary] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 350);
  const debouncedLocation = useDebounce(location, 350);

  useEffect(() => {
    if (isAuthenticated && role === 'candidate') {
      dispatch(fetchSavedJobs());
    }
  }, [dispatch, isAuthenticated, role]);

  useEffect(() => {
    dispatch(
      fetchJobs({
        search: debouncedSearch || undefined,
        location: debouncedLocation || undefined,
        jobType: selectedJobTypes.length ? selectedJobTypes.join(',') : undefined,
        experienceLevel: selectedExpLevels.length ? selectedExpLevels.join(',') : undefined,
        minSalary: minSalary || undefined,
        sort,
        page,
        limit: 10,
      })
    );
  }, [
    dispatch,
    debouncedSearch,
    debouncedLocation,
    selectedJobTypes,
    selectedExpLevels,
    minSalary,
    sort,
    page,
  ]);

  const toggleItem = (setter, value) => {
    setPage(1);
    setter((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));
  };

  const clearFilters = () => {
    setSearch('');
    setLocation('');
    setSelectedJobTypes([]);
    setSelectedExpLevels([]);
    setMinSalary('');
    setSort('newest');
    setPage(1);
  };

  const handleBookmark = (e, jobId) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (role === 'candidate') {
      dispatch(toggleSaveJob(jobId));
    }
  };

  const formatSalary = (range) => {
    if (!range || (!range.min && !range.max)) return null;
    const curr = range.currency || 'USD';
    return `${curr} ${Number(range.min || 0).toLocaleString()} – ${Number(
      range.max || range.min || 0
    ).toLocaleString()}`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <PublicNavbar />

      {/* Hero Search Section */}
      <section className="job-hero px-4 sm:px-8">
        <div className="max-w-[1280px] mx-auto relative z-10">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-emerald-100 mb-4">
            <span className="w-2 h-2 rounded-full bg-emerald-300" />
            Verified Employer ATS Network
          </div>
          <h1 className="font-display text-[clamp(2.25rem,5.5vw,4.25rem)] leading-[1.06] font-bold tracking-[-0.055em] text-white max-w-3xl text-balance">
            Find your next role at verified companies
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-emerald-50/90 mt-4 max-w-lg">
            Direct ATS integration with transparent skill matching, structured interview tracking, and
            zero recruiter spam.
          </p>

          {/* Search Box */}
          <div className="mt-7 max-w-4xl bg-white p-2 rounded-2xl shadow-level2 flex flex-col md:flex-row gap-2">
            <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-lg bg-surface border border-outline-variant focus-within:border-primary">
              <Search className="w-4 h-4 text-muted shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                aria-label="Job title, keyword, or skill"
                placeholder="Job title, keyword, or skill"
                className="w-full bg-transparent text-sm text-on-surface placeholder:text-muted outline-none"
              />
            </div>

            <div className="w-full md:w-56 flex items-center gap-2 px-3 py-2 rounded-lg bg-surface border border-outline-variant focus-within:border-primary">
              <MapPin className="w-4 h-4 text-muted shrink-0" />
              <input
                type="text"
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setPage(1);
                }}
                aria-label="City or remote"
                placeholder="City or Remote"
                className="w-full bg-transparent text-sm text-on-surface placeholder:text-muted outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setPage(1)}
              className="h-11 px-5 rounded-lg bg-primary hover:bg-primary-hover text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Search className="w-4 h-4" />
              Search Jobs
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 mt-4 text-xs">
            <span className="text-emerald-50 font-medium">Popular:</span>
            {POPULAR_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  setSearch(tag);
                  setPage(1);
                }}
                className="px-3 py-1.5 rounded-full border border-emerald-100/25 bg-white/10 hover:bg-white/20 text-white font-medium transition-colors"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content: Left Filter Rail + Job Cards */}
      <main className="max-w-[1344px] w-full mx-auto px-4 sm:px-8 py-6 sm:py-9 flex-1">
        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Sidebar Filters */}
          <aside className="w-full lg:w-[250px] shrink-0 bg-white border border-outline-variant rounded-2xl p-5 shadow-level1 grid grid-cols-2 lg:grid-cols-1 gap-x-3 gap-y-5 lg:sticky lg:top-24">
            <div className="col-span-full flex items-center justify-between pb-3 border-b border-outline-variant">
              <div className="flex items-center gap-2 font-display text-sm font-semibold text-on-surface">
                <SlidersHorizontal className="w-4 h-4 text-primary" />
                Filter Jobs
              </div>
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-primary hover:text-primary-hover"
              >
                Clear All
              </button>
            </div>

            <div>
              <p className="text-xs font-semibold text-on-surface mb-2.5">Job Type</p>
              <div className="space-y-2">
                {JOB_TYPES.map((type) => (
                  <label
                    key={type}
                    className="flex items-center gap-2 text-sm text-on-surface-variant hover:text-on-surface cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedJobTypes.includes(type)}
                      onChange={() => toggleItem(setSelectedJobTypes, type)}
                      className="w-4 h-4 rounded border-control-border accent-primary"
                    />
                    <span>{type}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-on-surface mb-2.5">Experience Level</p>
              <div className="space-y-2">
                {EXPERIENCE_LEVELS.map((lvl) => (
                  <label
                    key={lvl}
                    className="flex items-center gap-2 text-sm text-on-surface-variant hover:text-on-surface cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedExpLevels.includes(lvl)}
                      onChange={() => toggleItem(setSelectedExpLevels, lvl)}
                      className="w-4 h-4 rounded border-control-border accent-primary"
                    />
                    <span>{lvl}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="col-span-full">
              <label htmlFor="minimum-salary" className="block text-xs font-semibold text-on-surface mb-2">
                Minimum Salary (Annual)
              </label>
              <input
                id="minimum-salary"
                type="number"
                min="0"
                step="5000"
                value={minSalary}
                onChange={(e) => {
                  setMinSalary(e.target.value);
                  setPage(1);
                }}
                placeholder="e.g. 80000"
                className="w-full h-9 px-3 rounded-lg border border-control-border text-sm text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
          </aside>

          {/* Job List */}
          <div className="flex-1 min-w-0 w-full space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold text-on-surface">Open roles</h2>
                <p className="mt-1 text-sm text-on-surface-variant tabular-nums">
                  Showing <span className="font-semibold text-on-surface">{pagination.total}</span>{' '}
                  verified open roles
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-on-surface-variant">Sort by:</span>
                <select
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value);
                    setPage(1);
                  }}
                  className="h-9 px-3 rounded-lg border border-outline-variant bg-white text-xs font-medium text-on-surface focus:outline-none focus:border-primary"
                >
                  <option value="newest">Most Recent</option>
                  <option value="salaryHighToLow">Salary: High to Low</option>
                </select>
              </div>
            </div>

            {error && (
              <div className="p-4 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#B91C1C]">
                {error}
              </div>
            )}

            {loading ? (
              <div className="bg-white border border-outline-variant rounded-2xl p-12 flex justify-center">
                <LoadingSpinner label="Searching open roles..." />
              </div>
            ) : jobs.length === 0 ? (
              <div className="bg-white border border-outline-variant rounded-2xl p-12 text-center">
                <Briefcase className="w-10 h-10 text-muted mx-auto mb-3" />
                <h3 className="font-display text-base font-semibold text-on-surface">
                  No matching jobs found
                </h3>
                <p className="text-sm text-on-surface-variant mt-1">
                  Try clearing some filters or searching with broader keywords.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {jobs.map((job) => {
                  const isSaved = savedIds.includes(job._id);
                  const salaryText = formatSalary(job.salaryRange);

                  return (
                    <div
                      key={job._id}
                      className="bg-white border border-outline-variant hover:border-primary-line rounded-2xl p-5 sm:p-6 shadow-level1 hover:shadow-level2 transition-shadow"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="flex items-start gap-4">
                          <div className="w-11 h-11 rounded-lg bg-primary-soft border border-outline-variant flex items-center justify-center font-display font-bold text-on-primary-soft shrink-0 overflow-hidden">
                            {job.company?.logo?.url ? (
                              <img
                                src={job.company.logo.url}
                                alt={job.company.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              job.company?.name?.charAt(0) || 'H'
                            )}
                          </div>

                          <div className="min-w-0 break-words">
                            <div className="flex flex-wrap items-center gap-2">
                              <Link
                                to={`/companies/${job.company?._id}`}
                                className="text-xs font-semibold text-on-surface-variant hover:text-primary"
                              >
                                {job.company?.name || 'Verified Employer'}
                              </Link>
                              {job.company?.verificationStatus === 'approved' && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#ECFDF5] text-[#047857] text-[11px] font-medium">
                                  <BadgeCheck className="w-3 h-3" /> Verified
                                </span>
                              )}
                              {job.skillMatch && (
                                <SkillMatchBadge percentage={job.skillMatch.percentage} />
                              )}
                            </div>

                            <Link
                              to={`/jobs/${job._id}`}
                              className="block font-display text-base font-semibold text-on-surface hover:text-primary mt-1"
                            >
                              {job.title}
                            </Link>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-on-surface-variant mt-1.5">
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 text-muted" />
                                {job.location}
                              </span>
                              <span>{job.jobType}</span>
                              <span>{job.experienceLevel}</span>
                              <span className="inline-flex items-center gap-1 tabular-nums">
                                <Users className="w-3.5 h-3.5 text-muted" />
                                {job.applicantsCount || 0} applicants
                              </span>
                            </div>

                            {salaryText && (
                              <div className="inline-flex items-center gap-1 mt-2.5 px-2.5 py-1 rounded-lg bg-[#ECFDF5] text-[#047857] text-xs font-semibold tabular-nums">
                                <DollarSign className="w-3.5 h-3.5" />
                                {salaryText}
                              </div>
                            )}

                            {job.requiredSkills?.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mt-3">
                                {job.requiredSkills.slice(0, 6).map((skill) => (
                                  <span
                                    key={skill}
                                    className="px-2 py-0.5 rounded-lg bg-surface-container text-on-surface-variant text-[11px] font-medium"
                                  >
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
                          {(!isAuthenticated || role === 'candidate') && (
                            <button
                              type="button"
                              onClick={(e) => handleBookmark(e, job._id)}
                              title={isSaved ? 'Remove from saved' : 'Save job'}
                              className={`p-2 rounded-lg border transition-colors ${
                                isSaved
                                  ? 'bg-primary-soft border-primary-line text-primary'
                                  : 'bg-white border-outline-variant text-on-surface-variant hover:text-on-surface'
                              }`}
                            >
                              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                            </button>
                          )}

                          <Link
                            to={`/jobs/${job._id}`}
                            className="h-9 px-3.5 rounded-lg bg-primary-soft hover:bg-primary text-on-primary-soft hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                          >
                            View &amp; Apply <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              onPageChange={(nextPage) => setPage(nextPage)}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
