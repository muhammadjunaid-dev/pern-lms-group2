import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Edit3,
  Loader2,
  User,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../api/axios';
import CourseEditModal from '../../components/courses/CourseEditModal';
import CourseStudentsModal from '../../components/courses/CourseStudentsModal';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { useAuth } from '../../context/AuthContext';

/**
 * Detailed course view with student enrollment and instructor owner quick actions.
 */
function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [studentsModalOpen, setStudentsModalOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchCourse = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/courses/${id}`);
        if (isMounted) {
          setCourse(response.data.data.course);
        }
      } catch (err) {
        if (isMounted) {
          toast.error(err.response?.data?.message || 'Failed to load course details');
          setCourse(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchCourse();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleEnroll = async () => {
    if (!course) return;

    setEnrolling(true);
    try {
      await api.post('/enrollments', { course_id: course.id });
      toast.success('Enrolled in course successfully!');
      setCourse((prev) => ({
        ...prev,
        is_enrolled: true,
        enrolled_count: (prev?.enrolled_count ?? 0) + 1,
      }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to enroll in course');
    } finally {
      setEnrolling(false);
    }
  };

  const isCourseOwner =
    user?.role === 'instructor' && course && user?.id === course.instructor_id;

  return (
    <DashboardLayout>
      <div className="mb-4">
        <Button variant="ghost" size="sm" onClick={() => navigate('/courses')}>
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Catalog</span>
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-600">
          <Loader2 className="mr-2 h-6 w-6 animate-spin text-indigo-600" />
          <span>Loading course...</span>
        </div>
      ) : !course ? (
        <Card className="py-12 text-center">
          <h2 className="text-lg font-semibold text-slate-900">Course not found</h2>
          <p className="mt-1 text-sm text-slate-600">
            The course you requested does not exist or could not be loaded.
          </p>
          <div className="mt-4">
            <Button variant="primary" onClick={() => navigate('/courses')}>
              Browse Courses
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-6">
          <Card>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <Badge variant="primary">{course.category}</Badge>
                <h1 className="mt-3 text-2xl font-bold text-slate-900">
                  {course.title}
                </h1>
                <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <User className="h-4 w-4 text-slate-400" />
                    Instructor:{' '}
                    <strong className="font-medium text-slate-900">
                      {course.instructor_name}
                    </strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-slate-400" />
                    {course.enrolled_count ?? 0} students enrolled
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    Created {new Date(course.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* Role-specific action controls */}
              <div className="flex flex-wrap items-center gap-2">
                {user?.role === 'student' &&
                  (course.is_enrolled ? (
                    <Badge variant="success" className="gap-1.5 px-3 py-1.5 text-sm">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Enrolled</span>
                    </Badge>
                  ) : (
                    <Button
                      variant="primary"
                      loading={enrolling}
                      onClick={handleEnroll}
                    >
                      Enroll Now
                    </Button>
                  ))}

                {isCourseOwner && (
                  <>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setEditModalOpen(true)}
                    >
                      <Edit3 className="h-4 w-4" />
                      <span>Edit Course</span>
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setStudentsModalOpen(true)}
                    >
                      <Users className="h-4 w-4" />
                      <span>View Students</span>
                    </Button>
                  </>
                )}
              </div>
            </div>

            <div className="mt-6 border-t border-slate-200 pt-5">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                Course Description
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {course.description}
              </p>
            </div>
          </Card>

          {/* Placeholder section for Phase 2.4 & Phase 3 */}
          <Card
            title="Course Lessons & Assignments"
            subtitle="Interactive lessons, resources, and coursework modules will appear here."
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <BookOpen className="h-4 w-4 text-indigo-600" />
                  <span>Lessons &amp; Resources</span>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  Ordered course lessons and completion tracking will be wired in the next milestone.
                </p>
              </div>
              <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <ClipboardList className="h-4 w-4 text-indigo-600" />
                  <span>Assignments &amp; Grading</span>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  Course assignments, student submissions, and instructor grading will be wired in Phase 3.
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {isCourseOwner && (
        <>
          <CourseEditModal
            course={course}
            isOpen={editModalOpen}
            onClose={() => setEditModalOpen(false)}
            onUpdated={(updatedCourse) =>
              setCourse((prev) => ({ ...prev, ...updatedCourse }))
            }
          />
          <CourseStudentsModal
            course={course}
            isOpen={studentsModalOpen}
            onClose={() => setStudentsModalOpen(false)}
          />
        </>
      )}
    </DashboardLayout>
  );
}

export default CourseDetail;
