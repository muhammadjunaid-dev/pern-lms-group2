import {
  Calendar,
  ClipboardList,
  Edit3,
  ExternalLink,
  FileCheck2,
  Loader2,
  Lock,
  PlusCircle,
  Send,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Card from '../ui/Card';
import Modal from '../ui/Modal';
import AssignmentFormModal from './AssignmentFormModal';
import GradeSubmissionsModal from './GradeSubmissionsModal';
import SubmissionModal from './SubmissionModal';

const sortAssignments = (list) =>
  [...list].sort((a, b) => {
    if (!a.due_date && !b.due_date) return a.id - b.id;
    if (!a.due_date) return 1;
    if (!b.due_date) return -1;
    const diff = new Date(a.due_date) - new Date(b.due_date);
    return diff !== 0 ? diff : a.id - b.id;
  });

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
 * Displays course assignments with student submission/feedback workflow or instructor grading CRUD.
 */
function AssignmentList({ courseId, isOwner, isEnrolled, onEnroll, enrolling = false }) {
  const { user } = useAuth();
  const isStudent = user?.role === 'student';
  const canAccessAssignments = isOwner || (isStudent && isEnrolled);

  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(false);

  // Instructor modals
  const [formOpen, setFormOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [gradingAssignment, setGradingAssignment] = useState(null);
  const [deletingAssignment, setDeletingAssignment] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Student submission modal
  const [submittingAssignment, setSubmittingAssignment] = useState(null);

  useEffect(() => {
    if (!canAccessAssignments || !courseId) return undefined;

    let isMounted = true;
    const fetchAssignments = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/courses/${courseId}/assignments`);
        if (isMounted) {
          setAssignments(response.data.data.assignments || []);
        }
      } catch (err) {
        if (isMounted) {
          toast.error(err.response?.data?.message || 'Failed to load assignments');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchAssignments();
    return () => {
      isMounted = false;
    };
  }, [courseId, canAccessAssignments]);

  const handleAssignmentSaved = (saved, isEdit) => {
    setAssignments((prev) => {
      const updated = isEdit
        ? prev.map((item) =>
            item.id === saved.id ? { ...item, ...saved } : item
          )
        : [...prev, { ...saved, submission_count: 0 }];
      return sortAssignments(updated);
    });
  };

  const handleConfirmDelete = async () => {
    if (!deletingAssignment) return;

    setDeleting(true);
    try {
      await api.delete(`/assignments/${deletingAssignment.id}`);
      toast.success('Assignment deleted successfully');
      setAssignments((prev) =>
        prev.filter((item) => item.id !== deletingAssignment.id)
      );
      setDeletingAssignment(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete assignment');
    } finally {
      setDeleting(false);
    }
  };

  const handleStudentSubmitted = (submission) => {
    setAssignments((prev) =>
      prev.map((item) =>
        item.id === submission.assignment_id
          ? {
              ...item,
              submission_id: submission.id,
              submission_url: submission.submission_url,
              grade: submission.grade,
              feedback: submission.feedback,
              submitted_at: submission.submitted_at,
            }
          : item
      )
    );
  };

  if (!canAccessAssignments) {
    return (
      <Card
        title="Course Assignments & Grading"
        subtitle="Coursework submissions, grades, and instructor feedback."
      >
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-slate-200 text-slate-600">
            <Lock className="h-5 w-5" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">
            Assignments are locked
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
            {isStudent
              ? 'Enroll in this course to view assignments, submit coursework, and receive instructor grades.'
              : 'Only the course instructor or enrolled students can view course assignments.'}
          </p>
          {isStudent && onEnroll && (
            <div className="mt-4">
              <Button variant="primary" loading={enrolling} onClick={onEnroll}>
                Enroll Now to Unlock
              </Button>
            </div>
          )}
        </div>
      </Card>
    );
  }

  return (
    <Card
      title="Course Assignments & Grading"
      subtitle={
        isOwner
          ? 'Create coursework, review student submissions, and publish grades.'
          : 'Submit your assignment links before the due date and review instructor feedback.'
      }
      headerAction={
        isOwner && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setEditingAssignment(null);
              setFormOpen(true);
            }}
          >
            <PlusCircle className="h-4 w-4" />
            <span>Add Assignment</span>
          </Button>
        )
      }
    >
      {loading ? (
        <div className="flex items-center justify-center py-10 text-slate-600">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" />
          <span>Loading assignments...</span>
        </div>
      ) : assignments.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 py-10 text-center">
          <ClipboardList className="mx-auto mb-2 h-8 w-8 text-slate-400" />
          <p className="text-sm font-semibold text-slate-900">
            No assignments posted yet
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {isOwner
              ? 'Click "Add Assignment" above to create the first assignment.'
              : 'Your instructor has not posted any assignments for this course yet.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {assignments.map((assignment) => {
            const isGraded =
              assignment.grade !== null && assignment.grade !== undefined;
            const isSubmitted = Boolean(assignment.submission_id);

            let statusBadge = null;
            if (isStudent) {
              if (isGraded) {
                statusBadge = (
                  <Badge variant="success">Graded: {assignment.grade}/100</Badge>
                );
              } else if (isSubmitted) {
                statusBadge = <Badge variant="primary">Submitted</Badge>;
              } else {
                statusBadge = <Badge variant="warning">Not Submitted</Badge>;
              }
            }

            return (
              <div
                key={assignment.id}
                className="rounded-xl border border-slate-200 bg-white p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-base font-semibold text-slate-900">
                        {assignment.title}
                      </h3>
                      {statusBadge}
                      {isOwner && (
                        <Badge variant="default">
                          {assignment.submission_count ?? 0} submissions
                        </Badge>
                      )}
                    </div>

                    <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>
                        {assignment.due_date
                          ? `Due: ${new Date(assignment.due_date).toLocaleString()}`
                          : 'No due date'}
                      </span>
                    </div>

                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                      {assignment.description}
                    </p>

                    {isStudent && isSubmitted && isSafeHttpUrl(assignment.submission_url) && (
                      <div className="mt-3">
                        <a
                          href={assignment.submission_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>View Your Submitted Link</span>
                        </a>
                      </div>
                    )}

                    {isStudent && isGraded && (
                      <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50/70 p-3">
                        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                          Instructor Feedback
                        </p>
                        <p className="mt-1 text-sm text-slate-700">
                          {assignment.feedback || 'No written feedback provided.'}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Role-specific action controls */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {isStudent && (
                      <Button
                        variant={isGraded ? 'secondary' : 'primary'}
                        size="sm"
                        onClick={() => setSubmittingAssignment(assignment)}
                      >
                        {isGraded ? (
                          <>
                            <FileCheck2 className="h-4 w-4 text-emerald-600" />
                            <span>View Grade &amp; Feedback</span>
                          </>
                        ) : (
                          <>
                            <Send className="h-4 w-4" />
                            <span>
                              {isSubmitted
                                ? 'Update Submission'
                                : 'Submit Assignment'}
                            </span>
                          </>
                        )}
                      </Button>
                    )}

                    {isOwner && (
                      <>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => setGradingAssignment(assignment)}
                        >
                          <FileCheck2 className="h-4 w-4" />
                          <span>View Submissions</span>
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setEditingAssignment(assignment);
                            setFormOpen(true);
                          }}
                        >
                          <Edit3 className="h-4 w-4" />
                          <span>Edit</span>
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => setDeletingAssignment(assignment)}
                        >
                          <Trash2 className="h-4 w-4" />
                          <span>Delete</span>
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {isStudent && (
        <SubmissionModal
          assignment={submittingAssignment}
          isOpen={Boolean(submittingAssignment)}
          onClose={() => setSubmittingAssignment(null)}
          onSubmitted={handleStudentSubmitted}
        />
      )}

      {isOwner && (
        <>
          <AssignmentFormModal
            courseId={courseId}
            assignment={editingAssignment}
            isOpen={formOpen}
            onClose={() => {
              setFormOpen(false);
              setEditingAssignment(null);
            }}
            onSaved={handleAssignmentSaved}
          />

          <GradeSubmissionsModal
            assignment={gradingAssignment}
            isOpen={Boolean(gradingAssignment)}
            onClose={() => setGradingAssignment(null)}
          />

          <Modal
            isOpen={Boolean(deletingAssignment)}
            onClose={() => !deleting && setDeletingAssignment(null)}
            title="Delete Assignment"
            size="sm"
            footer={
              <>
                <Button
                  variant="secondary"
                  onClick={() => setDeletingAssignment(null)}
                  disabled={deleting}
                >
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  loading={deleting}
                  onClick={handleConfirmDelete}
                >
                  Delete Assignment
                </Button>
              </>
            }
          >
            <p className="text-sm text-slate-600">
              Are you sure you want to delete{' '}
              <strong className="font-semibold text-slate-900">
                {deletingAssignment?.title}
              </strong>
              ? All student submissions and grades for this assignment will also be
              removed.
            </p>
          </Modal>
        </>
      )}
    </Card>
  );
}

export default AssignmentList;
