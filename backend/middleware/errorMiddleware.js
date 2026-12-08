
function notFound(req, res, next) {
  res.status(404).json({
    success: false,
    message: "API route not found.",
  });
}

function errorHandler(err, req, res, next) {
  // Mongoose schema validation errors
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map(
      (item) => item.message
    );

    return res.status(400).json({
      success: false,
      message: "Validation failed.",
      errors: messages,
    });
  }

  // Duplicate key errors
  if (err.code === 11000) {
    if (
      err.keyPattern?.doctorId &&
      err.keyPattern?.date &&
      err.keyPattern?.timeSlot
    ) {
      return res.status(409).json({
        success: false,
        message: "This appointment slot is already booked.",
      });
    }

    const field = Object.keys(err.keyPattern || {})[0] || "field";

    return res.status(409).json({
      success: false,
      message: `${field} already exists.`,
    });
  }

  // Invalid MongoDB ObjectId
  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid ID format.",
    });
  }

  console.error(err.message);

  return res.status(500).json({
    success: false,
    message: "Internal server error.",
  });
}

module.exports = { notFound, errorHandler };
