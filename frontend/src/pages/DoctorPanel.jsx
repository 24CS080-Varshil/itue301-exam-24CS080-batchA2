
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";
import { useAuth } from "../context/useAuth";

function DoctorPanel() {
  const [doctor, setDoctor] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");
  const [updatingAvailability, setUpdatingAvailability] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const nextStatus = {
    booked: "checked-in",
    "checked-in": "in-consultation",
    "in-consultation": "completed",
  };

  useEffect(() => {
    async function fetchAppointments() {
      try {
        const data = await apiRequest("/appointments/doctor");
        setDoctor(data.doctor || null);
        setAppointments(data.appointments || []);
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate("/", { replace: true });
          return;
        }
        setError(err.message || "Unable to load appointments.");
      } finally {
        setLoading(false);
      }
    }

    fetchAppointments();
  }, [logout, navigate]);

  async function advanceStatus(appointment) {
    const status = nextStatus[appointment.status];
    if (!status) return;

    try {
      setError("");
      setUpdatingId(appointment._id);
      const data = await apiRequest(`/appointments/${appointment._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setAppointments((current) => current.map((item) => (
        item._id === appointment._id ? data.appointment : item
      )));
    } catch (err) {
      setError(err.message || "Unable to update appointment status.");
    } finally {
      setUpdatingId("");
    }
  }

  async function toggleAvailability() {
    if (!doctor) return;

    try {
      setError("");
      setUpdatingAvailability(true);
      const data = await apiRequest(`/doctors/${doctor._id}`, {
        method: "PATCH",
      });
      setDoctor(data.doctor);
    } catch (err) {
      setError(err.message || "Unable to update availability.");
    } finally {
      setUpdatingAvailability(false);
    }
  }

  if (loading) return <p className="loading">Loading your schedule…</p>;

  return (
    <main className="content-container">
      <div className="page-heading">
        <span className="eyebrow">Doctor workspace</span>
        <h1>Appointment schedule</h1>
        <p>Move each appointment through its consultation status and control availability for new bookings.</p>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {doctor && (
        <section className="availability-bar" aria-label="Doctor availability">
          <div>
            <strong>{doctor.name}</strong>
            <span>{doctor.isAvailable ? "Accepting new appointments" : "Not accepting new appointments"}</span>
          </div>
          <button onClick={toggleAvailability} disabled={updatingAvailability}>
            {updatingAvailability
              ? "Updating…"
              : doctor.isAvailable
                ? "Set unavailable"
                : "Set available"}
          </button>
        </section>
      )}
      {appointments.length === 0 ? (
        <div className="empty-state">No appointments are currently assigned to your profile.</div>
      ) : (
        <div className="doctor-grid">
          {appointments.map((appointment) => {
            const next = nextStatus[appointment.status];
            return (
              <article className="doctor-card" key={appointment._id}>
                <div className="card-header">
                  <div>
                    <span className="eyebrow">{appointment.timeSlot}</span>
                    <h2>{appointment.patientId?.name || "Patient"}</h2>
                  </div>
                  <span className={`status-badge status-${appointment.status}`}>
                    {appointment.status}
                  </span>
                </div>
                <p>{new Date(appointment.date).toLocaleDateString("en-GB", { timeZone: "UTC" })}</p>
                <p>{appointment.patientId?.phone || "No phone number"}</p>
                <p className="muted">{appointment.visitType} visit · {appointment.appointmentNo}</p>
                {next ? (
                  <button
                    onClick={() => advanceStatus(appointment)}
                    disabled={updatingId === appointment._id}
                  >
                    {updatingId === appointment._id ? "Updating…" : `Mark as ${next}`}
                  </button>
                ) : (
                  <p className="muted">No further status update is available.</p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}

export default DoctorPanel;
