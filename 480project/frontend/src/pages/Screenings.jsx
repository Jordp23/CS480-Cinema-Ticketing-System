import { useEffect, useState } from "react";
import { searchScreenings, getScreenings, getClientPayments, buyTickets, getRewards } from "../api";

// ── helpers ───────────────────────────────────────────────────

function fmt12hr(timeslot) {
  const [h, m] = timeslot.split(":");
  const hour = parseInt(h, 10);
  return `${hour % 12 || 12}:${m} ${hour >= 12 ? "PM" : "AM"}`;
}

function fmtDate(datestr) {
  return new Date(datestr + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "short", month: "short", day: "numeric",
  });
}

function seatBarColor(pct) {
  if (pct >= 90) return "#e74c3c";
  if (pct >= 70) return "#e67e22";
  return "#258ccc";
}

// ── sub-components ────────────────────────────────────────────

function SeatBar({ sold, total }) {
  const pct = Math.round((sold / total) * 100);
  const color = seatBarColor(pct);

  return (
    <div className="seat-bar">
      <div className="seat-bar-info">
        <span className="seats-left">{total - sold} seats left</span>
        <span className="seats-pct">{pct}% full</span>
      </div>
      <div className="seat-bar-track">
        <div className="seat-bar-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

function ScreeningCard({ screening, onBook }) {
  const {
    title, theater_id, screening_date, timeslot,
    max_seats, tickets_sold, available_seats,
    price, is_3d, has_sound, original_language,
  } = screening;

  const soldOut = available_seats <= 0;

  return (
    <div className={`screening-card ${soldOut ? "screening-card--sold-out" : ""}`}>
      <div className="screening-top">
        <div>
          <div className="screening-title">{title}</div>
          <div className="screening-datetime">{fmtDate(screening_date)} · {fmt12hr(timeslot)}</div>
        </div>
        <div className="screening-price">
          ${price}
          <span>per ticket</span>
        </div>
      </div>

      <div className="screening-meta">
        <span>🎭 Theater #{theater_id}</span>
        <span>🌐 {original_language}</span>
      </div>

      {(is_3d || has_sound) && (
        <div className="pill-row">
          {is_3d && <span className="pill">3D</span>}
          {has_sound && <span className="pill">Fancy Sound</span>}
        </div>
      )}

      <SeatBar sold={Number(tickets_sold)} total={Number(max_seats)} />

      <button
        className="btn-book"
        disabled={soldOut}
        onClick={() => onBook(screening)}
      >
        {soldOut ? "Sold Out" : "Book Tickets"}
      </button>
    </div>
  );
}

// ── booking modal ─────────────────────────────────────────────

function BookingModal({ screening, email, onClose, onSuccess }) {
  const [payments, setPayments] = useState([]);
  const [paymentId, setPaymentId] = useState("");
  const [numTickets, setNumTickets] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [confirmed, setConfirmed] = useState(null);

  const [rewardsInfo, setRewardsInfo] = useState(null);
  const [useReward, setUseReward] = useState(false);

  const {
    title,
    theater_id,
    screen_id,
    screening_date,
    timeslot,
    available_seats,
    price,
    is_3d,
    has_sound,
  } = screening;

  useEffect(() => {
    if (email) {
      getClientPayments(email).then(data => setPayments(Array.isArray(data) ? data : []));

      getRewards(email).then(data => {
        if (!data.error) {
          setRewardsInfo(data);
        }
      });
    }
  }, [email]);

  const rewardDiscount = useReward && rewardsInfo?.free_tickets > 0 ? price : 0;
  const totalPrice = Math.max(0, price * numTickets - rewardDiscount).toFixed(2);

  async function handleSubmit() {
    setLoading(true);
    setError(null);

    const result = await buyTickets({
      title,
      theater_id,
      screen_id,
      num_tickets: numTickets,
      email_address: email || null,
      payment_id: paymentId ? Number(paymentId) : null,
      use_reward: useReward,
    });

    setLoading(false);

    if (result.error) {
      setError(result.error);
    } else {
      setConfirmed(result);
      if (onSuccess) onSuccess();
    }
  }

  // success screen
  if (confirmed) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal modal-success" onClick={e => e.stopPropagation()}>
          <div className="success-icon">🎬</div>
          <div>
            <p className="success-title">You're all set!</p>
            <p className="success-desc">
              {confirmed.num_tickets} ticket{confirmed.num_tickets > 1 ? "s" : ""} booked for{" "}
              <strong>{title}</strong>
            </p>
          </div>

          <div className="price-summary">
            <div className="price-summary-row">
              <span>Per ticket</span>
              <span>${confirmed.price_per_ticket}</span>
            </div>

            {confirmed.used_reward && (
              <div className="price-summary-row">
                <span>Reward used</span>
                <span>1 free ticket</span>
              </div>
            )}

            <div className="price-summary-total">
              <span className="label">Total paid</span>
              <span className="value">${confirmed.total_price}</span>
            </div>
          </div>

          <button className="btn-primary" onClick={onClose}>Done</button>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>

        {/* heading */}
        <div>
          <p className="modal-eyebrow">Booking</p>
          <p className="modal-title">{title}</p>
          <p className="modal-subtitle">
            {fmtDate(screening_date)} · {fmt12hr(timeslot)} · Theater #{theater_id}
          </p>

          {(is_3d || has_sound) && (
            <div className="pill-row" style={{ marginTop: "10px" }}>
              {is_3d && <span className="pill">3D</span>}
              {has_sound && <span className="pill">Fancy Sound</span>}
            </div>
          )}
        </div>

        {/* ticket count */}
        <div className="modal-field">
          <label>Number of tickets (max {available_seats})</label>
          <input
            type="number"
            min={1}
            max={available_seats}
            value={numTickets}
            onChange={e => {
              setNumTickets(Math.max(1, Math.min(Number(e.target.value), available_seats)));
            }}
          />
        </div>

        {/* payment */}
        {email ? (
          <div className="modal-field">
            <label>Payment method</label>
            {payments.length === 0 ? (
              <p className="modal-no-payment">No payment methods on file. Add one in your account.</p>
            ) : (
              <select value={paymentId} onChange={e => setPaymentId(e.target.value)}>
                <option value="">— select —</option>
                {payments.map(p => (
                  <option key={p.payment_id} value={p.payment_id}>
                    {p.type === "credit" ? "💳 Credit" : "💳 Debit"} ···{p.card_number?.slice(-4)}
                  </option>
                ))}
              </select>
            )}
          </div>
        ) : (
          <p className="modal-guest-note">Buying as guest — no login required.</p>
        )}

        {/* rewards */}
        {email && rewardsInfo && rewardsInfo.rewards_program && (
          <div className="modal-field">
            <label>Rewards</label>

            {rewardsInfo.free_tickets > 0 ? (
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={useReward}
                  onChange={e => setUseReward(e.target.checked)}
                />
                Use 1 free ticket
              </label>
            ) : (
              <p className="modal-no-payment">
                {rewardsInfo.progress}/10 toward your next free ticket.
              </p>
            )}
          </div>
        )}

        {/* price summary */}
        <div className="price-summary">
          <div className="price-summary-row">
            <span>${price} × {numTickets}</span>
            <span>${(price * numTickets).toFixed(2)}</span>
          </div>

          {useReward && (
            <div className="price-summary-row">
              <span>Reward discount</span>
              <span>-${price}</span>
            </div>
          )}

          <div className="price-summary-total">
            <span className="label">Total</span>
            <span className="value">${totalPrice}</span>
          </div>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <button
          className="btn-primary"
          onClick={handleSubmit}
          disabled={loading || (email && (!paymentId || payments.length === 0))}
        >
          {loading ? "Processing…" : `Confirm — $${totalPrice}`}
        </button>
      </div>
    </div>
  );
}

// ── main page ─────────────────────────────────────────────────

export default function Screenings() {
  const [screenings, setScreenings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState({ title: "", date: "", time_after: "" });

  // use the same key Login.jsx saves
  const email = localStorage.getItem("loggedInEmail") || null;

  function fetchScreenings(params = {}) {
    setLoading(true);
    setError(null);
    const hasSearch = params.title || params.date || params.time_after;

    (hasSearch ? searchScreenings(params) : getScreenings())
      .then(data => {
        if (data.error) throw new Error(data.error);
        setScreenings(data);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    fetchScreenings();
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    fetchScreenings(search);
  }

  function handleReset() {
    setSearch({ title: "", date: "", time_after: "" });
    fetchScreenings();
  }

  return (
    <div className="screenings-page">
      <div className="page">
        <div className="page-header">
          <p className="eyebrow">Schedule</p>
          <h1>Now Showing</h1>
          <p>Search and book tickets for upcoming screenings</p>
        </div>

        {/* search */}
        <form className="search-form" onSubmit={handleSearch}>
          <div className="search-field search-field--wide">
            <label>Movie title</label>
            <input
              value={search.title}
              onChange={e => setSearch(s => ({ ...s, title: e.target.value }))}
              placeholder="e.g. Howl's Moving Castle"
            />
          </div>

          <div className="search-field">
            <label>Date</label>
            <input
              type="date"
              value={search.date}
              onChange={e => setSearch(s => ({ ...s, date: e.target.value }))}
            />
          </div>

          <div className="search-field">
            <label>After</label>
            <input
              type="time"
              value={search.time_after}
              onChange={e => setSearch(s => ({ ...s, time_after: e.target.value }))}
            />
          </div>

          <div className="search-actions">
            <button type="submit" className="btn-primary">Search</button>
            <button type="button" className="btn-outline" onClick={handleReset}>Reset</button>
          </div>
        </form>

        {!loading && !error && (
          <p className="results-count">
            {screenings.length} screening{screenings.length !== 1 ? "s" : ""} found
          </p>
        )}

        {loading && <p className="loading-text">Loading screenings…</p>}
        {error && <div className="alert-error">{error}</div>}

        {!loading && !error && (
          <div className="screening-grid">
            {screenings.map(s => (
              <ScreeningCard
                key={`${s.title}-${s.theater_id}-${s.screen_id}`}
                screening={s}
                onBook={setSelected}
              />
            ))}

            {screenings.length === 0 && (
              <p className="empty-text" style={{ gridColumn: "1/-1" }}>
                No screenings match your search.
              </p>
            )}
          </div>
        )}
      </div>

      {selected && (
        <BookingModal
          screening={selected}
          email={email}
          onClose={() => setSelected(null)}
          onSuccess={() => fetchScreenings(search)}
        />
      )}
    </div>
  );
}