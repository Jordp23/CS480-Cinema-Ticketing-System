import { useState } from "react";
import { createClient } from "../api";

function Login() {
  const [showNewProfile, setShowNewProfile] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [adminEmail, setAdminEmail] = useState("");

  //registering new client - this r just empty states
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [interests, setInterests] = useState("");
  const [rewards, setRewards] = useState(false);

  const [message, setMessage] = useState("");

  return (
    <div className="page">
      <section className="page-header">
        <h1>Welcome Back</h1>
        <p>Sign in to continue, or create a profile if you’re new.</p>
      </section>

      {!showNewProfile ? (
        <section className="login-grid">
          
          <form className="form-card" onSubmit={handleLogin}>
            <h2>Client Sign In</h2>
            <p className="form-note">Enter your email to find your profile.</p>

            <label>Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              required
            />

            <button type="submit">Continue</button>

            {message && <p className="form-message">{message}</p>}

            <p className="switch-text">
              New here?{" "}
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  setMessage("");
                  setShowNewProfile(true);
                }}
              >
                Create a profile
              </button>
            </p>
          </form>

          <div className="form-card admin-card">
            <h2>Admin Sign In</h2>
            <p className="form-note">For BlueMuse staff access.</p>

            <label>Admin Email</label>
            <input
            type="email"
            placeholder="admin@bluemuse.com"
            value={adminEmail}
            onChange={(e) => setAdminEmail(e.target.value)}
            required
            />
            <button type="button" onClick={handleAdminLogin}>Continue as Admin</button>
          </div>
        </section>

      ) : (
        <section className="single-form-wrap">
          
          <form className="form-card" onSubmit={handleCreateProfile}>
            <h2>Create Your Profile</h2>
            <p className="form-note">Tell us a little about you.</p>

            <label>Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <label>Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <label>Address</label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />

            <label>What kind of movies do you like?</label>
            <textarea
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
            />

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={rewards}
                onChange={(e) => setRewards(e.target.checked)}
              />
              Join BlueMuse Rewards
            </label>

            <button type="submit">Create Profile</button>

            {message && <p className="form-message">{message}</p>}

            <p className="switch-text">
              Already have a profile?{" "}
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  setMessage("");
                  setShowNewProfile(false);
                }}
              >
                Go back
              </button>
            </p>
          </form>
        </section>
      )}
    </div>
  );

//this is to create the user profile- it sends the form data to createClient() in api.js
//api.js sends a POST request to the Flask /clients route in application.py
//application.py reads the JSON, then runs the SQL INSERT into the Client table
//so login -> api.js -> application 

  function handleCreateProfile(e) {
    e.preventDefault();

    createClient({
      email,
      name,
      address,
      interests,
      rewards,
    })
      .then((data) => {
        if (data.error) {
          setMessage(data.error);
        } else {
          localStorage.setItem("loggedInName", name);
          localStorage.setItem("loggedInEmail", email);
          window.location.href = "/";
        }
      })
      .catch(() => setMessage("Something went wrong."));
  }

  //this is for loigging in as an existing user, no need for request just send this to sql for executtion
  function handleLogin(e) {
    e.preventDefault();

    fetch(`${import.meta.env.VITE_API_URL}/clients/${loginEmail}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setMessage("No account found.");
        } else {
          localStorage.setItem("loggedInName", data.name);
          localStorage.setItem("loggedInEmail", data.email);
          window.location.href = "/";
        }
      })
      .catch(() => setMessage("Login failed."));
  }

  //same thing as above
  function handleAdminLogin() {
    fetch(`${import.meta.env.VITE_API_URL}/admin/${adminEmail}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setMessage("Admin not found.");
        } else {
          localStorage.setItem("loggedInName", "Admin");
          localStorage.setItem("loggedInEmail", adminEmail);
          window.location.href = "/";
        }
      })
      .catch(() => setMessage("Admin login failed."));
  }
}

export default Login;