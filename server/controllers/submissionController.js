const pool = require('../config/db');
const { verifyAssignmentOwnership } = require('./assignmentController');

/**
 * POST /api/assignments/:id/submit
 * Student-only endpoint to submit or update an ungraded submission URL.
 */
const submitAssignment = async (req, res, next) => {
  try {
    const assignmentId = Number(req.params.id);
    const studentId = req.user.id;
    const submissionUrl = req.body.submission_url.trim();

    const assignmentResult = await pool.query(
      'SELECT id, course_id FROM assignments WHERE id = $1',
      [assignmentId]
    );

    if (assignmentResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found',
        data: null,
      });
    }

    const assignment = assignmentResult.rows[0];

    const enrollmentCheck = await pool.query(
      'SELECT id FROM enrollments WHERE student_id = $1 AND course_id = $2',
      [studentId, assignment.course_id]
    );

    if (enrollmentCheck.rows.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you must be enrolled in this course to submit assignments',
        data: null,
      });
    }

    const existingResult = await pool.query(
      'SELECT id, grade FROM submissions WHERE assignment_id = $1 AND student_id = $2',
      [assignmentId, studentId]
    );

    if (existingResult.rows.length > 0) {
      const existing = existingResult.rows[0];
      if (existing.grade !== null) {
        return res.status(400).json({
          success: false,
          message: 'This submission has already been graded and cannot be modified',
          data: null,
        });
      }

      const updated = await pool.query(
        `UPDATE submissions
         SET submission_url = $1, submitted_at = CURRENT_TIMESTAMP
         WHERE id = $2
         RETURNING id, assignment_id, student_id, submission_url, grade::FLOAT AS grade, feedback, submitted_at`,
        [submissionUrl, existing.id]
      );

      return res.status(200).json({
        success: true,
        message: 'Submission updated successfully',
        data: {
          submission: updated.rows[0],
        },
      });
    }

    const inserted = await pool.query(
      `INSERT INTO submissions (assignment_id, student_id, submission_url)
       VALUES ($1, $2, $3)
       RETURNING id, assignment_id, student_id, submission_url, grade::FLOAT AS grade, feedback, submitted_at`,
      [assignmentId, studentId, submissionUrl]
    );

    return res.status(201).json({
      success: true,
      message: 'Assignment submitted successfully',
      data: {
        submission: inserted.rows[0],
      },
    });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'A submission for this assignment already exists',
        data: null,
      });
    }
    return next(err);
  }
};

/**
 * GET /api/assignments/:id/submissions
 * Instructor-only endpoint returning all student submissions for an owned assignment.
 */
const getAssignmentSubmissions = async (req, res, next) => {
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
      `SELECT
         s.id,
         s.assignment_id,
         s.student_id,
         s.submission_url,
         s.grade::FLOAT AS grade,
         s.feedback,
         s.submitted_at,
         u.name AS student_name,
         u.email AS student_email
       FROM submissions s
       JOIN users u ON s.student_id = u.id
       WHERE s.assignment_id = $1
       ORDER BY s.submitted_at DESC`,
      [assignmentId]
    );

    return res.status(200).json({
      success: true,
      message: 'Submissions retrieved successfully',
      data: {
        submissions: result.rows,
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * PUT /api/submissions/:id/grade
 * Instructor-only endpoint to assign a grade (0-100) and optional feedback.
 */
const gradeSubmission = async (req, res, next) => {
  try {
    const submissionId = Number(req.params.id);

    const submissionResult = await pool.query(
      `SELECT
         s.id,
         s.assignment_id,
         c.instructor_id
       FROM submissions s
       JOIN assignments a ON s.assignment_id = a.id
       JOIN courses c ON a.course_id = c.id
       WHERE s.id = $1`,
      [submissionId]
    );

    if (submissionResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found',
        data: null,
      });
    }

    if (submissionResult.rows[0].instructor_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you do not own the course for this submission',
        data: null,
      });
    }

    const grade = Number(req.body.grade);
    const feedback =
      req.body.feedback !== undefined &&
      req.body.feedback !== null &&
      String(req.body.feedback).trim() !== ''
        ? String(req.body.feedback).trim()
        : null;

    const result = await pool.query(
      `UPDATE submissions
       SET grade = $1, feedback = $2
       WHERE id = $3
       RETURNING id, assignment_id, student_id, submission_url, grade::FLOAT AS grade, feedback, submitted_at`,
      [grade, feedback, submissionId]
    );

    return res.status(200).json({
      success: true,
      message: 'Submission graded successfully',
      data: {
        submission: result.rows[0],
      },
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  submitAssignment,
  getAssignmentSubmissions,
  gradeSubmission,
};
