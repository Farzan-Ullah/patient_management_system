
const errorHandler = (err, req, res, next) => {
  console.error("Application Error:", err);

  let statusCode = res.statusCode >= 400
    ? res.statusCode
    : 500;

  let message = err.message || "Internal Server Error";

  // Handle invalid MongoDB ObjectId
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource ID";
  }

  // Handle MongoDB duplicate key
  if (err.code === 11000) {
    statusCode = 409;
    message = "A record with this information already exists";
  }

  // Handle Mongoose validation errors
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Please provide valid information";
  }

  // Hide internal server error details in production
  if (
    statusCode >= 500 &&
    process.env.NODE_ENV === "production"
  ) {
    message = "Internal Server Error";
  }

  return res.status(statusCode).json({
    success: false,
    message
  });
};

module.exports = errorHandler;
