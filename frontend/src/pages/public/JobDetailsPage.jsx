import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Briefcase,
  Calendar,
  Users,
  CheckCircle2,
  XCircle,
  Flag,
  Upload,
  ArrowLeft,
  BadgeCheck,
} from 'lucide-react';
import PublicNavbar from '../../components/common/PublicNavbar';
import SkillMatchBadge from '../../components/common/SkillMatchBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import useAuth from '../../hooks/useAuth';
import { jobAPI, applicationAPI, reportAPI } from '../../services/api';

export default function JobDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, role, profile } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [applyOpen, setApplyOpen] = useState(false);
  const [coverNote, setCoverNote] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [useSavedResume, setUseSavedResume] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [applyFeedback, setApplyFeedback] = useState({ type: '', text: '' });

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportMsg, setReportMsg] = useState('');

  useEffect(() => {
    const loadJob = async () => {
      setLoading(true);
      try {
        const { data } = await jobAPI.getById(id);
        setJob(data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load job details');
      } finally {
        setLoading(false);
      }
    };
    loadJob();
  }, [id]);

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setApplyFeedback({ type: '', text: '' });

    try {
      const formData = new FormData();
      formData.append('jobId', job._id);
      formData.append('coverNote', coverNote);
      if (!useSavedResume && resumeFile) {
        formData.append('resume', resumeFile);
      }

      await applicationAPI.apply(formData);
      setApplyFeedback({ type: 'success', text: 'Application submitted! Redirecting...' });
      setTimeout(() => {
        setApplyOpen(false);
        navigate('/candidate/applications');
      }, 1000);
    } catch (err) {
      setApplyFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Could not submit application',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    try {
      await reportAPI.create({
        targetType: 'Job',
        targetId: job._id,
        reason: reportReason,
      });
      setReportMsg('Thank you. This listing has been flagged for admin review.');
      setReportReason('');
    } catch (err) {
      setReportMsg(err.response?.data?.message || 'Failed to submit report');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-surface">
        <PublicNavbar />
        <div className="p-16 flex justify-center">
          <LoadingSpinner label="Loading role details..." />
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-surface">
        <PublicNavbar />
        <div className="max-w-2xl mx-auto p-12 text-center">
          <p className="text-sm text-[#B91C1C]">{error || 'Job not found'}</p>
          <Link to="/" className="inline-block mt-4 text-sm font-semibold text-primary">
            Back to Browse Jobs
          </Link>
        </div>
      </div>
    );
  }

  const hasSavedResume = Boolean(profile?.resume?.url);
  const isClosedOrExpired = job.status !== 'open' || new Date(job.deadline) <= new Date();

  return (
    <div className="min-h-screen bg-surface">
      <PublicNavbar />

      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant hover:text-on-surface"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Open Roles
        </Link>

        <div className="bg-white border border-outline-variant rounded-2xl p-6 shadow-level1">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Link
                  to={`/companies/${job.company?._id}`}
                  className="text-sm font-semibold text-primary hover:underline"
                >
                  {job.company?.name}
                </Link>
                {job.company?.verificationStatus === 'approved' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#ECFDF5] text-[#047857] text-[11px] font-semibold">
                    <BadgeCheck className="w-3 h-3" /> Verified Employer
                  </span>
                )}
              </div>
              <h1 className="font-display text-2xl font-bold text-on-surface mt-1">{job.title}</h1>
              <div className="flex flex-wrap items-center gap-4 text-xs text-on-surface-variant mt-2">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {job.location}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Briefcase className="w-3.5 h-3.5" /> {job.jobType} • {job.experienceLevel}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Deadline:{' '}
                  {new Date(job.deadline).toLocaleDateString()}
                </span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Users className="w-3.5 h-3.5" /> {job.applicantsCount || 0} applicants
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {isAuthenticated && (
                <button
                  type="button"
                  onClick={() => {
                    setReportMsg('');
                    setReportOpen(true);
                  }}
                  className="h-9 px-3 rounded-lg border border-outline-variant text-xs font-medium text-on-surface-variant hover:text-[#B91C1C] hover:border-[#FECACA] inline-flex items-center gap-1.5"
                >
                  <Flag className="w-3.5 h-3.5" /> Report
                </button>
              )}

              {!isAuthenticated ? (
                <Link
                  to="/login"
                  className="h-9 px-4 rounded-lg bg-primary hover:bg-primary-hover text-white text-sm font-semibold inline-flex items-center"
                >
                  Sign in to Apply
                </Link>
              ) : role === 'candidate' ? (
                <button
                  type="button"
                  disabled={isClosedOrExpired}
                  onClick={() => {
                    setApplyFeedback({ type: '', text: '' });
                    setUseSavedResume(hasSavedResume);
                    setApplyOpen(true);
                  }}
                  className="h-9 px-5 rounded-lg bg-primary hover:bg-primary-hover disabled:bg-slate-300 text-white text-sm font-semibold transition-colors"
                >
                  {isClosedOrExpired ? 'Applications Closed' : 'Apply Now'}
                </button>
              ) : null}
            </div>
          </div>

          {/* Transparent Skill Match Card */}
          {job.skillMatch && (
            <div className="mt-6 p-4 rounded-lg bg-surface border border-outline-variant">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="font-display text-sm font-semibold text-on-surface">
                  Transparent Skill Match Breakdown
                </h3>
                <SkillMatchBadge percentage={job.skillMatch.percentage} />
              </div>
              <div className="grid sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="font-semibold text-[#047857] mb-1.5">Matched Skills</p>
                  <div className="flex flex-wrap gap-1.5">
                    {job.skillMatch.matchedSkills.length === 0 ? (
                      <span className="text-muted">None matched yet</span>
                    ) : (
                      job.skillMatch.matchedSkills.map((s) => (
                        <span
                          key={s}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]"
                        >
                          <CheckCircle2 className="w-3 h-3" /> {s}
                        </span>
                      ))
                    )}
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-[#B45309] mb-1.5">Missing Skills (Advisory)</p>
                  <div className="flex flex-wrap gap-1.5">
                    {job.skillMatch.missingSkills.length === 0 ? (
                      <span className="text-[#047857]">All required skills covered!</span>
                    ) : (
                      job.skillMatch.missingSkills.map((s) => (
                        <span
                          key={s}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]"
                        >
                          <XCircle className="w-3 h-3" /> {s}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Description & Responsibilities */}
          <div className="mt-6 space-y-5 text-sm text-[#1E293B] leading-relaxed">
            <div>
              <h2 className="font-display text-base font-semibold text-on-surface mb-2">
                Role Overview
              </h2>
              <p className="whitespace-pre-line">{job.description}</p>
            </div>

            {job.responsibilities?.length > 0 && (
              <div>
                <h2 className="font-display text-base font-semibold text-on-surface mb-2">
                  Key Responsibilities
                </h2>
                <ul className="list-disc pl-5 space-y-1.5">
                  {job.responsibilities.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {job.requiredSkills?.length > 0 && (
              <div>
                <h2 className="font-display text-base font-semibold text-on-surface mb-2">
                  Required Skills
                </h2>
                <div className="flex flex-wrap gap-2">
                  {job.requiredSkills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 rounded-lg bg-surface-container text-on-surface text-xs font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      <Modal
        isOpen={applyOpen}
        onClose={() => setApplyOpen(false)}
        title={`Apply for ${job.title}`}
        subtitle={`${job.company?.name} • ${job.location}`}
      >
        <form onSubmit={handleApplySubmit} className="space-y-4">
          {applyFeedback.text && (
            <div
              className={`p-3 rounded-lg text-xs font-medium border ${
                applyFeedback.type === 'success'
                  ? 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]'
                  : 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]'
              }`}
            >
              {applyFeedback.text}
            </div>
          )}

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-on-surface">Resume (PDF)</label>
            {hasSavedResume && (
              <label className="flex items-center gap-2 p-2.5 rounded-lg border border-outline-variant text-xs cursor-pointer">
                <input
                  type="radio"
                  checked={useSavedResume}
                  onChange={() => setUseSavedResume(true)}
                  className="accent-primary"
                />
                <span>
                  Use saved profile resume:{' '}
                  <strong>{profile.resume.originalName || 'Profile_Resume.pdf'}</strong>
                </span>
              </label>
            )}
            <label className="flex items-center gap-2 p-2.5 rounded-lg border border-outline-variant text-xs cursor-pointer">
              <input
                type="radio"
                checked={!useSavedResume}
                onChange={() => setUseSavedResume(false)}
                className="accent-primary"
              />
              <span>Upload a custom PDF resume for this role</span>
            </label>

            {!useSavedResume && (
              <label className="mt-2 flex items-center justify-center gap-2 border border-dashed border-control-border rounded-lg p-4 text-xs text-on-surface-variant cursor-pointer hover:border-primary">
                <Upload className="w-4 h-4 text-primary" />
                <span>{resumeFile ? resumeFile.name : 'Select PDF file (max 5MB)'}</span>
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                />
              </label>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface mb-1">
              Cover Note (Optional)
            </label>
            <textarea
              rows={4}
              value={coverNote}
              onChange={(e) => setCoverNote(e.target.value)}
              placeholder="Briefly highlight relevant projects or achievements..."
              className="w-full p-2.5 rounded-lg border border-control-border text-sm focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setApplyOpen(false)}
              className="h-9 px-4 rounded-lg border border-outline-variant text-xs font-semibold text-on-surface"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || (!useSavedResume && !resumeFile)}
              className="h-9 px-4 rounded-lg bg-primary hover:bg-primary-hover disabled:opacity-50 text-white text-xs font-semibold"
            >
              {submitting ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Report Modal */}
      <Modal
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
        title="Report Job Posting"
        subtitle="Flag misleading, fraudulent, or policy-violating job listings."
      >
        <form onSubmit={handleReportSubmit} className="space-y-4">
          {reportMsg && (
            <div className="p-3 rounded-lg bg-primary-soft text-on-primary-soft text-xs font-medium">
              {reportMsg}
            </div>
          )}
          <textarea
            required
            rows={3}
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            placeholder="Describe why this job posting should be reviewed..."
            className="w-full p-2.5 rounded-lg border border-control-border text-sm focus:outline-none focus:border-primary"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReportOpen(false)}
              className="h-9 px-4 rounded-lg border border-outline-variant text-xs font-semibold"
            >
              Close
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-lg bg-[#EF4444] text-white text-xs font-semibold"
            >
              Submit Report
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
