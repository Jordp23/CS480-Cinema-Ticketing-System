import { useState } from "react";
import { createClient, loginClient, loginAdmin } from "../api";

function Login() {
  const [showNewProfile, setShowNewProfile] = useState(false);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");

  //registering new client - this r just empty states
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [interests, setInterests] = useState("");
  const [rewards, setRewards] = useState(false);

  const [clientMessage, setClientMessage] = useState("");
  const [adminMessage, setAdminMessage] = useState("");
  const [registerMessage, setRegisterMessage] = useState("");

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
            {clientMessage && <p className="form-message">{clientMessage}</p>}
            <p className="form-note">Enter your email and password.</p>

            <label>Email</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Enter password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              required
            />

            <button type="submit">Continue</button>

            <p className="switch-text">
              New here?{" "}
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  setClientMessage("");
                  setAdminMessage("");
                  setRegisterMessage("");
                  setShowNewProfile(true);
                }}
              >
                Create a profile
              </button>
            </p>
          </form>

          <form className="form-card admin-card" onSubmit={handleAdminLogin}>
            <h2>Admin Sign In</h2>
            {adminMessage && <p className="form-message">{adminMessage}</p>}
            <p className="form-note">For BlueMuse staff access.</p>

            <label>Admin Email</label>
            <input
              type="email"
              placeholder="admin@bluemuse.com"
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Enter password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              required
            />

            <button type="submit">Continue as Admin</button>
          </form>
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

            <label>Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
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

            {registerMessage && <p className="form-message">{registerMessage}</p>}

            <p className="switch-text">
              Already have a profile?{" "}
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  setClientMessage("");
                  setAdminMessage("");
                  setRegisterMessage("");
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
      password,
      interests,
      rewards,
    })
      .then((data) => {
        if (data.error) {
          setRegisterMessage(data.error);
        } else {
          localStorage.setItem("loggedInName", name);
          localStorage.setItem("loggedInEmail", email);
          localStorage.setItem("loggedInRole", "client");
          window.location.href = "/";
        }
      })
      .catch(() => setRegisterMessage("Something went wrong."));
  }

  //this is for logging in as an existing user
  function handleLogin(e) {
    e.preventDefault();

    loginClient({
      email: loginEmail,
      password: loginPassword,
    })
      .then((data) => {
        if (data.error) {
          setClientMessage(data.error);
          setAdminMessage("");
        } else {
          localStorage.setItem("loggedInName", data.name);
          localStorage.setItem("loggedInEmail", data.email);
          localStorage.setItem("loggedInRole", data.role);
          window.location.href = "/";
        }
      })
      .catch(() => setClientMessage("Login failed."));
  }

  //same thing as above but for admin
  function handleAdminLogin(e) {
    e.preventDefault();

    loginAdmin({
      email: adminEmail,
      password: adminPassword,
    })
      .then((data) => {
        if (data.error) {
          setAdminMessage(data.error);
          setClientMessage("");
        } else {
          localStorage.setItem("loggedInName", data.name);
          localStorage.setItem("loggedInEmail", data.email);
          localStorage.setItem("loggedInRole", data.role);
          window.location.href = "/";
        }
      })
      .catch(() => setAdminMessage("Admin login failed."));
  }
}

export default Login;