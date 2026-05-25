const { ApiError } = require('./errorMiddleware');

/**
 * Express middleware to validate request payload using a Zod schema
 * @param {z.ZodSchema} schema - The Zod schema to validate against
 * @param {string} source - Where the data is located (body, query, params)
 */
const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const dataToValidate = req[source];
    const result = schema.safeParse(dataToValidate);

    if (!result.success) {
      // Format the error messages
      const errorMessages = result.error.errors
        .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
        .join(', ');

      return next(new ApiError(400, `Validation Error - ${errorMessages}`));
    }

    // Replace the request source with the parsed/validated data (coerced types, stripped properties)
    req[source] = result.data;
    next();
  };
};

module.exports = {
  validate,
};
