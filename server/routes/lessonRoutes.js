const express = require('express');
const { body, param } = require('express-validator');
const {
  getCourseLessons,
  createLesson,
  updateLesson,
  deleteLesson,
  toggleLessonProgress,
} = require('../controllers/lessonController');
const { verifyToken, authorizeRole } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

const courseIdValidation = [
  param('courseId').isInt({ min: 1 }).withMessage('Valid courseId is required'),
];

const lessonIdValidation = [
  param('id').isInt({ min: 1 }).withMessage('Valid lesson ID is required'),
];

const createLessonValidation = [
  ...courseIdValidation,
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Lesson title is required')
    .isLength({ max: 200 })
    .withMessage('Lesson title must be at most 200 characters'),
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Lesson content is required'),
  body('resource_url')
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Resource URL must be a valid http or https URL'),
  body('order_index')
    .optional({ values: 'falsy' })
    .isInt({ min: 0 })
    .withMessage('order_index must be a non-negative integer'),
];

const updateLessonValidation = [
  ...lessonIdValidation,
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Lesson title cannot be empty')
    .isLength({ max: 200 })
    .withMessage('Lesson title must be at most 200 characters'),
  body('content')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Lesson content cannot be empty'),
  body('resource_url')
    .optional({ values: 'falsy' })
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Resource URL must be a valid http or https URL'),
  body('order_index')
    .optional()
    .isInt({ min: 0 })
    .withMessage('order_index must be a non-negative integer'),
];

const toggleProgressValidation = [
  ...lessonIdValidation,
  body('completed')
    .optional()
    .isBoolean()
    .withMessage('completed must be a boolean'),
];

router.get(
  '/courses/:courseId/lessons',
  verifyToken,
  courseIdValidation,
  validateRequest,
  getCourseLessons
);

router.post(
  '/courses/:courseId/lessons',
  verifyToken,
  authorizeRole('instructor'),
  createLessonValidation,
  validateRequest,
  createLesson
);

router.put(
  '/lessons/:id',
  verifyToken,
  authorizeRole('instructor'),
  updateLessonValidation,
  validateRequest,
  updateLesson
);

router.delete(
  '/lessons/:id',
  verifyToken,
  authorizeRole('instructor'),
  lessonIdValidation,
  validateRequest,
  deleteLesson
);

router.post(
  '/lessons/:id/complete',
  verifyToken,
  authorizeRole('student'),
  toggleProgressValidation,
  validateRequest,
  toggleLessonProgress
);

module.exports = router;
