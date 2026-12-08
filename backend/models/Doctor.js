
const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    specialization: {
      type: String,
      required: true,
    },
    consultationFee: {
      type: Number,
      required: true,
      min: 100,
      max: 5000,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },

    // Links a doctor profile to its login account.
    // This is used by the doctor-only API routes.
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Doctor", doctorSchema);
