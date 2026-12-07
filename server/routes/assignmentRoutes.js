const express = require('express');
const { body, param } = require('express-validator');
const {
  getCourseAssignments,
  createAssignment,
  updateAssignment,
  deleteAssignment,
} = require('../controllers/assignmentController');
const {
  submitAssignment,
  getAssignmentSubmissions,
  gradeSubmission,
} = require('../controllers/submissionController');
const { verifyToken, authorizeRole } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

const courseIdValidation = [
  param('courseId').isInt({ min: 1 }).withMessage('Valid courseId is required'),
];

const resourceIdValidation = [
  param('id').isInt({ min: 1 }).withMessage('Valid ID is required'),
];

const createAssignmentValidation = [
  ...courseIdValidation,
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Assignment title is required')
    .isLength({ max: 200 })
    .withMessage('Assignment title must be at most 200 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Assignment description is required'),
  body('due_date')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('due_date must be a valid ISO-8601 date'),
];

const updateAssignmentValidation = [
  ...resourceIdValidation,
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Assignment title cannot be empty')
    .isLength({ max: 200 })
    .withMessage('Assignment title must be at most 200 characters'),
  body('description')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Assignment description cannot be empty'),
  body('due_date')
    .optional({ values: 'falsy' })
    .isISO8601()
    .withMessage('due_date must be a valid ISO-8601 date'),
];

const submitAssignmentValidation = [
  ...resourceIdValidation,
  body('submission_url')
    .trim()
    .notEmpty()
    .withMessage('Submission URL is required')
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Submission URL must be a valid http or https URL'),
];

const gradeSubmissionValidation = [
  ...resourceIdValidation,
  body('grade')
    .notEmpty()
    .withMessage('Grade is required')
    .isFloat({ min: 0, max: 100 })
    .withMessage('Grade must be a number between 0 and 100'),
  body('feedback')
    .optional({ values: 'null' })
    .isString()
    .withMessage('Feedback must be text')
    .isLength({ max: 2000 })
    .withMessage('Feedback must be at most 2000 characters'),
];

// Assignment routes
router.get(
  '/courses/:courseId/assignments',
  verifyToken,
  courseIdValidation,
  validateRequest,
  getCourseAssignments
);

router.post(
  '/courses/:courseId/assignments',
  verifyToken,
  authorizeRole('instructor'),
  createAssignmentValidation,
  validateRequest,
  createAssignment
);

router.put(
  '/assignments/:id',
  verifyToken,
  authorizeRole('instructor'),
  updateAssignmentValidation,
  validateRequest,
  updateAssignment
);

router.delete(
  '/assignments/:id',
  verifyToken,
  authorizeRole('instructor'),
  resourceIdValidation,
  validateRequest,
  deleteAssignment
);

// Submission & Grading routes
router.post(
  '/assignments/:id/submit',
  verifyToken,
  authorizeRole('student'),
  submitAssignmentValidation,
  validateRequest,
  submitAssignment
);

router.get(
  '/assignments/:id/submissions',
  verifyToken,
  authorizeRole('instructor'),
  resourceIdValidation,
  validateRequest,
  getAssignmentSubmissions
);

router.put(
  '/submissions/:id/grade',
  verifyToken,
  authorizeRole('instructor'),
  gradeSubmissionValidation,
  validateRequest,
  gradeSubmission
);

module.exports = router;
