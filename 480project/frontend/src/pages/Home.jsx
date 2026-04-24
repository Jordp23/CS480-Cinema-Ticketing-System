import { Link } from "react-router-dom";
//frog:>
import frog from "../assets/frog.jpg";
//sg
import windrises from "../assets/windrises.jpg";

function Home() {
  return (
    <div className="home-page">
      <section className="hero">
            <img src={frog} className="floating-frog" alt="" />
            <img src={windrises} className="floating-windrises" alt="" />
            <p className="eyebrow">Your next movie night here.</p>
            <h1>Welcome to BlueMuse</h1>
            <p className="hero-text">
                Find films, check showtimes, and get your tickets.
            </p>

            <div className="home-actions">
                <Link to="/movies">Browse Movies</Link>
                <Link to="/screenings">See Showtimes</Link>
            </div>
            </section>

      <section className="home-cards">
        <div className="home-card">
          <h3>Movies</h3>
          <p>See what’s playing and get details about each film.</p>
        </div>

        <div className="home-card">
          <h3>Showtimes</h3>
          <p>Find when and where each movie is showing.</p>
        </div>

        <div className="home-card">
          <h3>Theaters</h3>
          <p>Explore theater spaces, seating, and features.</p>
        </div>

        <div className="home-card">
          <h3>Tickets</h3>
          <p>View ticket activity for each screening.</p>
        </div>
      </section>
    </div>
  );
}

export default Home;