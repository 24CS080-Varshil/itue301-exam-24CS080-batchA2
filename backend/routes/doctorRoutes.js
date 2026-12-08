
const express = require("express");

const Doctor = require("../models/Doctor");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");

const router = express.Router();

// GET /api/v1/doctors - Public
router.get("/", async (req, res, next) => {
  try {
    const doctors = await Doctor.find().select(
      "name specialization consultationFee isAvailable"
    );

    res.status(200).json({
      success: true,
      doctors,
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/v1/doctors/:id - Doctor only
router.patch("/:id", authGuard, authorize("doctor"), async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found.",
      });
    }

    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();

    res.status(200).json({
      success: true,
      message: "Doctor availability updated.",
      doctor,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
