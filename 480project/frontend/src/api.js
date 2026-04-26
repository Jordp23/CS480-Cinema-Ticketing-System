const API_URL = import.meta.env.VITE_API_URL;

export async function getMovies() {
  const response = await fetch(`${API_URL}/movies`);
  return response.json();
}

//Hheres that layer that prepares a json object for the application layer (so the flask + sql stuff)
export async function createClient(clientinfo) {
  const response = await fetch(`${API_URL}/clients`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(clientinfo),
  });

  return response.json();
}
