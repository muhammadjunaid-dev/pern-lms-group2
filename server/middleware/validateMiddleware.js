const { validationResult } = require('express-validator');

// Formats express-validator errors into the standard API response structure
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));

    return res.status(400).json({
      success: false,
      message: formattedErrors[0].message,
      data: { errors: formattedErrors },
    });
  }

  return next();
};

module.exports = validateRequest;
