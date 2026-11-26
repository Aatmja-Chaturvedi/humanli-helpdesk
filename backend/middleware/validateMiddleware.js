import { validationResult } from 'express-validator';
import AppError from '../utils/AppError.js';

/**
 * Checks express-validator results and throws a 400 AppError if validation failed.
 */
const validateRequest = (req, _res, next) => {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    const formattedErrors = result.array({ onlyFirstError: true }).map((err) => ({
      field: err.path,
      message: err.msg,
    }));

    return next(new AppError('Validation failed', 400, formattedErrors));
  }

  next();
};

export default validateRequest;
