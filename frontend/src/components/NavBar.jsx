
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function NavBar() {
  const { token, role, user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <nav className="navbar">
      <Link to="/" className="brand">MediSlot</Link>

      <div className="nav-links">
        {token && (
          <>
            <Link to="/book">Book Appointment</Link>
            <Link to="/my-appointments">My Appointments</Link>

            {role === "doctor" && (
              <Link to="/doctor">Doctor Panel</Link>
            )}

            <span className="welcome">
              Hi, {user?.name}
            </span>

            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          </>
        )}

        {!token && <Link to="/">Login</Link>}
      </div>
    </nav>
  );
}

export default NavBar;
