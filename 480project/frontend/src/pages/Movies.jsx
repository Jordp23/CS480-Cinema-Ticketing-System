
// function Movies() {
//     return <h1>Movies</h1>;
//   }
  
//   export default Movies;

import { useEffect, useState } from "react";
import { getMovies } from "../api";

function Movies() {
  const [movies, setMovies] = useState([]);

  useEffect(() => {
    getMovies()
      .then((data) => setMovies(data))
      .catch((error) => console.log(error));
  }, []);

  return (
    <div className="movies-page">
      <h1>Movies</h1>

      {movies.map((movie) => (
        <div key={movie.title}>
          <p>{movie.title}</p>
        </div>
      ))}
    </div>
  );
}

export default Movies;