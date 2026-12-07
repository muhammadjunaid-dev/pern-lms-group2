import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';

const formatForDateTimeLocal = (isoValue) => {
  if (!isoValue) return '';
  const date = new Date(isoValue);
  if (Number.isNaN(date.getTime())) return '';
  const offsetMs = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
};

function AssignmentForm({ courseId, assignment, onClose, onSaved }) {
  const isEditing = Boolean(assignment);

  const [formData, setFormData] = useState({
    title: assignment?.title || '',
    description: assignment?.description || '',
    due_date: formatForDateTimeLocal(assignment?.due_date),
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
      nextErrors.title = 'Assignment title is required';
    }
    if (!formData.description.trim()) {
      nextErrors.description = 'Assignment description is required';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      due_date: formData.due_date
        ? new Date(formData.due_date).toISOString()
        : null,
    };

    setSaving(true);
    try {
      const response = isEditing
        ? await api.put(`/assignments/${assignment.id}`, payload)
        : await api.post(`/courses/${courseId}/assignments`, payload);

      toast.success(
        isEditing
          ? 'Assignment updated successfully'
          : 'Assignment created successfully'
      );
      onSaved?.(response.data.data.assignment, isEditing);
      onClose?.();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          (isEditing ? 'Failed to update assignment' : 'Failed to create assignment')
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Input
        label="Assignment Title"
        name="title"
        placeholder="e.g., Build a REST API with Express & PostgreSQL"
        value={formData.title}
        onChange={handleChange}
        error={errors.title}
        required
      />

      <Input
        label="Due Date & Time (Optional)"
        name="due_date"
        type="datetime-local"
        value={formData.due_date}
        onChange={handleChange}
        helperText="Leave blank if this assignment has no deadline"
      />

      <div>
        <label
          htmlFor="assignment-description"
          className="mb-1.5 block text-sm font-medium text-slate-900"
        >
          Instructions / Description
        </label>
        <textarea
          id="assignment-description"
          name="description"
          rows={5}
          value={formData.description}
          onChange={handleChange}
          placeholder="Describe the deliverables, submission guidelines, and grading criteria..."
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
        <Button variant="secondary" onClick={onClose} disabled={saving}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" loading={saving}>
          {isEditing ? 'Save Changes' : 'Create Assignment'}
        </Button>
      </div>
    </form>
  );
}

/**
 * Reusable modal for Instructors to create or edit a course assignment.
 */
function AssignmentFormModal({ courseId, assignment, isOpen, onClose, onSaved }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={assignment ? 'Edit Assignment' : 'Create New Assignment'}
      size="lg"
    >
      {isOpen && (
        <AssignmentForm
          key={assignment?.id || 'new'}
          courseId={courseId}
          assignment={assignment}
          onClose={onClose}
          onSaved={onSaved}
        />
      )}
    </Modal>
  );
}

export default AssignmentFormModal;
