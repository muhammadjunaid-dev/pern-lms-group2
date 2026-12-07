import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Edit3,
  ExternalLink,
  Loader2,
  Lock,
  PlusCircle,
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
import LessonFormModal from './LessonFormModal';

const isSafeExternalUrl = (url) => {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const sortLessons = (list) =>
  [...list].sort((a, b) => a.order_index - b.order_index || a.id - b.id);

/**
 * Displays course lessons with student progress tracking or instructor CRUD controls.
 */
function LessonList({ courseId, isOwner, isEnrolled, onEnroll, enrolling = false }) {
  const { user } = useAuth();
  const isStudent = user?.role === 'student';
  const canAccessLessons = isOwner || (isStudent && isEnrolled);

  const [lessons, setLessons] = useState([]);
  const [progress, setProgress] = useState({
    total_lessons: 0,
    completed_lessons: 0,
    completion_percentage: 0,
  });
  const [loading, setLoading] = useState(false);
  const [expandedIds, setExpandedIds] = useState({});
  const [togglingId, setTogglingId] = useState(null);

  // Instructor modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState(null);
  const [deletingLesson, setDeletingLesson] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!canAccessLessons || !courseId) return undefined;

    let isMounted = true;
    const fetchLessons = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/courses/${courseId}/lessons`);
        if (!isMounted) return;

        const fetchedLessons = response.data.data.lessons || [];
        setLessons(fetchedLessons);

        if (response.data.data.progress) {
          setProgress(response.data.data.progress);
        }

        // Expand the first lesson by default so content is immediately readable
        if (fetchedLessons.length > 0) {
          setExpandedIds({ [fetchedLessons[0].id]: true });
        }
      } catch (err) {
        if (isMounted) {
          toast.error(err.response?.data?.message || 'Failed to load lessons');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchLessons();
    return () => {
      isMounted = false;
    };
  }, [courseId, canAccessLessons]);

  const toggleExpand = (lessonId) => {
    setExpandedIds((prev) => ({
      ...prev,
      [lessonId]: !prev[lessonId],
    }));
  };

  const handleToggleComplete = async (lesson) => {
    setTogglingId(lesson.id);
    try {
      const response = await api.post(`/lessons/${lesson.id}/complete`);
      const data = response.data.data;

      setLessons((prev) =>
        prev.map((item) =>
          item.id === lesson.id
            ? {
                ...item,
                is_completed: data.is_completed,
                completed_at: data.completed_at,
              }
            : item
        )
      );

      setProgress({
        total_lessons: data.total_lessons,
        completed_lessons: data.completed_lessons,
        completion_percentage: data.completion_percentage,
      });

      toast.success(response.data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update lesson progress');
    } finally {
      setTogglingId(null);
    }
  };

  const handleLessonSaved = (savedLesson, isEdit) => {
    setLessons((prev) => {
      const updated = isEdit
        ? prev.map((item) => (item.id === savedLesson.id ? { ...item, ...savedLesson } : item))
        : [...prev, savedLesson];
      return sortLessons(updated);
    });
    setExpandedIds((prev) => ({ ...prev, [savedLesson.id]: true }));
  };

  const handleConfirmDelete = async () => {
    if (!deletingLesson) return;

    setDeleting(true);
    try {
      await api.delete(`/lessons/${deletingLesson.id}`);
      toast.success('Lesson deleted successfully');
      setLessons((prev) => prev.filter((item) => item.id !== deletingLesson.id));
      setDeletingLesson(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete lesson');
    } finally {
      setDeleting(false);
    }
  };

  // Locked state for unenrolled students or non-owner instructors
  if (!canAccessLessons) {
    return (
      <Card
        title="Course Lessons"
        subtitle="Structured modules and learning resources for this course."
      >
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-slate-200 text-slate-600">
            <Lock className="h-5 w-5" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">
            Lessons are locked
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
            {isStudent
              ? 'Enroll in this course to unlock all lessons, downloadable resources, and progress tracking.'
              : 'Only the course instructor or enrolled students can view these lessons.'}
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
      title="Course Lessons"
      subtitle={
        isOwner
          ? 'Add, reorder, edit, or remove lessons for your students.'
          : 'Read each lesson, explore resources, and mark lessons complete as you progress.'
      }
      headerAction={
        isOwner && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              setEditingLesson(null);
              setFormOpen(true);
            }}
          >
            <PlusCircle className="h-4 w-4" />
            <span>Add Lesson</span>
          </Button>
        )
      }
    >
      {/* Student Course Progress Bar */}
      {isStudent && !loading && (
        <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-slate-900">
                Course Progress
              </span>
              <span className="text-xs font-medium text-slate-600">
                ({progress.completed_lessons} / {progress.total_lessons} lessons completed)
              </span>
            </div>
            <Badge
              variant={progress.completion_percentage === 100 ? 'success' : 'primary'}
            >
              {progress.completion_percentage}% Complete
            </Badge>
          </div>
          <progress
            value={progress.completion_percentage}
            max={100}
            aria-label="Course completion progress"
            className="h-2.5 w-full overflow-hidden rounded-full appearance-none [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-slate-200 [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-emerald-600 [&::-webkit-progress-value]:transition-all [&::-moz-progress-bar]:bg-emerald-600"
          />
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-10 text-slate-600">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" />
          <span>Loading lessons...</span>
        </div>
      ) : lessons.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 py-10 text-center">
          <BookOpen className="mx-auto mb-2 h-8 w-8 text-slate-400" />
          <p className="text-sm font-semibold text-slate-900">No lessons added yet</p>
          <p className="mt-1 text-xs text-slate-600">
            {isOwner
              ? 'Click "Add Lesson" above to publish the first module.'
              : 'Your instructor has not published any lessons for this course yet.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {lessons.map((lesson) => {
            const isExpanded = Boolean(expandedIds[lesson.id]);
            const isCompleted = Boolean(lesson.is_completed);
            const hasSafeResource = isSafeExternalUrl(lesson.resource_url);

            return (
              <div
                key={lesson.id}
                className="rounded-xl border border-slate-200 bg-white transition-colors"
              >
                <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={() => toggleExpand(lesson.id)}
                    className="flex flex-1 items-center gap-3 text-left cursor-pointer"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-700">
                      {lesson.order_index}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-slate-900">
                          {lesson.title}
                        </h3>
                        {isStudent && isCompleted && (
                          <Badge variant="success">Completed</Badge>
                        )}
                      </div>
                    </div>
                    <span className="text-slate-400">
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </span>
                  </button>

                  {/* Action Controls */}
                  <div className="flex flex-wrap items-center gap-2">
                    {isStudent && (
                      <Button
                        variant={isCompleted ? 'secondary' : 'primary'}
                        size="sm"
                        loading={togglingId === lesson.id}
                        onClick={() => handleToggleComplete(lesson)}
                      >
                        {isCompleted ? (
                          <>
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                            <span>Completed</span>
                          </>
                        ) : (
                          <>
                            <Circle className="h-4 w-4" />
                            <span>Mark as Complete</span>
                          </>
                        )}
                      </Button>
                    )}

                    {isOwner && (
                      <>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setEditingLesson(lesson);
                            setFormOpen(true);
                          }}
                        >
                          <Edit3 className="h-4 w-4" />
                          <span>Edit</span>
                        </Button>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => setDeletingLesson(lesson)}
                        >
                          <Trash2 className="h-4 w-4" />
                          <span>Delete</span>
                        </Button>
                      </>
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-4">
                    <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                      {lesson.content}
                    </p>

                    {hasSafeResource && (
                      <div className="mt-4 pt-3 border-t border-slate-200/70">
                        <a
                          href={lesson.resource_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700"
                        >
                          <ExternalLink className="h-4 w-4" />
                          <span>Open Lesson Resource</span>
                        </a>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {isOwner && (
        <>
          <LessonFormModal
            courseId={courseId}
            lesson={editingLesson}
            isOpen={formOpen}
            onClose={() => {
              setFormOpen(false);
              setEditingLesson(null);
            }}
            onSaved={handleLessonSaved}
          />

          <Modal
            isOpen={Boolean(deletingLesson)}
            onClose={() => !deleting && setDeletingLesson(null)}
            title="Delete Lesson"
            size="sm"
            footer={
              <>
                <Button
                  variant="secondary"
                  onClick={() => setDeletingLesson(null)}
                  disabled={deleting}
                >
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  loading={deleting}
                  onClick={handleConfirmDelete}
                >
                  Delete Lesson
                </Button>
              </>
            }
          >
            <p className="text-sm text-slate-600">
              Are you sure you want to delete{' '}
              <strong className="font-semibold text-slate-900">
                {deletingLesson?.title}
              </strong>
              ? Student progress for this lesson will also be removed.
            </p>
          </Modal>
        </>
      )}
    </Card>
  );
}

export default LessonList;
