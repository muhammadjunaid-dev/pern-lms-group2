import { ExternalLink, FileCheck2, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import { maskEmail } from '../courses/courseConstants';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Modal from '../ui/Modal';

const isSafeHttpUrl = (value) => {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

/**
 * Instructor grading modal displaying all student submissions for an assignment.
 */
function GradeSubmissionsModal({ assignment, isOpen, onClose }) {
  const [submissions, setSubmissions] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    if (!isOpen || !assignment?.id) return undefined;

    let isMounted = true;
    const fetchSubmissions = async () => {
      setLoading(true);
      try {
        const response = await api.get(
          `/assignments/${assignment.id}/submissions`
        );
        if (!isMounted) return;

        const rows = response.data.data.submissions || [];
        setSubmissions(rows);

        const initialDrafts = {};
        rows.forEach((row) => {
          initialDrafts[row.id] = {
            grade:
              row.grade !== null && row.grade !== undefined
                ? String(row.grade)
                : '',
            feedback: row.feedback || '',
          };
        });
        setDrafts(initialDrafts);
      } catch (err) {
        if (isMounted) {
          toast.error(
            err.response?.data?.message || 'Failed to load student submissions'
          );
          setSubmissions([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchSubmissions();
    return () => {
      isMounted = false;
    };
  }, [isOpen, assignment?.id]);

  const handleDraftChange = (submissionId, field, value) => {
    setDrafts((prev) => ({
      ...prev,
      [submissionId]: {
        ...(prev[submissionId] || { grade: '', feedback: '' }),
        [field]: value,
      },
    }));
  };

  const handleSaveGrade = async (submissionId) => {
    const draft = drafts[submissionId] || { grade: '', feedback: '' };
    const parsedGrade = Number(draft.grade);

    if (
      draft.grade === '' ||
      Number.isNaN(parsedGrade) ||
      parsedGrade < 0 ||
      parsedGrade > 100
    ) {
      toast.error('Please enter a valid grade between 0 and 100');
      return;
    }

    setSavingId(submissionId);
    try {
      const response = await api.put(`/submissions/${submissionId}/grade`, {
        grade: parsedGrade,
        feedback: draft.feedback.trim() || null,
      });

      const updated = response.data.data.submission;
      setSubmissions((prev) =>
        prev.map((row) =>
          row.id === submissionId
            ? { ...row, grade: updated.grade, feedback: updated.feedback }
            : row
        )
      );
      toast.success('Grade saved successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save grade');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Submissions${assignment?.title ? ` — ${assignment.title}` : ''}`}
      size="lg"
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      }
    >
      {loading ? (
        <div className="flex items-center justify-center py-10 text-slate-600">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" />
          <span>Loading submissions...</span>
        </div>
      ) : submissions.length === 0 ? (
        <div className="py-10 text-center text-slate-600">
          <FileCheck2 className="mx-auto mb-2 h-8 w-8 text-slate-400" />
          <p className="font-medium text-slate-900">No submissions yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Student submissions will appear here once submitted.
          </p>
        </div>
      ) : (
        <div className="max-h-[65vh] space-y-4 overflow-y-auto pr-1">
          {submissions.map((sub) => {
            const draft = drafts[sub.id] || { grade: '', feedback: '' };
            const isGraded = sub.grade !== null && sub.grade !== undefined;

            return (
              <div
                key={sub.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {sub.student_name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {maskEmail(sub.student_email)} • Submitted{' '}
                      {new Date(sub.submitted_at).toLocaleString()}
                    </p>
                  </div>

                  <Badge variant={isGraded ? 'success' : 'warning'}>
                    {isGraded ? `Graded: ${sub.grade}/100` : 'Pending Review'}
                  </Badge>
                </div>

                <div className="mt-3">
                  {isSafeHttpUrl(sub.submission_url) ? (
                    <a
                      href={sub.submission_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 break-all text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      <span>{sub.submission_url}</span>
                    </a>
                  ) : (
                    <span className="text-xs text-slate-500">Invalid URL</span>
                  )}
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
                  <div>
                    <label
                      htmlFor={`grade-${sub.id}`}
                      className="mb-1 block text-xs font-medium text-slate-700"
                    >
                      Grade (0–100)
                    </label>
                    <input
                      id={`grade-${sub.id}`}
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={draft.grade}
                      onChange={(event) =>
                        handleDraftChange(sub.id, 'grade', event.target.value)
                      }
                      placeholder="85"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor={`feedback-${sub.id}`}
                      className="mb-1 block text-xs font-medium text-slate-700"
                    >
                      Feedback (Optional)
                    </label>
                    <input
                      id={`feedback-${sub.id}`}
                      type="text"
                      value={draft.feedback}
                      onChange={(event) =>
                        handleDraftChange(sub.id, 'feedback', event.target.value)
                      }
                      placeholder="Great implementation and clean SQL queries!"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                    />
                  </div>

                  <div className="flex items-end">
                    <Button
                      variant="primary"
                      size="sm"
                      loading={savingId === sub.id}
                      onClick={() => handleSaveGrade(sub.id)}
                      className="w-full"
                    >
                      Save Grade
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Modal>
  );
}

export default GradeSubmissionsModal;
