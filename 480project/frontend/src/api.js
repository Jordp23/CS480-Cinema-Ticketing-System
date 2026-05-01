// const API_URL = import.meta.env.VITE_API_URL;

// export async function getMovies() {
//   const response = await fetch(`http://127.0.0.1:5000/movies`);
//   return response.json();
// }

//Hheres that layer that prepares a json object for the application layer (so the flask + sql stuff)
export async function createClient(clientinfo) {
  const response = await fetch(`http://127.0.0.1:5000/clients`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(clientinfo),
  });

  return response.json();
}

//this is to login i didnt know they needed a pass...lol
export async function loginClient(logininfo) {
  const response = await fetch(`http://127.0.0.1:5000/login/client`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(logininfo),
  });

  return response.json();
}

export async function loginAdmin(logininfo) {
  const response = await fetch(`http://127.0.0.1:5000/login/admin`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(logininfo),
  });

  return response.json();
}

//this is to getch all the paymenet methods BASED on the client
export async function getClientPayments(email) {
    const response = await fetch(`http://127.0.0.1:5000/clients/${email}/payments`);
    return response.json();
  }
  
  //add cred card for client
  export async function addCreditPayment(email, paymentinfo) {
    const response = await fetch(`http://127.0.0.1:5000/clients/${email}/payments/credit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(paymentinfo),
    });
  
    return response.json();
  }
  
   //add deb card for client
  export async function addDebitPayment(email, paymentinfo) {
    const response = await fetch(`http://127.0.0.1:5000/clients/${email}/payments/debit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(paymentinfo),
    });
  
    return response.json();
  }
  
  //deletes pm
  export async function deletePayment(paymentId, email) {
    const response = await fetch(
      `http://127.0.0.1:5000/payments/${paymentId}?email=${encodeURIComponent(email)}`,
      {
        method: "DELETE",
      }
    );
  
    return response.json();
  }

// gets Theaters 
export async function getTheaters() {
  const response = await fetch(`http://127.0.0.1:5000/theaters`);
  return response.json();
}
 
// gets Screenings
export async function getScreenings() {
  const response = await fetch(`http://127.0.0.1:5000/screenings`);
  return response.json();
}
 
// searchparams: { title, date, time_after }
export async function searchScreenings(searchparams = {}) {
  const params = new URLSearchParams();
  if (searchparams.title)      params.append("title",      searchparams.title);
  if (searchparams.date)       params.append("date",       searchparams.date);
  if (searchparams.time_after) params.append("time_after", searchparams.time_after);
 
  const response = await fetch(`http://127.0.0.1:5000/screenings/search?${params.toString()}`);
  return response.json();
}
 
 
// Ticket booking
// ticketinfo: { title, theater_id, screen_id, num_tickets, payment_id?, email_address? }
export async function buyTickets(ticketinfo) {
  const response = await fetch(`http://127.0.0.1:5000/tickets`, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify(ticketinfo),
  });
  return response.json();
}
 
 
// Admin stuff

// screeninginfo: { title, theater_id, screening_date, timeslot }
export async function createScreening(screeninginfo) {
  const response = await fetch(`http://127.0.0.1:5000/admin/screenings`, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify(screeninginfo),
  });
  return response.json();
}

export async function getScreeningsCapacity() {
  const response = await fetch(`http://127.0.0.1:5000/admin/screenings/capacity`);
  return response.json();
}

export async function getAnalytics() {
  const response = await fetch(`http://127.0.0.1:5000/admin/analytics`);
  return response.json();
}

// ****************** BEGIN: Movie page ******************
export async function getMovies() {
  const response = await fetch(`http://127.0.0.1:5000/movies`);
  return response.json();
}

export async function getMovie(title) {
  const response = await fetch(`http://127.0.0.1:5000/movies/${encodeURIComponent(title)}`);
  return response.json();
}

export async function searchMovies(query) {
  const response = await fetch(`http://127.0.0.1:5000/movies/search?q=${encodeURIComponent(query)}`);
  return response.json();
}
// ****************** END: Movie page ******************

// ****************** BEGIN: Admin Analytics ******************
export async function getRevenueReport() {
  const response = await fetch(`http://127.0.0.1:5000/admin/reports/revenue`);
  return response.json();
}

export async function getOccupancyReport() {
  const response = await fetch(`http://127.0.0.1:5000/admin/reports/occupancy`);
  return response.json();
}

export async function getOccupancySummary({ theaterId, from, to } = {}) {
  const params = new URLSearchParams();
  if (theaterId) params.append("theater_id", theaterId);
  if (from)      params.append("from", from);
  if (to)        params.append("to", to);
  const response = await fetch(`http://127.0.0.1:5000/admin/reports/occupancy/summary?${params}`);
  return response.json();
}
// ****************** END: Admin Analytics ******************

// ****************** BEGIN: Movie Stars ******************
export async function getPersons() {
  const response = await fetch(`http://127.0.0.1:5000/persons`);
  return response.json();
}

export async function getPerson(name) {
  const response = await fetch(`http://127.0.0.1:5000/persons/${encodeURIComponent(name)}`);
  return response.json();
}
// ****************** END: Movie Stars ******************

// ****************** BEGIN: Tickets ******************
export async function getTickets(email) { // while buyTickets is to make an order, this is to retrieve those ticket orders for the Tickets page
  const response = await fetch(`http://127.0.0.1:5000/tickets?email=${encodeURIComponent(email)}`);
  return response.json();
}
// ****************** END: Tickets ******************

//updates pm
export async function updatePayment(paymentId, email, paymentinfo) {
    const response = await fetch(
      `http://127.0.0.1:5000/payments/${paymentId}?email=${encodeURIComponent(email)}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(paymentinfo),
      }
    );
  
    return response.json();
  }

//gets rewards progress for logged in client
export async function getRewards(email) {
  const response = await fetch(`http://127.0.0.1:5000/clients/${email}/rewards`);
  return response.json();
}
