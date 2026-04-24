const API_URL = import.meta.env.VITE_API_URL;

export async function getMovies() {
  const response = await fetch(`${API_URL}/movies`);
  return response.json();
}
