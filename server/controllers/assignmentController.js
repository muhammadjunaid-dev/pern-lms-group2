const pool = require('../config/db');
const { verifyCourseOwnership } = require('./courseController');

/**
 * Fetches an assignment with its parent course's instructor_id and verifies ownership.
 */
const verifyAssignmentOwnership = async (assignmentId, instructorId) => {
  const result = await pool.query(
    `SELECT
       a.id,
       a.course_id,
       a.title,
       a.description,
       a.due_date,
       c.instructor_id
     FROM assignments a
     JOIN courses c ON a.course_id = c.id
     WHERE a.id = $1`,
    [assignmentId]
  );

  if (result.rows.length === 0) {
    return { errorStatus: 404, errorMessage: 'Assignment not found' };
  }

  if (result.rows[0].instructor_id !== instructorId) {
    return {
      errorStatus: 403,
      errorMessage: 'Forbidden: you do not have permission to modify this assignment',
    };
  }

  return { assignment: result.rows[0] };
};

/**
 * GET /api/courses/:courseId/assignments
 * Accessible to the course owner instructor or an enrolled student.
 * Orders by due_date ASC NULLS LAST, id ASC and includes student submission status.
 */
const getCourseAssignments = async (req, res, next) => {
  try {
    const courseId = Number(req.params.courseId);

    const courseResult = await pool.query(
      'SELECT id, instructor_id FROM courses WHERE id = $1',
      [courseId]
    );

    if (courseResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
        data: null,
      });
    }

    const course = courseResult.rows[0];
    const isCourseInstructor = course.instructor_id === req.user.id;

    if (!isCourseInstructor) {
      const enrollmentCheck = await pool.query(
        'SELECT id FROM enrollments WHERE course_id = $1 AND student_id = $2',
        [courseId, req.user.id]
      );

      if (enrollmentCheck.rows.length === 0) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: you must be enrolled in this course to view assignments',
          data: null,
        });
      }
    }

    if (req.user.role === 'student') {
      const result = await pool.query(
        `SELECT
           a.id,
           a.course_id,
           a.title,
           a.description,
           a.due_date,
           a.created_at,
           s.id AS submission_id,
           s.submission_url,
           s.grade::FLOAT AS grade,
           s.feedback,
           s.submitted_at
         FROM assignments a
         LEFT JOIN submissions s
           ON a.id = s.assignment_id AND s.student_id = $2
         WHERE a.course_id = $1
         ORDER BY a.due_date ASC NULLS LAST, a.id ASC`,
        [courseId, req.user.id]
      );

      return res.status(200).json({
        success: true,
        message: 'Assignments retrieved successfully',
        data: {
          assignments: result.rows,
        },
      });
    }

    const result = await pool.query(
      `SELECT
         a.id,
         a.course_id,
         a.title,
         a.description,
         a.due_date,
         a.created_at,
         COUNT(s.id)::INTEGER AS submission_count
       FROM assignments a
       LEFT JOIN submissions s ON a.id = s.assignment_id
       WHERE a.course_id = $1
       GROUP BY a.id
       ORDER BY a.due_date ASC NULLS LAST, a.id ASC`,
      [courseId]
    );

    return res.status(200).json({
      success: true,
      message: 'Assignments retrieved successfully',
      data: {
        assignments: result.rows,
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/courses/:courseId/assignments
 * Instructor-only endpoint to create a new assignment inside an owned course.
 */
const createAssignment = async (req, res, next) => {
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

    const { title, description, due_date } = req.body;
    const resolvedDueDate =
      due_date !== undefined && due_date !== null && String(due_date).trim() !== ''
        ? due_date
        : null;

    const result = await pool.query(
      `INSERT INTO assignments (course_id, title, description, due_date)
       VALUES ($1, $2, $3, $4)
       RETURNING id, course_id, title, description, due_date, created_at`,
      [courseId, title.trim(), description.trim(), resolvedDueDate]
    );

    return res.status(201).json({
      success: true,
      message: 'Assignment created successfully',
      data: {
        assignment: result.rows[0],
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * PUT /api/assignments/:id
 * Instructor-only endpoint to update an assignment inside an owned course.
 */
const updateAssignment = async (req, res, next) => {
  try {
    const assignmentId = Number(req.params.id);
    const ownership = await verifyAssignmentOwnership(assignmentId, req.user.id);

    if (ownership.errorStatus) {
      return res.status(ownership.errorStatus).json({
        success: false,
        message: ownership.errorMessage,
        data: null,
      });
    }

    const existing = ownership.assignment;
    const { title, description, due_date } = req.body;

    const nextTitle = title !== undefined ? title.trim() : existing.title;
    const nextDescription =
      description !== undefined ? description.trim() : existing.description;
    const nextDueDate =
      due_date === undefined
        ? existing.due_date
        : due_date !== null && String(due_date).trim() !== ''
          ? due_date
          : null;

    const result = await pool.query(
      `UPDATE assignments
       SET title = $1, description = $2, due_date = $3
       WHERE id = $4
       RETURNING id, course_id, title, description, due_date, created_at`,
      [nextTitle, nextDescription, nextDueDate, assignmentId]
    );

    return res.status(200).json({
      success: true,
      message: 'Assignment updated successfully',
      data: {
        assignment: result.rows[0],
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * DELETE /api/assignments/:id
 * Instructor-only endpoint to delete an assignment inside an owned course.
 */
const deleteAssignment = async (req, res, next) => {
  try {
    const assignmentId = Number(req.params.id);
    const ownership = await verifyAssignmentOwnership(assignmentId, req.user.id);

    if (ownership.errorStatus) {
      return res.status(ownership.errorStatus).json({
        success: false,
        message: ownership.errorMessage,
        data: null,
      });
    }

    const result = await pool.query(
      'DELETE FROM assignments WHERE id = $1 RETURNING id, course_id, title',
      [assignmentId]
    );

    return res.status(200).json({
      success: true,
      message: 'Assignment deleted successfully',
      data: {
        assignment: result.rows[0],
      },
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  verifyAssignmentOwnership,
  getCourseAssignments,
  createAssignment,
  updateAssignment,
  deleteAssignment,
};
