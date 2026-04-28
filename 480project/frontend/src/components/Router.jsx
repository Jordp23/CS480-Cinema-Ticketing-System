//router: when users hit a button to go to a different page we'll just have a url to take them there

import { Link } from "react-router-dom";

function Router() {
    const loggedInName = localStorage.getItem("loggedInName");
    return (
      <nav>
        <h2>BlueMuse</h2>
  
        <div>
          <Link to="/">Home</Link>
          <Link to="/movies">Movies</Link>
          <Link to="/screenings">Screenings</Link>
          <Link to="/theaters">Theaters</Link>
          <Link to="/tickets">Tickets</Link>
        {/* this one looks more complicated but thats bc we're rerrouting to the home page and setting a new button there */}
          {loggedInName ? (
            <>
            <Link to="/account">Account</Link>
                <span className="logged-in-text">
                Logged in as {loggedInName}
                </span>

                <button
                className="logout-btn"
                onClick={() => {
                    localStorage.removeItem("loggedInName");
                    localStorage.removeItem("loggedInEmail");
                    window.location.href = "/";
                }}
                >
                Logout
                </button>
            </>
            ) : (
            <Link to="/login">Login</Link>
            )}
        </div>
      </nav>
    );
  }

export default Router;