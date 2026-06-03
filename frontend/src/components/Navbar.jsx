import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="nav-logo">
        Help Desk
      </Link>

      <div className="nav-links">
        {user ? (
          <>
            <Link to="/tickets">Tickets</Link>
            <Link to="/tickets/new">Create Ticket</Link>

            {(user.role === "ADMIN" || user.role === "AGENT") && (
              <Link to="/dashboard">Dashboard</Link>
            )}

            <span>{user.full_name} ({user.role})</span>
            <button onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;