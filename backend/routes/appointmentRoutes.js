
const express = require("express");

const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");

const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateAppointment = require("../middleware/validateAppointment");

const router = express.Router();

// POST /api/v1/appointments - Patient only
router.post(
  "/",
  authGuard,
  authorize("patient"),
  validateAppointment,
  async (req, res, next) => {
    try {
      const { doctorId, date, timeSlot, visitType } = req.body;

      const doctor = await Doctor.findById(doctorId);

      if (!doctor || !doctor.isAvailable) {
        return res.status(404).json({
          success: false,
          message: "Doctor is not available.",
        });
      }

      const existingAppointment = await Appointment.findOne({
        doctorId,
        date: new Date(`${date}T00:00:00.000Z`),
        timeSlot,
        status: { $ne: "cancelled" },
      });

      if (existingAppointment) {
        return res.status(409).json({
          success: false,
          message: "This appointment slot is already booked.",
        });
      }

      const fee =
        visitType === "video"
          ? Math.round(doctor.consultationFee * 0.8)
          : doctor.consultationFee;

      const appointment = await Appointment.create({
        appointmentNo: `MS-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        patientId: req.user.id,
        doctorId,
        date: new Date(`${date}T00:00:00.000Z`),
        timeSlot,
        visitType,
        fee,
        status: "booked",
      });

      const populatedAppointment = await Appointment.findById(
        appointment._id
      ).populate("doctorId", "name specialization");

      res.status(201).json({
        success: true,
        message: "Appointment booked successfully.",
        appointment: populatedAppointment,
      });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/v1/appointments/my - Patient only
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

// PATCH /api/v1/appointments/:id/cancel - Owner only
router.patch("/:id/cancel", authGuard, async (req, res, next) => {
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

// PATCH /api/v1/appointments/:id/status - Doctor only
router.patch(
  "/:id/status",
  authGuard,
  authorize("doctor"),
  async (req, res, next) => {
    try {
      const { status } = req.body;

      const nextStatus = {
        booked: "checked-in",
        "checked-in": "in-consultation",
        "in-consultation": "completed",
      };

      const appointment = await Appointment.findById(req.params.id);

      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: "Appointment not found.",
        });
      }

      const doctor = await Doctor.findOne({
        userId: req.user.id,
        _id: appointment.doctorId,
      });

      if (!doctor) {
        return res.status(403).json({
          success: false,
          message: "You cannot update this appointment.",
        });
      }

      if (nextStatus[appointment.status] !== status) {
        return res.status(400).json({
          success: false,
          message: "Invalid next appointment status.",
        });
      }

      appointment.status = status;
      await appointment.save();

      const updatedAppointment = await Appointment.findById(
        appointment._id
      ).populate("doctorId", "name specialization");

      res.status(200).json({
        success: true,
        message: "Appointment status updated.",
        appointment: updatedAppointment,
      });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
