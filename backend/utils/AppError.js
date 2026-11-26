class AppError extends Error {
  /**
   * Custom operational error with HTTP status code and optional validation details.
   * @param {string} message
   * @param {number} statusCode
   * @param {Array<{field?: string, message: string}>|null} errors
   */
  constructor(message, statusCode = 500, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;
    this.errors = errors;

    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
