//router: when users hit a button to go to a different page we'll just have a url to take them there

import { Link } from "react-router-dom";

function Router() {
  return (
    <nav>
      <h2>BlueMuse Cinema</h2>

      <div>
        <Link to="/">Home</Link>
        <Link to="/movies">Movies</Link>
        <Link to="/screenings">Screenings</Link>
        <Link to="/theaters">Theaters</Link>
        <Link to="/tickets">Tickets</Link>
      </div>
    </nav>
  );
}

export default Router;