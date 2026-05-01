import { Link, useLocation } from "react-router-dom";

// wraps react-router Link with active-state class handling
function NavLink({ to, children }) {
  const { pathname } = useLocation();
  const active = pathname === to;
  return (
    <Link to={to} className={`nav-link ${active ? "nav-link--active" : ""}`}>
      {children}
    </Link>
  );
}

function Router() {
  const name    = localStorage.getItem("loggedInName");
  const role    = localStorage.getItem("loggedInRole");
  const isAdmin = role === "admin";

  function handleLogout() {
    localStorage.removeItem("loggedInName");
    localStorage.removeItem("loggedInEmail");
    localStorage.removeItem("loggedInRole");
    window.location.href = "/";
  }

  return (
    <nav>
      <h2>BlueMuse</h2>

      <div>
        {/* <NavLink to="/">{ isAdmin ? "Dashboard" : "Home" }</NavLink> */}

        {/* client-only pages */}
        {!isAdmin && (
          <>
            <NavLink to="/">{ "Home" }</NavLink>
            <NavLink to="/stars">Stars</NavLink>
            <NavLink to="/movies">Movies</NavLink>
            <NavLink to="/screenings">Screenings</NavLink>
            <NavLink to="/theaters">Theaters</NavLink>
            <NavLink to="/tickets">Tickets</NavLink>
          </>
        )}

        {/* admin-only pages */}
        {isAdmin && (
          <>
            <NavLink to="/admin/schedule">Schedule</NavLink>
            <NavLink to="/admin/capacity">Capacity</NavLink>
            <NavLink to="/admin/analytics">Analytics</NavLink>
            <NavLink to="/theaters">Theaters</NavLink>
            <NavLink to="/movies">Movies</NavLink>
            <NavLink to="/stars">Stars</NavLink>
            <NavLink to="/">{ "Dashboard" }</NavLink>
          </>
        )}

        {/* auth section */}
        {name ? (
          <>
            <span className={`nav-badge ${isAdmin ? "nav-badge--admin" : "nav-badge--client"}`}>
              {isAdmin ? "🔐" : "👤 Logged in as"} {name}
            </span>
            {!isAdmin && <NavLink to="/account">Account</NavLink>}
            <button className="logout-btn" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <NavLink to="/login">Login</NavLink>
        )}
      </div>
    </nav>
  );
}

export default Router;