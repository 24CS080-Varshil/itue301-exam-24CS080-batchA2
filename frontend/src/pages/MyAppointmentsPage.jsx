
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppointmentCard from "../components/AppointmentCard";
import { apiRequest } from "../services/api";
import { useAuth } from "../context/useAuth";

function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState("");
  const [error, setError] = useState("");

  const [status, setStatus] = useState("All");
  const [type, setType] = useState("All");

  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchAppointments() {
      try {
        setLoading(true);
        setError("");

        const data = await apiRequest("/appointments/my");

        setAppointments(
          Array.isArray(data) ? data : data.appointments || []
        );
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate("/", { replace: true });
          return;
        }

        setError("Unable to load your appointments. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    fetchAppointments();
  }, [logout, navigate]);

  // Both filters are applied to the already-fetched appointments.
  const filteredAppointments = useMemo(() => {
    return appointments.filter(
      (appointment) =>
        (status === "All" || appointment.status === status) &&
        (type === "All" || appointment.visitType === type)
    );
  }, [appointments, status, type]);

  async function handleCancel(appointmentNo) {
    try {
      setError("");

      const appointment = appointments.find(
        (item) => item.appointmentNo === appointmentNo
      );

      if (!appointment) return;

      setCancellingId(appointment._id);

      const data = await apiRequest(
        `/appointments/${appointment._id}/cancel`,
        { method: "PATCH" }
      );

      const updatedAppointment = data.appointment || data;

      setAppointments((previous) =>
        previous.map((item) =>
          item._id === appointment._id
            ? { ...item, ...updatedAppointment }
            : item
        )
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/", { replace: true });
        return;
      }

      setError(err.message || "Unable to cancel appointment.");
    } finally {
      setCancellingId("");
    }
  }

  if (loading) {
    return <p className="loading">Loading your appointments…</p>;
  }

  return (
    <main className="content-container">
      <div className="page-heading">
        <span className="eyebrow">Patient portal</span>
        <h1>My appointments</h1>
        <p>Review upcoming and previous visits, or cancel a booked appointment.</p>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="filter-container">
        <label>
          Filter by status:
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="All">All</option>
            <option value="booked">Booked</option>
            <option value="checked-in">Checked-in</option>
            <option value="in-consultation">In-consultation</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>

        <label>
          Filter by visit type:
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="All">All</option>
            <option value="in-person">In-person</option>
            <option value="video">Video</option>
          </select>
        </label>
      </div>

      {filteredAppointments.length === 0 ? (
        <p>No appointments found.</p>
      ) : (
        <div className="appointment-grid">
        {filteredAppointments.map((appointment) => (
          <AppointmentCard
            key={appointment._id || appointment.appointmentNo}
            appointmentNo={appointment.appointmentNo}
            doctorName={appointment.doctorId?.name || appointment.doctorName}
            date={appointment.date}
            timeSlot={appointment.timeSlot}
            visitType={appointment.visitType}
            status={appointment.status}
            fee={appointment.fee}
            onCancel={handleCancel}
            cancelling={cancellingId === appointment._id}
          />
        ))}
        </div>
      )}
    </main>
  );
}

export default MyAppointmentsPage;
