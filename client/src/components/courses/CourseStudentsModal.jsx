import { Loader2, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import { maskEmail } from './courseConstants';

/**
 * Displays enrolled students for a course owned by the authenticated instructor.
 */
function CourseStudentsModal({ course, isOpen, onClose }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen || !course?.id) return undefined;

    let isMounted = true;
    const fetchStudents = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/enrollments/course/${course.id}/students`);
        if (isMounted) {
          setStudents(response.data.data.students || []);
        }
      } catch (err) {
        if (isMounted) {
          toast.error(err.response?.data?.message || 'Failed to load enrolled students');
          setStudents([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchStudents();
    return () => {
      isMounted = false;
    };
  }, [isOpen, course?.id]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Enrolled Students${course?.title ? ` — ${course.title}` : ''}`}
      size="lg"
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      }
    >
      {loading ? (
        <div className="flex items-center justify-center py-8 text-slate-600">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" />
          <span>Loading students...</span>
        </div>
      ) : students.length === 0 ? (
        <div className="py-8 text-center text-slate-600">
          <Users className="mx-auto mb-2 h-8 w-8 text-slate-400" />
          <p className="font-medium text-slate-900">No students enrolled yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Students who enroll in this course will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                <th className="py-2.5 pr-4">Name</th>
                <th className="py-2.5 pr-4">Email</th>
                <th className="py-2.5">Enrolled On</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((student) => (
                <tr key={student.id}>
                  <td className="py-2.5 pr-4 font-medium text-slate-900">
                    {student.name}
                  </td>
                  <td className="py-2.5 pr-4 text-slate-600">
                    {maskEmail(student.email)}
                  </td>
                  <td className="py-2.5 text-slate-600">
                    {new Date(student.enrolled_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Modal>
  );
}

export default CourseStudentsModal;
