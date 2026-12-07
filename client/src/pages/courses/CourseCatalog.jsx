import { BookOpen, Loader2, Search, User, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { COURSE_CATEGORIES } from '../../components/courses/courseConstants';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Badge from '../../components/ui/Badge';
import Card from '../../components/ui/Card';

/**
 * Browseable course catalog with live search and category filtering.
 */
function CourseCatalog() {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Debounce search input to prevent excessive API calls while typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    let isMounted = true;

    const fetchCourses = async () => {
      setLoading(true);
      try {
        const params = {};
        if (debouncedSearch) params.search = debouncedSearch;
        if (selectedCategory && selectedCategory !== 'All') {
          params.category = selectedCategory;
        }

        const response = await api.get('/courses', { params });
        if (isMounted) {
          setCourses(response.data.data.courses || []);
        }
      } catch (err) {
        if (isMounted) {
          toast.error(err.response?.data?.message || 'Failed to load courses');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchCourses();
    return () => {
      isMounted = false;
    };
  }, [debouncedSearch, selectedCategory]);

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Course Catalog</h1>
        <p className="mt-1 text-sm text-slate-600">
          Explore available courses, filter by category, and enroll to start learning.
        </p>
      </div>

      {/* Search & Category Filter Bar */}
      <Card className="mb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search courses by title or description..."
              aria-label="Search courses"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
            />
          </div>

          <div className="sm:w-56">
            <select
              value={selectedCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
              aria-label="Filter by category"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
            >
              <option value="All">All Categories</option>
              {COURSE_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-600">
          <Loader2 className="mr-2 h-6 w-6 animate-spin text-indigo-600" />
          <span>Loading courses...</span>
        </div>
      ) : courses.length === 0 ? (
        <Card className="py-12 text-center">
          <BookOpen className="mx-auto mb-3 h-10 w-10 text-slate-400" />
          <h2 className="text-lg font-semibold text-slate-900">No courses found</h2>
          <p className="mt-1 text-sm text-slate-600">
            Try adjusting your search query or selecting a different category.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <Card
              key={course.id}
              className="flex flex-col justify-between transition-shadow hover:shadow-md cursor-pointer"
            >
              <button
                type="button"
                onClick={() => navigate(`/courses/${course.id}`)}
                className="flex h-full flex-col justify-between text-left cursor-pointer"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <Badge variant="primary">{course.category}</Badge>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                      <Users className="h-3.5 w-3.5" />
                      {course.enrolled_count ?? 0} enrolled
                    </span>
                  </div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    {course.title}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm text-slate-600">
                    {course.description}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                    <User className="h-3.5 w-3.5 text-slate-400" />
                    {course.instructor_name}
                  </span>
                  <span className="font-semibold text-indigo-600">
                    View Details →
                  </span>
                </div>
              </button>
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

export default CourseCatalog;
