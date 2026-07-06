const AppError = require('../utils/AppError');

const errorHandler = (err, req, res, next) => {
  console.error(err);

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      status: err.status,
      message: err.message,
    });
  }

  return res.status(500).json({
    success: false,
    status: 'error',
    message: 'Internal server error',
    originalError: err.message,
    stack: err.stack
  });
};

const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

const createHttpError = (statusCode, message) => new AppError(statusCode, message);

module.exports = {
  AppError,
  errorHandler,
  catchAsync,
  createHttpError,
};
