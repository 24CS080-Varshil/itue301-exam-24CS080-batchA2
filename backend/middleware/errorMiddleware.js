
function notFound(req, res, next) {
  res.status(404).json({
    success: false,
    message: "API route not found.",
  });
}

function errorHandler(err, req, res, next) {
  console.error(err.message);

  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "This appointment slot is already booked.",
    });
  }

  if (err.name === "ValidationError" || err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  res.status(err.status || 500).json({
    success: false,
    message: err.status ? err.message : "Internal server error.",
  });
}

module.exports = { notFound, errorHandler };
