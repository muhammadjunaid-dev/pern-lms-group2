import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import { COURSE_CATEGORIES } from './courseConstants';

function CourseEditForm({ course, onClose, onUpdated }) {
  const [formData, setFormData] = useState({
    title: course.title || '',
    category: course.category || COURSE_CATEGORIES[0],
    description: course.description || '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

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
    if (!formData.description.trim()) nextErrors.description = 'Description is required';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const response = await api.put(`/courses/${course.id}`, {
        title: formData.title.trim(),
        category: formData.category.trim(),
        description: formData.description.trim(),
      });
      toast.success('Course updated successfully');
      onUpdated?.(response.data.data.course);
      onClose?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update course');
    } finally {
      setSaving(false);
    }
  };

  const categoryOptions = COURSE_CATEGORIES.includes(formData.category)
    ? COURSE_CATEGORIES
    : [formData.category, ...COURSE_CATEGORIES].filter(Boolean);

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Input
        label="Course Title"
        name="title"
        value={formData.title}
        onChange={handleChange}
        error={errors.title}
        placeholder="e.g., Full-Stack PERN Engineering"
        required
      />

      <div>
        <label
          htmlFor="edit-category"
          className="mb-1.5 block text-sm font-medium text-slate-900"
        >
          Category
        </label>
        <select
          id="edit-category"
          name="category"
          value={formData.category}
          onChange={handleChange}
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
        >
          {categoryOptions.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        {errors.category && (
          <p className="mt-1 text-xs font-medium text-rose-600">{errors.category}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="edit-description"
          className="mb-1.5 block text-sm font-medium text-slate-900"
        >
          Description
        </label>
        <textarea
          id="edit-description"
          name="description"
          rows={4}
          value={formData.description}
          onChange={handleChange}
          placeholder="Describe what students will learn in this course..."
          className={`w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
            errors.description
              ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
              : 'border-slate-300 focus:border-indigo-600 focus:ring-indigo-600/20'
          }`}
        />
        {errors.description && (
          <p className="mt-1 text-xs font-medium text-rose-600">{errors.description}</p>
        )}
      </div>

      <div className="pt-2 flex items-center justify-end gap-3">
        <Button variant="secondary" onClick={onClose} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" loading={saving}>
          Save Changes
        </Button>
      </div>
    </form>
  );
}

/**
 * Shared modal form for instructors to edit an existing course via PUT /api/courses/:id.
 */
function CourseEditModal({ course, isOpen, onClose, onUpdated }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Course">
      {isOpen && course && (
        <CourseEditForm
          key={course.id}
          course={course}
          onClose={onClose}
          onUpdated={onUpdated}
        />
      )}
    </Modal>
  );
}

export default CourseEditModal;
