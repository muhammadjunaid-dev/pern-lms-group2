import {
  BookOpen,
  Edit3,
  Loader2,
  PlusCircle,
  Trash2,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import CourseEditModal from '../../components/courses/CourseEditModal';
import CourseStudentsModal from '../../components/courses/CourseStudentsModal';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Modal from '../../components/ui/Modal';

/**
 * Instructor course management page: view created courses, inspect students, edit, and delete.
 */
function ManageCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editingCourse, setEditingCourse] = useState(null);
  const [studentsCourse, setStudentsCourse] = useState(null);
  const [deletingCourse, setDeletingCourse] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchInstructorCourses = async () => {
      setLoading(true);
      try {
        const response = await api.get('/courses/instructor/my-courses');
        if (isMounted) {
          setCourses(response.data.data.courses || []);
        }
      } catch (err) {
        if (isMounted) {
          toast.error(err.response?.data?.message || 'Failed to load your courses');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchInstructorCourses();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleConfirmDelete = async () => {
    if (!deletingCourse) return;

    setDeleting(true);
    try {
      await api.delete(`/courses/${deletingCourse.id}`);
      toast.success('Course deleted successfully');
      setCourses((prev) => prev.filter((item) => item.id !== deletingCourse.id));
      setDeletingCourse(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete course');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manage Courses</h1>
          <p className="mt-1 text-sm text-slate-600">
            Update course details, inspect enrolled students, or create a new course.
          </p>
        </div>

        <Link to="/instructor/courses/new">
          <Button variant="primary">
            <PlusCircle className="h-4 w-4" />
            <span>Create Course</span>
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-600">
          <Loader2 className="mr-2 h-6 w-6 animate-spin text-indigo-600" />
          <span>Loading your courses...</span>
        </div>
      ) : courses.length === 0 ? (
        <Card className="py-12 text-center">
          <BookOpen className="mx-auto mb-3 h-10 w-10 text-slate-400" />
          <h2 className="text-lg font-semibold text-slate-900">
            You haven&apos;t created any courses yet
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Publish your first course to start enrolling students.
          </p>
          <div className="mt-5">
            <Link to="/instructor/courses/new">
              <Button variant="primary">
                <PlusCircle className="h-4 w-4" />
                <span>Create Your First Course</span>
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {courses.map((course) => (
            <Card key={course.id}>
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Badge variant="primary">{course.category}</Badge>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                      <Users className="h-3.5 w-3.5 text-slate-400" />
                      {course.enrolled_count ?? 0} enrolled
                    </span>
                  </div>
                  <Link
                    to={`/courses/${course.id}`}
                    className="mt-2 block text-lg font-semibold text-slate-900 hover:text-indigo-600"
                  >
                    {course.title}
                  </Link>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                    {course.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setStudentsCourse(course)}
                  >
                    <Users className="h-4 w-4" />
                    <span>View Students</span>
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setEditingCourse(course)}
                  >
                    <Edit3 className="h-4 w-4" />
                    <span>Edit</span>
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setDeletingCourse(course)}
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Delete</span>
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <CourseEditModal
        course={editingCourse}
        isOpen={Boolean(editingCourse)}
        onClose={() => setEditingCourse(null)}
        onUpdated={(updatedCourse) =>
          setCourses((prev) =>
            prev.map((item) =>
              item.id === updatedCourse.id ? { ...item, ...updatedCourse } : item
            )
          )
        }
      />

      <CourseStudentsModal
        course={studentsCourse}
        isOpen={Boolean(studentsCourse)}
        onClose={() => setStudentsCourse(null)}
      />

      <Modal
        isOpen={Boolean(deletingCourse)}
        onClose={() => !deleting && setDeletingCourse(null)}
        title="Delete Course"
        size="sm"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setDeletingCourse(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              loading={deleting}
              onClick={handleConfirmDelete}
            >
              Delete Course
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          Are you sure you want to delete{' '}
          <strong className="font-semibold text-slate-900">
            {deletingCourse?.title}
          </strong>
          ? All enrollments for this course will also be removed.
        </p>
      </Modal>
    </DashboardLayout>
  );
}

export default ManageCourses;
