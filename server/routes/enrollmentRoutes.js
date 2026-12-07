const express = require('express');
const { body, param } = require('express-validator');
const {
  enrollInCourse,
  getMyEnrollments,
  getCourseStudents,
} = require('../controllers/enrollmentController');
const { verifyToken, authorizeRole } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.post(
  '/',
  verifyToken,
  authorizeRole('student'),
  [body('course_id').isInt({ min: 1 }).withMessage('Valid course_id is required')],
  validateRequest,
  enrollInCourse
);

router.get(
  '/my-courses',
  verifyToken,
  authorizeRole('student'),
  getMyEnrollments
);

router.get(
  '/course/:courseId/students',
  verifyToken,
  authorizeRole('instructor'),
  [param('courseId').isInt({ min: 1 }).withMessage('Valid courseId is required')],
  validateRequest,
  getCourseStudents
);

module.exports = router;
