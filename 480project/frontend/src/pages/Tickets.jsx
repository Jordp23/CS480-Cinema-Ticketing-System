import { useEffect, useState } from "react";
import { getTickets } from "../api";

export default function Tickets() {
  const email = localStorage.getItem("loggedInEmail");

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    if (!email) { setLoading(false); return; }
    getTickets(email)
      .then(data => {
        if (data.error) throw new Error(data.error);
        setTickets(Array.isArray(data) ? data : []);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [email]);

  if (!email) {
    return (
      <div className="access-denied">
        <div className="icon">🎟️</div>
        <h2>Not logged in</h2>
        <p>Please log in to view your tickets.</p>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <p className="eyebrow">My Account</p>
        <h1>My Tickets</h1>
        <p>All your booked screenings in one place.</p>
      </div>

      {loading && <p className="loading-text">Loading tickets…</p>}
      {error && <div className="alert-error">{error}</div>}

      {!loading && !error && tickets.length === 0 && (
        <p className="empty-text">You haven't booked any tickets yet.</p>
      )}

      {!loading && !error && tickets.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {tickets.map(t => (
            <div
              key={t.order_id}
              className="panel"
              style={{
                display: "grid",
                gridTemplateColumns: "1fr auto",
                gap: "8px 24px",
                alignItems: "start"
              }}
            >
              <div>
                <p className="eyebrow" style={{ marginBottom: "4px" }}>
                  Order #{t.order_id}
                </p>

                <h2 style={{ color: "#14334c", fontWeight: 800, margin: "0 0 8px" }}>
                  {t.title}
                </h2>

                <div
                  style={{
                    display: "flex",
                    gap: "20px",
                    flexWrap: "wrap",
                    color: "#3e6784",
                    fontSize: "0.9rem"
                  }}
                >
                  <span>🎭 Theater #{t.theater_id} · Screen #{t.screen_id}</span>
                  {t.screening_date && <span>📅 {t.screening_date}</span>}
                  {t.timeslot && <span>🕐 {t.timeslot}</span>}
                  <span>🎟️ {t.num_sold} ticket{t.num_sold !== 1 ? "s" : ""}</span>
                </div>

                <p style={{ color: "#7da9c0", fontSize: "0.78rem", marginTop: "10px" }}>
                  Purchased: {new Date(t.sale_timestamp).toLocaleString()}
                </p>
              </div>

              <div style={{ textAlign: "right" }}>
                <div style={{ color: "#258ccc", fontWeight: 800, fontSize: "1.4rem" }}>
                  ${t.total_price?.toFixed(2) ?? "—"}
                </div>

                <div style={{ color: "#7da9c0", fontSize: "0.78rem" }}>
                  ${t.price_per_ticket?.toFixed(2) ?? "—"} paid per ticket
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}