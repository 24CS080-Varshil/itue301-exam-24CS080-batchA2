
require("dotenv").config();

const mongoose = require("mongoose");
const Doctor = require("./models/Doctor");

const doctors = [
  {
    name: "Dr. Albert Wesker",
    specialization: "General Physician",
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: "Dr. Julie Shah",
    specialization: "Cardiologist",
    consultationFee: 1000,
    isAvailable: true,
  },
  {
    name: "Dr. Jenna Mehta",
    specialization: "Dermatologist",
    consultationFee: 800,
    isAvailable: false,
  },
];

async function seedDoctors() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    for (const doctor of doctors) {
      await Doctor.updateOne(
        { name: doctor.name },
        { $set: doctor },
        { upsert: true, runValidators: true }
      );
    }

    console.log("Three doctors seeded successfully.");
  } catch (error) {
    console.error("Seeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedDoctors();
