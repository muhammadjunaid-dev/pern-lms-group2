const express = require('express');
const { body, param, query } = require('express-validator');
const {
  getAllCourses,
  getCourseById,
  getInstructorCourses,
  createCourse,
  updateCourse,
  deleteCourse,
} = require('../controllers/courseController');
const { verifyToken, authorizeRole } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

const courseIdValidation = [
  param('id').isInt({ min: 1 }).withMessage('Valid course ID is required'),
];

const listCoursesValidation = [
  query('search')
    .optional()
    .isString()
    .isLength({ max: 100 })
    .withMessage('Search query must be at most 100 characters'),
  query('category')
    .optional()
    .isString()
    .isLength({ max: 100 })
    .withMessage('Category filter must be at most 100 characters'),
];

const createCourseValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Course title is required')
    .isLength({ max: 200 })
    .withMessage('Course title must be at most 200 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Course description is required'),
  body('category')
    .trim()
    .notEmpty()
    .withMessage('Course category is required')
    .isLength({ max: 100 })
    .withMessage('Course category must be at most 100 characters'),
];

const updateCourseValidation = [
  ...courseIdValidation,
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Course title cannot be empty')
    .isLength({ max: 200 })
    .withMessage('Course title must be at most 200 characters'),
  body('description')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Course description cannot be empty'),
  body('category')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Course category cannot be empty')
    .isLength({ max: 100 })
    .withMessage('Course category must be at most 100 characters'),
];

router.get('/', verifyToken, listCoursesValidation, validateRequest, getAllCourses);
router.get(
  '/instructor/my-courses',
  verifyToken,
  authorizeRole('instructor'),
  getInstructorCourses
);
router.get('/:id', verifyToken, courseIdValidation, validateRequest, getCourseById);
router.post(
  '/',
  verifyToken,
  authorizeRole('instructor'),
  createCourseValidation,
  validateRequest,
  createCourse
);
router.put(
  '/:id',
  verifyToken,
  authorizeRole('instructor'),
  updateCourseValidation,
  validateRequest,
  updateCourse
);
router.delete(
  '/:id',
  verifyToken,
  authorizeRole('instructor'),
  courseIdValidation,
  validateRequest,
  deleteCourse
);

module.exports = router;
