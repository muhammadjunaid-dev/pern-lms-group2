import {
  ArrowRight,
  BookOpen,
  FolderKanban,
  GraduationCap,
  Loader2,
  PlusCircle,
  User,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import DashboardLayout from '../components/layout/DashboardLayout';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { useAuth } from '../context/AuthContext';

/**
 * Role-aware dashboard summarizing student enrollments or instructor courses.
 */
function Dashboard() {
  const { user } = useAuth();
  const isInstructor = user?.role === 'instructor';

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        if (isInstructor) {
          const response = await api.get('/courses/instructor/my-courses');
          if (isMounted) {
            setItems(response.data.data.courses || []);
          }
        } else {
          const response = await api.get('/enrollments/my-courses');
          if (isMounted) {
            setItems(response.data.data.enrollments || []);
          }
        }
      } catch (err) {
        if (isMounted) {
          toast.error(err.response?.data?.message || 'Failed to load dashboard data');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDashboardData();
    return () => {
      isMounted = false;
    };
  }, [isInstructor]);

  const totalStudents = isInstructor
    ? items.reduce((sum, course) => sum + (course.enrolled_count || 0), 0)
    : 0;

  return (
    <DashboardLayout>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-slate-900">
              Welcome back, {user?.name}
            </h1>
            <Badge
              variant={isInstructor ? 'primary' : 'success'}
              className="capitalize"
            >
              {user?.role}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            {isInstructor
              ? 'Monitor your published courses and total student enrollments.'
              : 'Track your enrolled courses and jump straight back into learning.'}
          </p>
        </div>

        {isInstructor ? (
          <div className="flex flex-wrap gap-2">
            <Link to="/instructor/courses">
              <Button variant="secondary" size="sm">
                <FolderKanban className="h-4 w-4" />
                <span>Manage Courses</span>
              </Button>
            </Link>
            <Link to="/instructor/courses/new">
              <Button variant="primary" size="sm">
                <PlusCircle className="h-4 w-4" />
                <span>Create Course</span>
              </Button>
            </Link>
          </div>
        ) : (
          <Link to="/courses">
            <Button variant="primary" size="sm">
              <BookOpen className="h-4 w-4" />
              <span>Browse Courses</span>
            </Button>
          </Link>
        )}
      </div>

      {/* Summary Stats */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {isInstructor ? 'Published Courses' : 'Enrolled Courses'}
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {loading ? '—' : items.length}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <BookOpen className="h-5 w-5" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {isInstructor ? 'Total Enrolled Students' : 'Account Role'}
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900 capitalize">
                {isInstructor ? (loading ? '—' : totalStudents) : user?.role}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              {isInstructor ? (
                <Users className="h-5 w-5" />
              ) : (
                <GraduationCap className="h-5 w-5" />
              )}
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Quick Action
              </p>
              <Link
                to={isInstructor ? '/instructor/courses/new' : '/courses'}
                className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
              >
                <span>
                  {isInstructor ? 'Create a new course' : 'Explore course catalog'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              {isInstructor ? (
                <PlusCircle className="h-5 w-5" />
              ) : (
                <GraduationCap className="h-5 w-5" />
              )}
            </div>
          </div>
        </Card>
      </div>

      {/* Role-Specific Course Section */}
      {loading ? (
        <div className="flex items-center justify-center py-12 text-slate-600">
          <Loader2 className="mr-2 h-6 w-6 animate-spin text-indigo-600" />
          <span>Loading dashboard...</span>
        </div>
      ) : isInstructor ? (
        <Card
          title="Your Courses"
          subtitle="Recent courses you have created."
          headerAction={
            <Link
              to="/instructor/courses"
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Manage all →
            </Link>
          }
        >
          {items.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-600">
                You haven&apos;t created any courses yet.
              </p>
              <div className="mt-4">
                <Link to="/instructor/courses/new">
                  <Button variant="primary" size="sm">
                    <PlusCircle className="h-4 w-4" />
                    <span>Create Course</span>
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {items.map((course) => (
                <div
                  key={course.id}
                  className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="primary">{course.category}</Badge>
                      <span className="text-xs text-slate-500">
                        {course.enrolled_count ?? 0} students
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-base font-semibold text-slate-900">
                      {course.title}
                    </h3>
                  </div>
                  <Link to={`/courses/${course.id}`}>
                    <Button variant="secondary" size="sm">
                      Open Course
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Card>
      ) : items.length === 0 ? (
        <Card className="py-12 text-center">
          <BookOpen className="mx-auto mb-3 h-10 w-10 text-slate-400" />
          <h2 className="text-lg font-semibold text-slate-900">
            No enrolled courses yet
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Browse the course catalog to enroll in your first course.
          </p>
          <div className="mt-5">
            <Link to="/courses">
              <Button variant="primary">
                <BookOpen className="h-4 w-4" />
                <span>Browse Course Catalog</span>
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div>
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            My Enrolled Courses
          </h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {items.map((course) => (
              <Card key={course.id} className="flex flex-col justify-between">
                <div>
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <Badge variant="primary">{course.category}</Badge>
                    <Badge variant="success">Enrolled</Badge>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">
                    {course.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
                    {course.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <User className="h-3.5 w-3.5 text-slate-400" />
                    {course.instructor_name}
                  </span>
                  <Link to={`/courses/${course.id}`}>
                    <Button variant="secondary" size="sm">
                      Open Course
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default Dashboard;
