
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

function NavBar() {
  const { token, role, user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <nav className="navbar">
      <Link to={token && role === "doctor" ? "/doctor" : token ? "/book" : "/"} className="brand">
        <span className="brand-mark">M</span>
        MediSlot
      </Link>

      <div className="nav-links">
        {token && (
          <>
            {role === "patient" && (
              <>
                <Link to="/book">Book Appointment</Link>
                <Link to="/my-appointments">My Appointments</Link>
              </>
            )}

            {role === "doctor" && (
              <Link to="/doctor">Doctor Panel</Link>
            )}

            <span className="welcome" title={role}>
              {user?.name}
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
