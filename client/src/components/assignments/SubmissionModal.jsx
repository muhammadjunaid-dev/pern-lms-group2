import { CheckCircle2, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Input from '../ui/Input';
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

function SubmissionContent({ assignment, onClose, onSubmitted }) {
  const isGraded = assignment.grade !== null && assignment.grade !== undefined;
  const isUpdating = Boolean(assignment.submission_id);

  const [submissionUrl, setSubmissionUrl] = useState(
    assignment.submission_url || ''
  );
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isGraded) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            <span>Submission Graded</span>
          </div>
          <Badge variant="success" className="text-sm font-semibold">
            {assignment.grade} / 100
          </Badge>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Submitted Work
          </p>
          {isSafeHttpUrl(assignment.submission_url) ? (
            <a
              href={assignment.submission_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1.5 break-all text-sm font-medium text-indigo-600 hover:text-indigo-700"
            >
              <ExternalLink className="h-4 w-4 shrink-0" />
              <span>{assignment.submission_url}</span>
            </a>
          ) : (
            <p className="mt-1 text-sm text-slate-600">—</p>
          )}
          {assignment.submitted_at && (
            <p className="mt-1 text-xs text-slate-500">
              Submitted on {new Date(assignment.submitted_at).toLocaleString()}
            </p>
          )}
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Instructor Feedback
          </p>
          <p className="mt-1.5 whitespace-pre-line text-sm text-slate-700">
            {assignment.feedback || 'No written feedback was provided.'}
          </p>
        </div>

        <div className="flex justify-end pt-2">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = submissionUrl.trim();
    if (!trimmed) {
      setError('Submission URL is required');
      return;
    }
    if (!isSafeHttpUrl(trimmed)) {
      setError('Please enter a valid URL starting with http:// or https://');
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.post(`/assignments/${assignment.id}/submit`, {
        submission_url: trimmed,
      });
      toast.success(response.data.message);
      onSubmitted?.(response.data.data.submission);
      onClose?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit assignment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <p className="text-sm text-slate-600">
        Paste a link to your completed work (such as a GitHub repository, Google
        Drive document, or deployed demo).
      </p>

      <Input
        label="Submission URL"
        name="submission_url"
        type="url"
        placeholder="https://github.com/username/project-repo"
        value={submissionUrl}
        onChange={(event) => {
          setSubmissionUrl(event.target.value);
          if (error) setError('');
        }}
        error={error}
        required
      />

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button variant="secondary" onClick={onClose} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" loading={submitting}>
          {isUpdating ? 'Update Submission' : 'Submit Assignment'}
        </Button>
      </div>
    </form>
  );
}

/**
 * Modal for Enrolled Students to submit/update work or inspect a graded submission.
 */
function SubmissionModal({ assignment, isOpen, onClose, onSubmitted }) {
  const isGraded =
    assignment?.grade !== null && assignment?.grade !== undefined;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        isGraded
          ? `Grade & Feedback — ${assignment?.title || ''}`
          : assignment?.submission_id
            ? `Update Submission — ${assignment?.title || ''}`
            : `Submit Assignment — ${assignment?.title || ''}`
      }
      size="md"
    >
      {isOpen && assignment && (
        <SubmissionContent
          key={`${assignment.id}-${assignment.submission_id || 'new'}-${assignment.grade ?? 'ungraded'}`}
          assignment={assignment}
          onClose={onClose}
          onSubmitted={onSubmitted}
        />
      )}
    </Modal>
  );
}

export default SubmissionModal;
