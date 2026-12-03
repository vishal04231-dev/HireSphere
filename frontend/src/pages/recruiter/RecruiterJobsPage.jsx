import { useEffect, useState } from 'react';
import { Plus, Trash2, Lock } from 'lucide-react';
import RecruiterShell from '../../components/recruiter/RecruiterShell';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { companyAPI, jobAPI } from '../../services/api';

const EMPTY_JOB = {
  title: '',
  description: '',
  responsibilitiesText: '',
  jobType: 'Full-Time',
  experienceLevel: 'Mid',
  location: '',
  minSalary: '',
  maxSalary: '',
  currency: 'USD',
  skillsText: '',
  deadline: '',
  vacancyCount: 1,
};

export default function RecruiterJobsPage() {
  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_JOB);
  const [errMsg, setErrMsg] = useState('');

  const loadData = () => {
    Promise.all([companyAPI.getMy(), jobAPI.getMyRecruiterJobs()])
      .then(([compRes, jobsRes]) => {
        setCompany(compRes.data.data);
        setJobs(jobsRes.data.data || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateJob = async (e) => {
    e.preventDefault();
    setErrMsg('');
    try {
      await jobAPI.create({
        title: form.title,
        description: form.description,
        responsibilities: form.responsibilitiesText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        jobType: form.jobType,
        experienceLevel: form.experienceLevel,
        location: form.location,
        salaryRange: {
          min: Number(form.minSalary || 0),
          max: Number(form.maxSalary || 0),
          currency: form.currency || 'USD',
        },
        requiredSkills: form.skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        deadline: form.deadline,
        vacancyCount: Number(form.vacancyCount || 1),
      });
      setModalOpen(false);
      setForm(EMPTY_JOB);
      loadData();
    } catch (err) {
      setErrMsg(err.response?.data?.message || 'Failed to publish job');
    }
  };

  const handleCloseJob = async (job) => {
    const nextStatus = job.status === 'open' ? 'closed' : 'open';
    await jobAPI.update(job._id, { status: nextStatus });
    loadData();
  };

  const handleDeleteJob = async (id) => {
    await jobAPI.remove(id);
    loadData();
  };

  const isApproved = company?.verificationStatus === 'approved';

  return (
    <RecruiterShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-on-surface">Manage Jobs</h1>
            <p className="text-sm text-on-surface-variant">Publish, edit, close, or remove job postings.</p>
          </div>
          <button
            type="button"
            disabled={!isApproved}
            onClick={() => {
              setErrMsg('');
              setModalOpen(true);
            }}
            className="h-9 px-4 rounded-lg bg-primary hover:bg-primary-hover disabled:bg-slate-300 text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Create Job Posting
          </button>
        </div>

        {!isApproved && (
          <div className="p-3.5 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#B45309]">
            Job creation is locked until your company is approved by a platform Admin.
          </div>
        )}

        {loading ? (
          <div className="bg-white border border-outline-variant rounded-2xl p-12 flex justify-center">
            <LoadingSpinner label="Loading jobs..." />
          </div>
        ) : jobs.length === 0 ? (
          <div className="bg-white border border-outline-variant rounded-2xl p-12 text-center text-sm text-on-surface-variant">
            No job postings yet.
          </div>
        ) : (
          <div className="bg-white border border-outline-variant rounded-2xl shadow-level1 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface text-[11px] font-semibold text-on-surface-variant uppercase border-b border-outline-variant">
                <tr>
                  <th className="px-5 py-3">Role Title</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Applicants</th>
                  <th className="px-4 py-3">Deadline</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {jobs.map((job) => (
                  <tr key={job._id} className="hover:bg-surface">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-on-surface">{job.title}</p>
                      <p className="text-xs text-on-surface-variant">{job.location}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-on-surface-variant">
                      {job.jobType} • {job.experienceLevel}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold tabular-nums">
                      {job.applicantsCount || 0}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-on-surface-variant tabular-nums">
                      {new Date(job.deadline).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={job.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => handleCloseJob(job)}
                        className="h-7 px-2.5 rounded-lg border border-outline-variant text-xs font-medium text-on-surface-variant hover:text-on-surface inline-flex items-center gap-1"
                      >
                        <Lock className="w-3 h-3" /> {job.status === 'open' ? 'Close' : 'Reopen'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteJob(job._id)}
                        className="h-7 px-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] inline-flex items-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Publish New Job"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleCreateJob} className="space-y-3">
          {errMsg && (
            <div className="p-2.5 rounded bg-[#FEF2F2] text-xs text-[#B91C1C]">{errMsg}</div>
          )}

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Job Title</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-control-border text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Location</label>
              <input
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Remote / San Francisco"
                className="w-full h-9 px-3 rounded-lg border border-control-border text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Job Type</label>
              <select
                value={form.jobType}
                onChange={(e) => setForm({ ...form, jobType: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-control-border text-sm bg-white"
              >
                {['Full-Time', 'Part-Time', 'Internship', 'Contract', 'Remote'].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Experience Level</label>
              <select
                value={form.experienceLevel}
                onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-control-border text-sm bg-white"
              >
                {['Entry', 'Mid', 'Senior', 'Lead', 'Executive'].map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Min Salary</label>
              <input
                type="number"
                min="0"
                value={form.minSalary}
                onChange={(e) => setForm({ ...form, minSalary: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-control-border text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Max Salary</label>
              <input
                type="number"
                min="0"
                value={form.maxSalary}
                onChange={(e) => setForm({ ...form, maxSalary: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-control-border text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Deadline</label>
              <input
                type="date"
                required
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-control-border text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Vacancy Count</label>
              <input
                type="number"
                min="1"
                value={form.vacancyCount}
                onChange={(e) => setForm({ ...form, vacancyCount: e.target.value })}
                className="w-full h-9 px-3 rounded-lg border border-control-border text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Required Skills (comma-separated)</label>
            <input
              value={form.skillsText}
              onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
              placeholder="react, node.js, mongodb, docker"
              className="w-full h-9 px-3 rounded-lg border border-control-border text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Description</label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full p-2.5 rounded-lg border border-control-border text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Responsibilities (one per line)</label>
            <textarea
              rows={3}
              value={form.responsibilitiesText}
              onChange={(e) => setForm({ ...form, responsibilitiesText: e.target.value })}
              className="w-full p-2.5 rounded-lg border border-control-border text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="submit"
              className="h-9 px-5 rounded-lg bg-primary text-white text-xs font-semibold"
            >
              Publish Job
            </button>
          </div>
        </form>
      </Modal>
    </RecruiterShell>
  );
}
