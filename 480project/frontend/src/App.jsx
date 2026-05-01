//here is how we import images, ill leave this here in case we do end up doing so, they come from assets
//this is our routing page
// import reactLogo from './assets/react.svg'
// import viteLogo from './assets/vite.svg'
// import heroImg from './assets/hero.png'

import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navigationbar from "./components/Router";

import Home from "./pages/Home";
import Movies from "./pages/Movies";
import Screenings from "./pages/Screenings";
import Theaters from "./pages/Theaters";
import Tickets from "./pages/Tickets";
import Login from "./pages/Login";
import Account from "./pages/Account";
import AdminDashboard from "./pages/AdminDashboard";
import ScheduleScreening from "./pages/ScheduleScreening";
import CapacityMonitor   from "./pages/CapacityMonitor";
import Analytics from "./pages/Analytics";
import Stars from "./pages/Stars";

// helper function to redirect based on role (user/admin)
function AdminRedirect() {
  const role = localStorage.getItem("loggedInRole");
  return role === "admin" ? <Navigate to="/admin" replace /> : <Home />;
}

function App() {
  return (
    <BrowserRouter>
      <Navigationbar />

      <main>
        <Routes>
          <Route path="/" element={<AdminRedirect />} />
          <Route path="/movies" element={<Movies />} />
          <Route path="/screenings" element={<Screenings />} />
          <Route path="/theaters" element={<Theaters />} />
          <Route path="/tickets" element={<Tickets />} />
          <Route path="/login" element={<Login />} />
          <Route path="/account" element={<Account />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/schedule"  element={<ScheduleScreening />} />
          <Route path="/admin/capacity"  element={<CapacityMonitor />} />
          <Route path="/admin/analytics" element={<Analytics />} />
          <Route path="/stars" element={<Stars />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;








// import './App.css'
// import { useEffect, useState } from "react";
// import { getMovies } from "./api";


// function App() {
//   const [movies, setMovies] = useState([]); //movies empty, runs throughset movie, now it has the query result

//   useEffect(() => {
//     //when react gets to this function, i'll trigger the /movies fetch statement in api.js and grabs the URl set in .env
//     getMovies()
//       .then((data) => setMovies(data))
//       .catch((error) => console.log(error));
//   }, []);

//   return (
//     <div>
//       <h1>Movies!</h1>
//       {movies.map((movie) => (
//         <div key={movie.movieid}>
//           <p>{movie.title}</p>
//         </div>
//       ))}
//     </div>
//   );
// }

// export default App;