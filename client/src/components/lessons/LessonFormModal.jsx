import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';

const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

function LessonForm({ courseId, lesson, onClose, onSaved }) {
  const isEditing = Boolean(lesson);

  const [formData, setFormData] = useState({
    title: lesson?.title || '',
    content: lesson?.content || '',
    resource_url: lesson?.resource_url || '',
    order_index:
      lesson?.order_index !== undefined && lesson?.order_index !== null
        ? String(lesson.order_index)
        : '',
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
    if (!formData.title.trim()) {
      nextErrors.title = 'Lesson title is required';
    }
    if (!formData.content.trim()) {
      nextErrors.content = 'Lesson content is required';
    }
    if (formData.resource_url.trim() && !isValidHttpUrl(formData.resource_url.trim())) {
      nextErrors.resource_url = 'Resource URL must start with http:// or https://';
    }
    if (formData.order_index !== '') {
      const parsedOrder = Number(formData.order_index);
      if (!Number.isInteger(parsedOrder) || parsedOrder < 0) {
        nextErrors.order_index = 'Order index must be 0 or a positive whole number';
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      title: formData.title.trim(),
      content: formData.content.trim(),
      resource_url: formData.resource_url.trim() || null,
    };

    if (formData.order_index !== '') {
      payload.order_index = Number(formData.order_index);
    }

    setSaving(true);
    try {
      const response = isEditing
        ? await api.put(`/lessons/${lesson.id}`, payload)
        : await api.post(`/courses/${courseId}/lessons`, payload);

      toast.success(
        isEditing ? 'Lesson updated successfully' : 'Lesson added successfully'
      );
      onSaved?.(response.data.data.lesson, isEditing);
      onClose?.();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          (isEditing ? 'Failed to update lesson' : 'Failed to create lesson')
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Input
        label="Lesson Title"
        name="title"
        placeholder="e.g., Introduction to PostgreSQL Joins"
        value={formData.title}
        onChange={handleChange}
        error={errors.title}
        required
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Order Index (Optional)"
          name="order_index"
          type="number"
          min="0"
          placeholder="Auto (append at end)"
          value={formData.order_index}
          onChange={handleChange}
          error={errors.order_index}
          helperText={!isEditing ? 'Leave blank to place after existing lessons' : undefined}
        />

        <Input
          label="Resource URL (Optional)"
          name="resource_url"
          type="url"
          placeholder="https://example.com/slides.pdf"
          value={formData.resource_url}
          onChange={handleChange}
          error={errors.resource_url}
        />
      </div>

      <div>
        <label
          htmlFor="lesson-content"
          className="mb-1.5 block text-sm font-medium text-slate-900"
        >
          Lesson Content
        </label>
        <textarea
          id="lesson-content"
          name="content"
          rows={6}
          value={formData.content}
          onChange={handleChange}
          placeholder="Write the lesson notes, key concepts, or instructions..."
          className={`w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
            errors.content
              ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
              : 'border-slate-300 focus:border-indigo-600 focus:ring-indigo-600/20'
          }`}
        />
        {errors.content && (
          <p className="mt-1 text-xs font-medium text-rose-600">{errors.content}</p>
        )}
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <Button variant="secondary" onClick={onClose} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" loading={saving}>
          {isEditing ? 'Save Changes' : 'Add Lesson'}
        </Button>
      </div>
    </form>
  );
}

/**
 * Reusable modal for Instructors to create or edit a course lesson.
 */
function LessonFormModal({ courseId, lesson, isOpen, onClose, onSaved }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={lesson ? 'Edit Lesson' : 'Add New Lesson'}
      size="lg"
    >
      {isOpen && (
        <LessonForm
          key={lesson?.id || 'new'}
          courseId={courseId}
          lesson={lesson}
          onClose={onClose}
          onSaved={onSaved}
        />
      )}
    </Modal>
  );
}

export default LessonFormModal;
