const pool = require('../config/db');

/**
 * Fetches a course by id and verifies that the requesting instructor owns it.
 * Returns either { course } or { errorStatus, errorMessage }.
 */
const verifyCourseOwnership = async (courseId, instructorId) => {
  const result = await pool.query(
    'SELECT id, instructor_id FROM courses WHERE id = $1',
    [courseId]
  );

  if (result.rows.length === 0) {
    return { errorStatus: 404, errorMessage: 'Course not found' };
  }

  if (result.rows[0].instructor_id !== instructorId) {
    return {
      errorStatus: 403,
      errorMessage: 'Forbidden: you do not have permission to modify this course',
    };
  }

  return { course: result.rows[0] };
};

/**
 * GET /api/courses
 * Lists courses with optional ?search= and ?category= filters, instructor_name, and enrolled_count.
 */
const getAllCourses = async (req, res, next) => {
  try {
    const { search, category } = req.query;
    const conditions = [];
    const params = [];

    if (search && search.trim()) {
      params.push(`%${search.trim()}%`);
      conditions.push(
        `(c.title ILIKE $${params.length} OR c.description ILIKE $${params.length})`
      );
    }

    if (category && category.trim() && category.trim().toLowerCase() !== 'all') {
      params.push(category.trim());
      conditions.push(`LOWER(c.category) = LOWER($${params.length})`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await pool.query(
      `SELECT
         c.id,
         c.instructor_id,
         c.title,
         c.description,
         c.category,
         c.created_at,
         u.name AS instructor_name,
         COUNT(e.id)::INTEGER AS enrolled_count
       FROM courses c
       JOIN users u ON c.instructor_id = u.id
       LEFT JOIN enrollments e ON c.id = e.course_id
       ${whereClause}
       GROUP BY c.id, u.name
       ORDER BY c.created_at DESC`,
      params
    );

    return res.status(200).json({
      success: true,
      message: 'Courses retrieved successfully',
      data: {
        courses: result.rows,
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/courses/:id
 * Returns single course details with instructor_name, enrolled_count, and is_enrolled status.
 */
const getCourseById = async (req, res, next) => {
  try {
    const courseId = Number(req.params.id);
    const currentUserId = req.user ? req.user.id : null;

    const result = await pool.query(
      `SELECT
         c.id,
         c.instructor_id,
         c.title,
         c.description,
         c.category,
         c.created_at,
         u.name AS instructor_name,
         COUNT(DISTINCT e.id)::INTEGER AS enrolled_count,
         EXISTS (
           SELECT 1
           FROM enrollments en
           WHERE en.course_id = c.id AND en.student_id = $2
         ) AS is_enrolled
       FROM courses c
       JOIN users u ON c.instructor_id = u.id
       LEFT JOIN enrollments e ON c.id = e.course_id
       WHERE c.id = $1
       GROUP BY c.id, u.name`,
      [courseId, currentUserId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Course retrieved successfully',
      data: {
        course: result.rows[0],
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/courses/instructor/my-courses
 * Returns all courses created by the authenticated instructor with enrolled_count.
 */
const getInstructorCourses = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT
         c.id,
         c.instructor_id,
         c.title,
         c.description,
         c.category,
         c.created_at,
         COUNT(e.id)::INTEGER AS enrolled_count
       FROM courses c
       LEFT JOIN enrollments e ON c.id = e.course_id
       WHERE c.instructor_id = $1
       GROUP BY c.id
       ORDER BY c.created_at DESC`,
      [req.user.id]
    );

    return res.status(200).json({
      success: true,
      message: 'Instructor courses retrieved successfully',
      data: {
        courses: result.rows,
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/courses
 * Creates a new course owned by the authenticated instructor.
 */
const createCourse = async (req, res, next) => {
  try {
    const { title, description, category } = req.body;

    const result = await pool.query(
      `INSERT INTO courses (instructor_id, title, description, category)
       VALUES ($1, $2, $3, $4)
       RETURNING id, instructor_id, title, description, category, created_at`,
      [req.user.id, title.trim(), description.trim(), category.trim()]
    );

    return res.status(201).json({
      success: true,
      message: 'Course created successfully',
      data: {
        course: result.rows[0],
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * PUT /api/courses/:id
 * Updates an existing course after verifying instructor ownership.
 */
const updateCourse = async (req, res, next) => {
  try {
    const courseId = Number(req.params.id);
    const ownership = await verifyCourseOwnership(courseId, req.user.id);

    if (ownership.errorStatus) {
      return res.status(ownership.errorStatus).json({
        success: false,
        message: ownership.errorMessage,
        data: null,
      });
    }

    const { title, description, category } = req.body;

    const result = await pool.query(
      `UPDATE courses
       SET
         title = COALESCE($1, title),
         description = COALESCE($2, description),
         category = COALESCE($3, category)
       WHERE id = $4
       RETURNING id, instructor_id, title, description, category, created_at`,
      [
        title !== undefined ? title.trim() : null,
        description !== undefined ? description.trim() : null,
        category !== undefined ? category.trim() : null,
        courseId,
      ]
    );

    return res.status(200).json({
      success: true,
      message: 'Course updated successfully',
      data: {
        course: result.rows[0],
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * DELETE /api/courses/:id
 * Deletes a course after verifying instructor ownership.
 */
const deleteCourse = async (req, res, next) => {
  try {
    const courseId = Number(req.params.id);
    const ownership = await verifyCourseOwnership(courseId, req.user.id);

    if (ownership.errorStatus) {
      return res.status(ownership.errorStatus).json({
        success: false,
        message: ownership.errorMessage,
        data: null,
      });
    }

    const result = await pool.query(
      'DELETE FROM courses WHERE id = $1 RETURNING id, title',
      [courseId]
    );

    return res.status(200).json({
      success: true,
      message: 'Course deleted successfully',
      data: {
        course: result.rows[0],
      },
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  verifyCourseOwnership,
  getAllCourses,
  getCourseById,
  getInstructorCourses,
  createCourse,
  updateCourse,
  deleteCourse,
};
