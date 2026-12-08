
function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
  cancelling = false,
}) {
  const statusColors = {
    booked: "#2563eb",
    "checked-in": "#0d9488",
    "in-consultation": "#ea580c",
    completed: "#16a34a",
    cancelled: "#64748b",
  };

  // Format date as DD/MM/YYYY
  const formattedDate = new Date(date).toLocaleDateString(
    "en-GB",
    {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      timeZone: "UTC",
    }
  );

  return (
    <article className="appointment-card">
      <div className="card-header">
        <h3>Appointment #{appointmentNo}</h3>

        <span
          className="status-badge"
          style={{
            backgroundColor: statusColors[status] || "#64748b",
          }}
        >
          {status}
        </span>
      </div>

      <p><strong>Doctor:</strong> {doctorName}</p>
      <p><strong>Date:</strong> {formattedDate}</p>
      <p><strong>Time:</strong> {timeSlot}</p>
      <p><strong>Visit Type:</strong> {visitType}</p>
      <p><strong>Fee:</strong> ₹{fee}</p>

      {visitType === "video" && (
        <span className="video-tag">VIDEO</span>
      )}

      {status === "booked" && (
        <button
          className="cancel-btn"
          onClick={() => onCancel(appointmentNo)}
          disabled={cancelling}
        >
          {cancelling ? "Cancelling…" : "Cancel appointment"}
        </button>
      )}
    </article>
  );
}

export default AppointmentCard;
