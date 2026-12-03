import { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { ArrowLeft, Lock, FileText } from 'lucide-react';
import RecruiterShell from '../../components/recruiter/RecruiterShell';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { interviewAPI, feedbackAPI } from '../../services/api';

const RUBRIC = [
  { key: 'technicalKnowledge', label: '1. Technical Knowledge', max: 30, desc: 'Depth in core stack, architecture & fundamentals' },
  { key: 'problemSolving', label: '2. Problem Solving', max: 25, desc: 'Edge-case reasoning, complexity & decomposition' },
  { key: 'communication', label: '3. Communication', max: 20, desc: 'Clarity, articulation of trade-offs & listening' },
  { key: 'practicalSkills', label: '4. Practical Skills', max: 15, desc: 'Code quality, testing & production readiness' },
  { key: 'confidenceAndApproach', label: '5. Confidence & Approach', max: 10, desc: 'Composure, ownership & structured thinking' },
];

export default function RecruiterScorecardPage() {
  const { interviewId } = useParams();
  const location = useLocation();
  const [interview, setInterview] = useState(location.state?.interview || null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const [scores, setScores] = useState({
    technicalKnowledge: 24,
    problemSolving: 20,
    communication: 16,
    practicalSkills: 12,
    confidenceAndApproach: 8,
  });
  const [recommendation, setRecommendation] = useState('Hire');
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        let iv = interview;
        if (!iv) {
          const { data } = await interviewAPI.getMy();
          iv = (data.data || []).find((i) => i._id === interviewId) || null;
          setInterview(iv);
        }
        if (iv?.application?._id) {
          const fbRes = await feedbackAPI.getByApplication(iv.application._id);
          setHistory(fbRes.data.data || []);
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [interviewId]);

  const totalScore =
    Number(scores.technicalKnowledge) +
    Number(scores.problemSolving) +
    Number(scores.communication) +
    Number(scores.practicalSkills) +
    Number(scores.confidenceAndApproach);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMsg({ type: '', text: '' });
    try {
      await feedbackAPI.submit({
        interviewId,
        scores,
        recommendation,
        remarks,
      });
      setMsg({ type: 'success', text: '100-pt Scorecard submitted and locked!' });
      if (interview?.application?._id) {
        const fbRes = await feedbackAPI.getByApplication(interview.application._id);
        setHistory(fbRes.data.data || []);
      }
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Submission failed' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <RecruiterShell>
        <div className="p-16 flex justify-center">
          <LoadingSpinner label="Loading evaluation workspace..." />
        </div>
      </RecruiterShell>
    );
  }

  return (
    <RecruiterShell>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              to="/recruiter/interviews"
              className="inline-flex items-center gap-1 text-xs font-semibold text-on-surface-variant hover:text-on-surface"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </Link>
            <h1 className="font-display text-lg font-bold text-on-surface">
              Live Scorecard — {interview?.candidate?.name || 'Candidate'} ({interview?.roundTitle})
            </h1>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-on-primary-soft text-white font-display text-sm font-bold tabular-nums">
            {totalScore} / 100
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
          {/* Left Pane: Candidate Resume Viewer */}
          <div className="bg-white border border-outline-variant rounded-2xl p-4 shadow-level1 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-on-surface">
                <FileText className="w-4 h-4 text-primary" />
                Candidate Resume Preview
              </div>
              {interview?.application?.resume?.url && (
                <a
                  href={interview.application.resume.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Open PDF
                </a>
              )}
            </div>
            {interview?.application?.resume?.url ? (
              <iframe
                src={interview.application.resume.url}
                title="Candidate Resume"
                className="w-full h-[640px] border border-outline-variant rounded"
              />
            ) : (
              <div className="h-64 flex items-center justify-center text-xs text-muted border border-dashed border-outline-variant rounded">
                Resume PDF preview unavailable.
              </div>
            )}
          </div>

          {/* Right Pane: 100-pt Scorecard Rubric */}
          <div className="space-y-4">
            <form
              onSubmit={handleSubmit}
              className="bg-white border border-outline-variant rounded-2xl p-5 shadow-level1 space-y-4"
            >
              {msg.text && (
                <div
                  className={`p-3 rounded-lg text-xs font-medium border ${
                    msg.type === 'success'
                      ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
                      : 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
                  }`}
                >
                  {msg.text}
                </div>
              )}

              {RUBRIC.map((item) => (
                <div key={item.key} className="p-3 rounded-lg border border-outline-variant space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-on-surface">{item.label}</p>
                      <p className="text-[11px] text-on-surface-variant">{item.desc}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-primary-soft text-on-primary-soft text-xs font-bold tabular-nums">
                      {scores[item.key]} / {item.max}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={item.max}
                    value={scores[item.key]}
                    onChange={(e) =>
                      setScores((prev) => ({ ...prev, [item.key]: Number(e.target.value) }))
                    }
                    className="w-full accent-primary"
                  />
                </div>
              ))}

              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1.5">
                  Recommendation
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {['Strong Hire', 'Hire', 'Hold', 'No Hire'].map((rec) => (
                    <button
                      key={rec}
                      type="button"
                      onClick={() => setRecommendation(rec)}
                      className={`h-9 rounded-lg text-xs font-semibold border ${
                        recommendation === rec
                          ? 'bg-primary border-primary text-white'
                          : 'bg-white border-outline-variant text-on-surface-variant'
                      }`}
                    >
                      {rec}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Qualitative Evaluation Remarks
                </label>
                <textarea
                  rows={4}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Summarize strengths, growth areas, and calibration notes..."
                  className="w-full p-2.5 rounded-lg border border-control-border text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-10 rounded-lg bg-on-primary-soft hover:bg-primary text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <Lock className="w-4 h-4" />
                {submitting ? 'Submitting...' : `Submit Final Evaluation (${totalScore}/100)`}
              </button>
            </form>

            {history.length > 0 && (
              <div className="bg-white border border-outline-variant rounded-2xl p-5 shadow-level1 space-y-3">
                <h2 className="font-display text-sm font-semibold text-on-surface">
                  Submitted Round Scorecards ({history.length})
                </h2>
                {history.map((fb) => (
                  <div
                    key={fb._id}
                    className="p-3 rounded-lg bg-surface border border-outline-variant text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-on-surface">
                        {fb.interview?.roundTitle} • {fb.interviewer?.name}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-on-primary-soft tabular-nums">
                          {fb.totalScore}/100
                        </span>
                        <StatusBadge status={fb.recommendation} />
                      </div>
                    </div>
                    {fb.remarks && <p className="text-on-surface-variant">{fb.remarks}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </RecruiterShell>
  );
}
