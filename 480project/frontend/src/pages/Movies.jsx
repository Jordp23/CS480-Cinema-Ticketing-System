
// function Movies() {
//     return <h1>Movies</h1>;
//   }
  
//   export default Movies;

import { useEffect, useState } from "react";
import { getMovies } from "../api";

// *** TODO: INSERT POSTERS ***
import bpImg from "../assets/black_panther.png"
import heronImg from "../assets/boy_heron.png"
import gotgImg from "../assets/gotg3.jpg"
import duneImg from "../assets/dune2.jpg"
import howlImg from "../assets/howls.png"
import totoroImg from "../assets/totoro.png"
import princessImg from "../assets/mononoke.png"
import spiderImg from "../assets/spider-man.png"

// map each movie title (must match exactly what's in the DB) to its imported image
const POSTER_MAP = {
  "Black Panther": bpImg,
  "The Boy and the Heron": heronImg,
  "Guardians of the Galaxy Vol. 3": gotgImg,
  "Dune: Part Two": duneImg,
  "Howl's Moving Castle": howlImg,
  "My Neighbor Totoro": totoroImg,
  "Princess Mononoke": princessImg,
  "Spider-Man: No Way Home": spiderImg,
};

// fallback_poster
const FALLBACK_POSTER = "https://placehold.co/300x450?text=No+Poster";

function Movies() {
  const [movies, setMovies]       = useState([]);
  const [selected, setSelected]   = useState(null);

  useEffect(() => {
    getMovies()
      .then((data) => {
        setMovies(data);
        setSelected(data[0] ?? null);
      })
      .catch((err) => console.error(err)); // debugging purposes
  }, []);

  return (
    <div className="movies-page">
      <h1>Now Showing</h1>

      {/* horizontal poster scroller */}
      <div className="poster-track">
        {movies.map((movie) => (
          <div
            key={movie.title}
            className={`poster-card ${selected?.title === movie.title ? "poster-card--active" : ""}`}
            onClick={() => setSelected(movie)}
          >
            <img
              src={POSTER_MAP[movie.title] ?? FALLBACK_POSTER}
              alt={movie.title}
              className="poster-img"
            />
            <p className="poster-title">{movie.title}</p>
          </div>
        ))}
      </div>

      {/* info panel shown below the scroller for whichever poster is selected */}
      {selected && (
        <div className="movie-info-panel">
          <h2>{selected.title}</h2>
          <div className="movie-info-grid">
            <span className="info-label">Release Date</span>
            <span>{selected.date}</span>

            <span className="info-label">Runtime</span>
            <span>{selected.runtime} min</span>

            <span className="info-label">Language</span>
            <span>{selected.original_language}</span>

            <span className="info-label">Studio</span>
            <span>{selected.major_studio ? "Major Studio" : "Independent"}</span>

            <span className="info-label">Languages</span>
            <span>{selected.languages?.join(", ") || "—"}</span>

            <span className="info-label">Directors</span>
            <span>{selected.directors?.join(", ") || "—"}</span>

            <span className="info-label">Writers</span>
            <span>{selected.writers?.join(", ") || "—"}</span>

            <span className="info-label">Producers</span>
            <span>{selected.producers?.join(", ") || "—"}</span>

            <span className="info-label">Cast</span>
            <span>
              {selected.actors?.map((a) => `${a.name} as ${a.character}`).join(", ") || "—"}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default Movies;