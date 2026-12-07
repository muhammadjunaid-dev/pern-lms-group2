const pool = require('../config/db');
const { verifyCourseOwnership } = require('./courseController');

/**
 * POST /api/enrollments
 * Enrolls the authenticated student into the specified course.
 */
const enrollInCourse = async (req, res, next) => {
  try {
    const courseId = Number(req.body.course_id);
    const studentId = req.user.id;

    const courseCheck = await pool.query(
      'SELECT id, title FROM courses WHERE id = $1',
      [courseId]
    );

    if (courseCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
        data: null,
      });
    }

    const result = await pool.query(
      `INSERT INTO enrollments (student_id, course_id)
       VALUES ($1, $2)
       RETURNING id, student_id, course_id, enrolled_at`,
      [studentId, courseId]
    );

    return res.status(201).json({
      success: true,
      message: 'Enrolled in course successfully',
      data: {
        enrollment: result.rows[0],
      },
    });
  } catch (err) {
    // Unique constraint (student_id, course_id) prevents duplicate enrollments
    if (err.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'You are already enrolled in this course',
        data: null,
      });
    }
    return next(err);
  }
};

/**
 * GET /api/enrollments/my-courses
 * Returns all courses the authenticated student is enrolled in.
 */
const getMyEnrollments = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT
         e.id AS enrollment_id,
         e.enrolled_at,
         c.id,
         c.instructor_id,
         c.title,
         c.description,
         c.category,
         c.created_at,
         u.name AS instructor_name
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       JOIN users u ON c.instructor_id = u.id
       WHERE e.student_id = $1
       ORDER BY e.enrolled_at DESC`,
      [req.user.id]
    );

    return res.status(200).json({
      success: true,
      message: 'Enrolled courses retrieved successfully',
      data: {
        enrollments: result.rows,
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/enrollments/course/:courseId/students
 * Returns students enrolled in a course owned by the authenticated instructor.
 */
const getCourseStudents = async (req, res, next) => {
  try {
    const courseId = Number(req.params.courseId);
    const ownership = await verifyCourseOwnership(courseId, req.user.id);

    if (ownership.errorStatus) {
      return res.status(ownership.errorStatus).json({
        success: false,
        message: ownership.errorMessage,
        data: null,
      });
    }

    const result = await pool.query(
      `SELECT
         u.id,
         u.name,
         u.email,
         e.enrolled_at
       FROM enrollments e
       JOIN users u ON e.student_id = u.id
       WHERE e.course_id = $1
       ORDER BY e.enrolled_at DESC`,
      [courseId]
    );

    return res.status(200).json({
      success: true,
      message: 'Enrolled students retrieved successfully',
      data: {
        students: result.rows,
      },
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  enrollInCourse,
  getMyEnrollments,
  getCourseStudents,
};
