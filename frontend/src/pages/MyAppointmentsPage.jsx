
import { useEffect, useState } from "react";
import AppointmentCard from "../components/AppointmentCard";
import { apiRequest } from "../services/api";

function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchAppointments() {
    try {
      const data = await apiRequest("/appointments/my");

      setAppointments(
        Array.isArray(data) ? data : data.appointments || []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAppointments();
  }, []);

  async function handleCancel(appointmentNo) {
    if (!window.confirm("Cancel this appointment?")) return;

    try {
      await apiRequest(`/appointments/${appointmentNo}/cancel`, {
        method: "PATCH",
      });

      fetchAppointments();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p className="loading">Loading appointments...</p>;

  return (
    <div className="content-container">
      <h1>My Appointments</h1>

      {error && <p className="error">{error}</p>}

      {appointments.length === 0 && (
        <p>No appointments found.</p>
      )}

      <div className="appointment-grid">
        {appointments.map((appointment) => (
          <AppointmentCard
            key={appointment.appointmentNo}
            appointmentNo={appointment.appointmentNo}
            doctorName={appointment.doctorId?.name || "Doctor"}
            date={appointment.date}
            timeSlot={appointment.timeSlot}
            visitType={appointment.visitType}
            status={appointment.status}
            fee={appointment.fee}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  );
}

export default MyAppointmentsPage;
