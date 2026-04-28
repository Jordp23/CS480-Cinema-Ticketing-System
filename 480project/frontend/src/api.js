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

//this is to login i didnt know they needed a pass...lol
export async function loginClient(logininfo) {
  const response = await fetch(`${API_URL}/login/client`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(logininfo),
  });

  return response.json();
}

export async function loginAdmin(logininfo) {
  const response = await fetch(`${API_URL}/login/admin`, {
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
    const response = await fetch(`${API_URL}/clients/${email}/payments`);
    return response.json();
  }
  
  //add cred card for client
  export async function addCreditPayment(email, paymentinfo) {
    const response = await fetch(`${API_URL}/clients/${email}/payments/credit`, {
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
    const response = await fetch(`${API_URL}/clients/${email}/payments/debit`, {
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
      `${API_URL}/payments/${paymentId}?email=${encodeURIComponent(email)}`,
      {
        method: "DELETE",
      }
    );
  
    return response.json();
  }
