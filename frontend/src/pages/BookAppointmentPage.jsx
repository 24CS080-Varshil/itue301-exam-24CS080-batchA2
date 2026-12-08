
import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";

function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [visitType, setVisitType] = useState("in-person");

  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const timeSlots = [
    "09:00", "09:30", "10:00", "10:30",
    "11:00", "11:30", "12:00", "12:30"
  ];

  // Fetch doctors from backend
  useEffect(() => {
    async function fetchDoctors() {
      try {
        const data = await apiRequest("/doctors");

        const list = Array.isArray(data)
          ? data
          : data.doctors || [];

        setDoctors(list.filter((doctor) => doctor.isAvailable));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoadingDoctors(false);
      }
    }

    fetchDoctors();
  }, []);

  // Find selected doctor
  const selectedDoctor = doctors.find(
    (doctor) => doctor._id === doctorId
  );

  // Derived fee: NOT stored in useState
  const payableFee = selectedDoctor
    ? visitType === "video"
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const data = await apiRequest("/appointments", {
        method: "POST",
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
      });

      setSuccess(
        `Appointment booked successfully. Reference: ${data.appointment.appointmentNo}`
      );
      setDoctorId("");
      setDate("");
      setTimeSlot("");
      setVisitType("in-person");
    } catch (err) {
      setError(err.message || "Unable to book appointment.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingDoctors) {
    return <p className="loading">Loading available doctors…</p>;
  }

  return (
    <main className="page-container">
      <div className="page-heading compact-heading">
        <span className="eyebrow">Patient portal</span>
        <h1>Book a visit</h1>
        <p>Select an available doctor, preferred date, and appointment type.</p>
      </div>
      <section className="form-card" aria-labelledby="booking-title">
        {success && <p className="success" role="status">{success}</p>}
        {error && <p className="error" role="alert">{error}</p>}
      <form className="booking-form" onSubmit={handleSubmit}>
        <h2 id="booking-title">Appointment details</h2>

        <label>Select Doctor</label>
        <select
          value={doctorId}
          onChange={(e) => setDoctorId(e.target.value)}
          required
        >
          <option value="">Choose Doctor</option>

          {doctors.map((doctor) => (
            <option key={doctor._id} value={doctor._id}>
              {doctor.name} - {doctor.specialization} (₹
              {doctor.consultationFee})
            </option>
          ))}
        </select>

        <label>Select Date</label>
        <input
          type="date"
          value={date}
          min={new Date().toISOString().split("T")[0]}
          onChange={(e) => setDate(e.target.value)}
          required
        />

        <label>Select Time Slot</label>
        <select
          value={timeSlot}
          onChange={(e) => setTimeSlot(e.target.value)}
          required
        >
          <option value="">Choose Time Slot</option>

          {timeSlots.map((slot) => (
            <option key={slot} value={slot}>
              {slot}
            </option>
          ))}
        </select>

        <label>Visit Type</label>
        <select
          value={visitType}
          onChange={(e) => setVisitType(e.target.value)}
        >
          <option value="in-person">In-Person</option>
          <option value="video">Video</option>
        </select>

        <div className="payable">
          Payable fee: ₹{payableFee}
        </div>

        <button type="submit" disabled={!selectedDoctor || submitting}>
          {submitting ? "Booking…" : "Book appointment"}
        </button>
      </form>
      </section>
    </main>
  );
}

export default BookAppointmentPage;
