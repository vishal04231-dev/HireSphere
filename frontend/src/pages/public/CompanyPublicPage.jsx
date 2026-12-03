import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MapPin, Globe, Building2, BadgeCheck, ArrowRight } from 'lucide-react';
import PublicNavbar from '../../components/common/PublicNavbar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { companyAPI } from '../../services/api';

export default function CompanyPublicPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    companyAPI
      .getPublic(id)
      .then((res) => setData(res.data.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-surface">
        <PublicNavbar />
        <div className="p-16 flex justify-center">
          <LoadingSpinner label="Loading company profile..." />
        </div>
      </div>
    );
  }

  if (!data?.company) {
    return (
      <div className="min-h-screen bg-surface">
        <PublicNavbar />
        <div className="p-16 text-center text-sm text-on-surface-variant">Company not found.</div>
      </div>
    );
  }

  const { company, jobs } = data;

  return (
    <div className="min-h-screen bg-surface">
      <PublicNavbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        <div className="bg-white border border-outline-variant rounded-2xl p-6 shadow-level1">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-lg bg-primary-soft border border-outline-variant flex items-center justify-center font-display text-xl font-bold text-on-primary-soft overflow-hidden shrink-0">
              {company.logo?.url ? (
                <img src={company.logo.url} alt={company.name} className="w-full h-full object-cover" />
              ) : (
                company.name.charAt(0)
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-2xl font-bold text-on-surface">{company.name}</h1>
                {company.verificationStatus === 'approved' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#ECFDF5] text-[#047857] text-xs font-semibold">
                    <BadgeCheck className="w-3.5 h-3.5" /> Verified
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-4 text-xs text-on-surface-variant mt-1.5">
                <span className="inline-flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" /> {company.industry}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {company.location}
                </span>
                {company.website && (
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-primary hover:underline"
                  >
                    <Globe className="w-3.5 h-3.5" /> Website
                  </a>
                )}
              </div>
              <p className="text-sm text-[#1E293B] mt-4 whitespace-pre-line">{company.description}</p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="font-display text-lg font-semibold text-on-surface">
            Open Roles ({jobs.length})
          </h2>
          {jobs.length === 0 ? (
            <div className="bg-white border border-outline-variant rounded-2xl p-8 text-center text-sm text-on-surface-variant">
              No active open roles right now.
            </div>
          ) : (
            jobs.map((job) => (
              <div
                key={job._id}
                className="bg-white border border-outline-variant rounded-2xl p-4 flex items-center justify-between gap-4 shadow-level1"
              >
                <div>
                  <Link
                    to={`/jobs/${job._id}`}
                    className="font-display text-base font-semibold text-on-surface hover:text-primary"
                  >
                    {job.title}
                  </Link>
                  <p className="text-xs text-on-surface-variant mt-1">
                    {job.location} • {job.jobType} • {job.experienceLevel}
                  </p>
                </div>
                <Link
                  to={`/jobs/${job._id}`}
                  className="h-9 px-3.5 rounded-lg bg-primary-soft text-on-primary-soft text-xs font-semibold inline-flex items-center gap-1"
                >
                  View Role <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
