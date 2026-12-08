
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Doctor = require("./models/Doctor");
const User = require("./models/User");

const doctors = [
  {
    name: "Dr. Albert Wesker",
    email: "albert@medislot.local",
    phone: "9000000001",
    specialization: "General Physician",
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: "Dr. Julie Shah",
    email: "julie@medislot.local",
    phone: "9000000002",
    specialization: "Cardiologist",
    consultationFee: 1000,
    isAvailable: true,
  },
  {
    name: "Dr. Jenna Mehta",
    email: "jenna@medislot.local",
    phone: "9000000003",
    specialization: "Dermatologist",
    consultationFee: 800,
    isAvailable: false,
  },
];

async function seedDoctors() {
  try {
    const doctorPassword = process.env.SEED_DOCTOR_PASSWORD;

    if (!doctorPassword) {
      throw new Error("SEED_DOCTOR_PASSWORD is required to seed doctor accounts.");
    }

    await mongoose.connect(process.env.MONGO_URI);

    for (const doctor of doctors) {
      let user = await User.findOne({ email: doctor.email });

      if (user && user.role !== "doctor") {
        throw new Error(
          `${doctor.email} already belongs to a ${user.role} account.`
        );
      }

      if (!user) {
        const hashedPassword = await bcrypt.hash(doctorPassword, 10);
        user = await User.create({
          name: doctor.name,
          email: doctor.email,
          password: hashedPassword,
          phone: doctor.phone,
          role: "doctor",
        });
      }

      await Doctor.updateOne(
        { name: doctor.name },
        {
          $set: {
            name: doctor.name,
            specialization: doctor.specialization,
            consultationFee: doctor.consultationFee,
            isAvailable: doctor.isAvailable,
            userId: user._id,
          },
        },
        { upsert: true, runValidators: true }
      );
    }

    console.log("Three doctors and linked doctor accounts seeded successfully.");
  } catch (error) {
    console.error("Seeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedDoctors();
