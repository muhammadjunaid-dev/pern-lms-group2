const pool = require('../config/db');
const { verifyCourseOwnership } = require('./courseController');

/**
 * Fetches a lesson along with its parent course's instructor_id and verifies ownership.
 */
const verifyLessonOwnership = async (lessonId, instructorId) => {
  const result = await pool.query(
    `SELECT
       l.id,
       l.course_id,
       l.title,
       l.content,
       l.resource_url,
       l.order_index,
       c.instructor_id
     FROM lessons l
     JOIN courses c ON l.course_id = c.id
     WHERE l.id = $1`,
    [lessonId]
  );

  if (result.rows.length === 0) {
    return { errorStatus: 404, errorMessage: 'Lesson not found' };
  }

  if (result.rows[0].instructor_id !== instructorId) {
    return {
      errorStatus: 403,
      errorMessage: 'Forbidden: you do not have permission to modify this lesson',
    };
  }

  return { lesson: result.rows[0] };
};

/**
 * Computes total lessons, completed lessons, and completion percentage for a student in a course.
 */
const getCourseProgressSummary = async (courseId, studentId) => {
  const result = await pool.query(
    `SELECT
       COUNT(l.id)::INTEGER AS total_lessons,
       COUNT(lp.lesson_id) FILTER (WHERE lp.completed = TRUE)::INTEGER AS completed_lessons
     FROM lessons l
     LEFT JOIN lesson_progress lp
       ON l.id = lp.lesson_id AND lp.student_id = $2
     WHERE l.course_id = $1`,
    [courseId, studentId]
  );

  const { total_lessons: totalLessons, completed_lessons: completedLessons } =
    result.rows[0];
  const completionPercentage =
    totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  return {
    total_lessons: totalLessons,
    completed_lessons: completedLessons,
    completion_percentage: completionPercentage,
  };
};

/**
 * GET /api/courses/:courseId/lessons
 * Accessible to the course owner instructor or an enrolled student.
 * Returns lessons ordered by order_index ASC, id ASC (with is_completed for students).
 */
const getCourseLessons = async (req, res, next) => {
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
          message: 'Forbidden: you must be enrolled in this course to view lessons',
          data: null,
        });
      }
    }

    if (req.user.role === 'student') {
      const lessonsResult = await pool.query(
        `SELECT
           l.id,
           l.course_id,
           l.title,
           l.content,
           l.resource_url,
           l.order_index,
           l.created_at,
           COALESCE(lp.completed, FALSE) AS is_completed,
           lp.completed_at
         FROM lessons l
         LEFT JOIN lesson_progress lp
           ON l.id = lp.lesson_id AND lp.student_id = $2
         WHERE l.course_id = $1
         ORDER BY l.order_index ASC, l.id ASC`,
        [courseId, req.user.id]
      );

      const progress = await getCourseProgressSummary(courseId, req.user.id);

      return res.status(200).json({
        success: true,
        message: 'Course lessons retrieved successfully',
        data: {
          lessons: lessonsResult.rows,
          progress,
        },
      });
    }

    const lessonsResult = await pool.query(
      `SELECT
         id,
         course_id,
         title,
         content,
         resource_url,
         order_index,
         created_at
       FROM lessons
       WHERE course_id = $1
       ORDER BY order_index ASC, id ASC`,
      [courseId]
    );

    return res.status(200).json({
      success: true,
      message: 'Course lessons retrieved successfully',
      data: {
        lessons: lessonsResult.rows,
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/courses/:courseId/lessons
 * Instructor-only endpoint to add a lesson to a course they own.
 */
const createLesson = async (req, res, next) => {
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

    const { title, content, resource_url, order_index } = req.body;

    // Default order_index to the end of the course's current lesson list if omitted
    let resolvedOrderIndex;
    if (order_index !== undefined && order_index !== null && order_index !== '') {
      resolvedOrderIndex = Number(order_index);
    } else {
      const orderResult = await pool.query(
        'SELECT COALESCE(MAX(order_index), 0) + 1 AS next_order FROM lessons WHERE course_id = $1',
        [courseId]
      );
      resolvedOrderIndex = orderResult.rows[0].next_order;
    }

    const resolvedResourceUrl =
      resource_url && resource_url.trim() ? resource_url.trim() : null;

    const result = await pool.query(
      `INSERT INTO lessons (course_id, title, content, resource_url, order_index)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, course_id, title, content, resource_url, order_index, created_at`,
      [courseId, title.trim(), content.trim(), resolvedResourceUrl, resolvedOrderIndex]
    );

    return res.status(201).json({
      success: true,
      message: 'Lesson created successfully',
      data: {
        lesson: result.rows[0],
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * PUT /api/lessons/:id
 * Instructor-only endpoint to update a lesson inside a course they own.
 */
const updateLesson = async (req, res, next) => {
  try {
    const lessonId = Number(req.params.id);
    const ownership = await verifyLessonOwnership(lessonId, req.user.id);

    if (ownership.errorStatus) {
      return res.status(ownership.errorStatus).json({
        success: false,
        message: ownership.errorMessage,
        data: null,
      });
    }

    const existing = ownership.lesson;
    const { title, content, resource_url, order_index } = req.body;

    const nextTitle = title !== undefined ? title.trim() : existing.title;
    const nextContent = content !== undefined ? content.trim() : existing.content;
    const nextResourceUrl =
      resource_url === undefined
        ? existing.resource_url
        : resource_url && resource_url.trim()
          ? resource_url.trim()
          : null;
    const nextOrderIndex =
      order_index !== undefined && order_index !== null && order_index !== ''
        ? Number(order_index)
        : existing.order_index;

    const result = await pool.query(
      `UPDATE lessons
       SET title = $1, content = $2, resource_url = $3, order_index = $4
       WHERE id = $5
       RETURNING id, course_id, title, content, resource_url, order_index, created_at`,
      [nextTitle, nextContent, nextResourceUrl, nextOrderIndex, lessonId]
    );

    return res.status(200).json({
      success: true,
      message: 'Lesson updated successfully',
      data: {
        lesson: result.rows[0],
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * DELETE /api/lessons/:id
 * Instructor-only endpoint to remove a lesson from a course they own.
 */
const deleteLesson = async (req, res, next) => {
  try {
    const lessonId = Number(req.params.id);
    const ownership = await verifyLessonOwnership(lessonId, req.user.id);

    if (ownership.errorStatus) {
      return res.status(ownership.errorStatus).json({
        success: false,
        message: ownership.errorMessage,
        data: null,
      });
    }

    const result = await pool.query(
      'DELETE FROM lessons WHERE id = $1 RETURNING id, course_id, title',
      [lessonId]
    );

    return res.status(200).json({
      success: true,
      message: 'Lesson deleted successfully',
      data: {
        lesson: result.rows[0],
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * POST /api/lessons/:id/complete
 * Student-only endpoint to toggle (or explicitly set) completion in lesson_progress
 * and return the updated lesson status plus course completion percentage.
 */
const toggleLessonProgress = async (req, res, next) => {
  try {
    const lessonId = Number(req.params.id);
    const studentId = req.user.id;

    const lessonResult = await pool.query(
      'SELECT id, course_id FROM lessons WHERE id = $1',
      [lessonId]
    );

    if (lessonResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Lesson not found',
        data: null,
      });
    }

    const lesson = lessonResult.rows[0];

    const enrollmentCheck = await pool.query(
      'SELECT id FROM enrollments WHERE student_id = $1 AND course_id = $2',
      [studentId, lesson.course_id]
    );

    if (enrollmentCheck.rows.length === 0) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you must be enrolled in this course to track progress',
        data: null,
      });
    }

    let progressResult;
    if (typeof req.body?.completed === 'boolean') {
      const explicitCompleted = req.body.completed;
      progressResult = await pool.query(
        `INSERT INTO lesson_progress (student_id, lesson_id, completed, completed_at)
         VALUES ($1, $2, $3, CASE WHEN $3 THEN CURRENT_TIMESTAMP ELSE NULL END)
         ON CONFLICT (student_id, lesson_id)
         DO UPDATE SET
           completed = $3,
           completed_at = CASE WHEN $3 THEN CURRENT_TIMESTAMP ELSE NULL END
         RETURNING student_id, lesson_id, completed, completed_at`,
        [studentId, lessonId, explicitCompleted]
      );
    } else {
      // Atomic upsert toggling completion state when no explicit boolean is provided
      progressResult = await pool.query(
        `INSERT INTO lesson_progress (student_id, lesson_id, completed, completed_at)
         VALUES ($1, $2, TRUE, CURRENT_TIMESTAMP)
         ON CONFLICT (student_id, lesson_id)
         DO UPDATE SET
           completed = NOT lesson_progress.completed,
           completed_at = CASE
             WHEN NOT lesson_progress.completed THEN CURRENT_TIMESTAMP
             ELSE NULL
           END
         RETURNING student_id, lesson_id, completed, completed_at`,
        [studentId, lessonId]
      );
    }

    const progressRow = progressResult.rows[0];
    const progressSummary = await getCourseProgressSummary(lesson.course_id, studentId);

    return res.status(200).json({
      success: true,
      message: progressRow.completed
        ? 'Lesson marked as completed'
        : 'Lesson marked as incomplete',
      data: {
        lesson_id: progressRow.lesson_id,
        course_id: lesson.course_id,
        is_completed: progressRow.completed,
        completed_at: progressRow.completed_at,
        ...progressSummary,
      },
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getCourseLessons,
  createLesson,
  updateLesson,
  deleteLesson,
  toggleLessonProgress,
};
