
import NavBar from "../components/NavBar";

function DoctorPanel() {
  return (
    <>
      <NavBar />

      <div className="page-container">
        <h1>Doctor Panel</h1>
        <h2>Appointment Status Updates</h2>
        <p>
          Doctor tools will be available here to manage appointment statuses.
        </p>
      </div>
    </>
  );
}

export default DoctorPanel;
