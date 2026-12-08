
const express = require("express");

const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");

const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateAppointment = require("../middleware/validateAppointment");
const appointmentEvents = require("../events/appointmentEvents");

const router = express.Router();

// POST /api/v1/appointments
// Patient books an appointment.
router.post(
  "/",
  authGuard,
  authorize("patient"),
  validateAppointment,
  async (req, res, next) => {
    try {
      const { doctorId, date, timeSlot } = req.body;
      const visitType = req.body.visitType || "in-person";

      const doctor = await Doctor.findById(doctorId);

      // Task 4: doctor missing or unavailable returns 400.
      if (!doctor || !doctor.isAvailable) {
        return res.status(400).json({
          success: false,
          message: "Doctor does not exist or is unavailable.",
        });
      }

      // Store date at midnight UTC.
      const appointmentDate = new Date(`${date}T00:00:00.000Z`);

      // Check for an existing non-cancelled appointment.
      const existingAppointment = await Appointment.findOne({
        doctorId,
        date: appointmentDate,
        timeSlot,
        status: { $ne: "cancelled" },
      });

      if (existingAppointment) {
        return res.status(409).json({
          success: false,
          message: "This appointment slot is already booked.",
        });
      }

      // Server calculates fee. Ignore client-supplied fee.
      const fee =
        visitType === "video"
          ? Math.round(doctor.consultationFee * 0.8)
          : doctor.consultationFee;

      const appointment = await Appointment.create({
        appointmentNo: `MS${Date.now()}${Math.floor(
          1000 + Math.random() * 9000
        )}`,
        patientId: req.user.id,
        doctorId,
        date: appointmentDate,
        timeSlot,
        visitType,
        fee,
        status: "booked",
      });

      const result = await Appointment.findById(
        appointment._id
      ).populate("doctorId", "name specialization");

      appointmentEvents.emit("appointment-booked", {
        appointmentNo: appointment.appointmentNo,
        doctorName: result.doctorId.name,
        date: appointment.date.toISOString().split("T")[0],
        timeSlot: appointment.timeSlot,
      });

      return res.status(201).json({
        success: true,
        message: "Appointment booked successfully.",
        appointment: result,
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/v1/appointments/doctor
// Logged-in doctor sees appointments assigned to their linked doctor profile.
router.get(
  "/doctor",
  authGuard,
  authorize("doctor"),
  async (req, res, next) => {
    try {
      const doctor = await Doctor.findOne({ userId: req.user.id });

      if (!doctor) {
        return res.status(404).json({
          success: false,
          message: "Doctor profile not found.",
        });
      }

      const appointments = await Appointment.find({ doctorId: doctor._id })
        .populate("patientId", "name email phone")
        .sort({ date: 1, timeSlot: 1 });

      return res.status(200).json({
        success: true,
        doctor: {
          _id: doctor._id,
          name: doctor.name,
          specialization: doctor.specialization,
          isAvailable: doctor.isAvailable,
        },
        appointments,
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/v1/appointments/my
// Logged-in patient sees their appointments.
router.get(
  "/my",
  authGuard,
  authorize("patient"),
  async (req, res, next) => {
    try {
      const appointments = await Appointment.find({
        patientId: req.user.id,
      })
        .populate("doctorId", "name specialization")
        .sort({ date: -1 });

      res.status(200).json({
        success: true,
        appointments,
      });
    } catch (error) {
      next(error);
    }
  }
);

// PATCH /api/v1/appointments/:id/cancel
// Only the appointment owner can cancel.
router.patch("/:id/cancel", authGuard, authorize("patient"), async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found.",
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You cannot cancel another patient's appointment.",
      });
    }

    if (appointment.status !== "booked") {
      return res.status(400).json({
        success: false,
        message: "Only booked appointments can be cancelled.",
      });
    }

    appointment.status = "cancelled";
    await appointment.save();

    const updatedAppointment = await Appointment.findById(
      appointment._id
    ).populate("doctorId", "name specialization");

    res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully.",
      appointment: updatedAppointment,
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/v1/appointments/:id/status
// Doctor can move appointment forward by exactly one status.
router.patch(
  "/:id/status",
  authGuard,
  authorize("doctor"),
  async (req, res, next) => {
    try {
      const { status } = req.body;

      const statusOrder = [
        "booked",
        "checked-in",
        "in-consultation",
        "completed",
      ];

      const appointment = await Appointment.findById(req.params.id);

      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: "Appointment not found.",
        });
      }

      // Confirm that this appointment belongs to this doctor.
      const doctor = await Doctor.findOne({
        _id: appointment.doctorId,
        userId: req.user.id,
      });

      if (!doctor) {
        return res.status(403).json({
          success: false,
          message: "You cannot update this appointment.",
        });
      }

      const currentIndex = statusOrder.indexOf(appointment.status);
      const requestedIndex = statusOrder.indexOf(status);

      if (
        currentIndex === -1 ||
        requestedIndex !== currentIndex + 1
      ) {
        return res.status(400).json({
          success: false,
          message: "Appointment must move forward by exactly one status.",
        });
      }

      appointment.status = status;
      await appointment.save();

      const updatedAppointment = await Appointment.findById(
        appointment._id
      ).populate("doctorId", "name specialization");

      res.status(200).json({
        success: true,
        message: "Appointment status updated successfully.",
        appointment: updatedAppointment,
      });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
