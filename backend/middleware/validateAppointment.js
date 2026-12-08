
const mongoose = require("mongoose");

const allowedSlots = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
];

function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid doctor ID.",
    });
  }

  if (
    typeof date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  ) {
    return res.status(400).json({
      success: false,
      message: "Date must be in YYYY-MM-DD format.",
    });
  }

  const parsedDate = new Date(`${date}T00:00:00.000Z`);

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== date
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid calendar date.",
    });
  }

  const today = new Date().toISOString().slice(0, 10);

  if (date < today) {
    return res.status(400).json({
      success: false,
      message: "Appointment date cannot be in the past.",
    });
  }

  if (!allowedSlots.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: "Invalid time slot.",
    });
  }

  if (
    visitType !== undefined &&
    !["in-person", "video"].includes(visitType)
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid visit type.",
    });
  }

  next();
}

module.exports = validateAppointment;
