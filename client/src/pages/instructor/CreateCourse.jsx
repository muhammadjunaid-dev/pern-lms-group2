import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { COURSE_CATEGORIES } from '../../components/courses/courseConstants';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';

/**
 * Instructor course creation form submitting to POST /api/courses.
 */
function CreateCourse() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    category: COURSE_CATEGORIES[0],
    description: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.title.trim()) nextErrors.title = 'Course title is required';
    if (!formData.category.trim()) nextErrors.category = 'Category is required';
    if (!formData.description.trim()) {
      nextErrors.description = 'Course description is required';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await api.post('/courses', {
        title: formData.title.trim(),
        category: formData.category.trim(),
        description: formData.description.trim(),
      });
      toast.success('Course created successfully!');
      navigate('/instructor/courses', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create course');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/instructor/courses')}
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Manage Courses</span>
        </Button>
      </div>

      <div className="mx-auto max-w-2xl">
        <Card
          title="Create a New Course"
          subtitle="Publish a course so students can discover and enroll in it."
        >
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <Input
              label="Course Title"
              name="title"
              placeholder="e.g., Web Engineering with PERN Stack"
              value={formData.title}
              onChange={handleChange}
              error={errors.title}
              required
            />

            <div>
              <label
                htmlFor="category"
                className="mb-1.5 block text-sm font-medium text-slate-900"
              >
                Category
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
              >
                {COURSE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.category}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="description"
                className="mb-1.5 block text-sm font-medium text-slate-900"
              >
                Course Description
              </label>
              <textarea
                id="description"
                name="description"
                rows={5}
                value={formData.description}
                onChange={handleChange}
                placeholder="Provide an overview of the topics, objectives, and prerequisites..."
                className={`w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                  errors.description
                    ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-300 focus:border-indigo-600 focus:ring-indigo-600/20'
                }`}
              />
              {errors.description && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.description}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                variant="secondary"
                onClick={() => navigate('/instructor/courses')}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={submitting}>
                Publish Course
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  );
}

export default CreateCourse;
