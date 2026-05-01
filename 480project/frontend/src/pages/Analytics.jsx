import { useEffect, useState } from "react";
import { getRevenueReport, getOccupancyReport } from "../api";

function StatCard({ label, value }) {
  return (
    <div className="stat-card">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
    </div>
  );
}

export default function Analytics() {
  const role = localStorage.getItem("loggedInRole");

  const [revenue,    setRevenue]    = useState(null);
  const [occupancy,  setOccupancy]  = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);
  const [activeTab,  setActiveTab]  = useState("revenue");

  useEffect(() => {
    Promise.all([getRevenueReport(), getOccupancyReport()])
      .then(([rev, occ]) => {
        if (rev.error) throw new Error(rev.error);
        setRevenue(rev);
        setOccupancy(Array.isArray(occ) ? occ : []);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (role !== "admin") {
    return (
      <div className="access-denied">
        <div className="icon">🚫</div>
        <h2>Admin access only</h2>
        <p>Please log in as an administrator.</p>
      </div>
    );
  }

  const maxRev = revenue?.by_movie?.length ? revenue.by_movie[0].total_revenue || 1 : 1;

  return (
    <div className="page">
      <div className="page-header">
        <p className="eyebrow">Admin</p>
        <h1>Analytics</h1>
        <p>Revenue breakdowns and occupancy rates across all screenings.</p>
      </div>

      {loading && <p className="loading-text">Loading analytics…</p>}
      {error   && <div className="alert-error">{error}</div>}

      {!loading && !error && revenue && (
        <>
          {/* summary stat cards */}
          <div className="stat-grid" style={{ marginBottom: "28px" }}>
            <StatCard label="Total orders"   value={revenue.totals.total_sales} />
            <StatCard label="Tickets sold"   value={revenue.totals.total_tickets} />
            <StatCard label="Total revenue"  value={`$${revenue.totals.total_revenue.toFixed(2)}`} />
            <StatCard
              label="Avg per order"
              value={revenue.totals.total_sales
                ? `$${(revenue.totals.total_revenue / revenue.totals.total_sales).toFixed(2)}`
                : "—"}
            />
          </div>

          {/* tab switcher */}
          <div style={{ display: "flex", gap: "12px", marginBottom: "20px" }}>
            {["revenue", "occupancy"].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={activeTab === tab ? "btn-primary" : "btn-outline"}
                style={{ textTransform: "capitalize" }}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* revenue tab */}
          {activeTab === "revenue" && (
            <div className="analytics-sections">

              {/* revenue by movie bar chart */}
              <div className="panel">
                <h3>Revenue by Movie</h3>
                {revenue.by_movie.length === 0 ? (
                  <p className="empty-text">No sales data yet.</p>
                ) : (
                  <div className="bar-chart">
                    {revenue.by_movie.map(m => {
                      const pct = Math.round((m.total_revenue / maxRev) * 100);
                      return (
                        <div key={m.title} className="bar-row">
                          <div className="bar-label">{m.title}</div>
                          <div className="bar-track">
                            <div className="bar-fill" style={{ width: `${pct}%` }} />
                          </div>
                          <div className="bar-value">${m.total_revenue.toFixed(2)}</div>
                          <div className="bar-meta">{m.total_tickets} tickets</div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* revenue by theater table */}
              <div className="panel">
                <h3>Revenue by Theater</h3>
                {revenue.by_theater.length === 0 ? (
                  <p className="empty-text">No sales data yet.</p>
                ) : (
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Theater</th>
                          <th>Tickets Sold</th>
                          <th>Total Revenue</th>
                          <th>Avg Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        {revenue.by_theater.map(t => (
                          <tr key={t.theater_id}>
                            <td className="td-title">Theater #{t.theater_id}</td>
                            <td>{t.total_tickets}</td>
                            <td className="td-accent">${t.total_revenue.toFixed(2)}</td>
                            <td>{t.avg_price ? `$${Number(t.avg_price).toFixed(2)}` : "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* occupancy tab */}
          {activeTab === "occupancy" && (
            <div className="panel">
              <h3>Occupancy by Screening</h3>
              {occupancy.length === 0 ? (
                <p className="empty-text">No screening data yet.</p>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Movie</th>
                        <th>Theater</th>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Tickets Sold</th>
                        <th>Seats Left</th>
                        <th>Occupancy</th>
                      </tr>
                    </thead>
                    <tbody>
                      {occupancy.map((s, i) => {
                        const pct   = s.occupancy_pct;
                        const color = pct >= 80 ? "#e74c3c" : pct >= 50 ? "#f39c12" : "#27ae60";
                        return (
                          <tr key={i}>
                            <td className="td-title">{s.title}</td>
                            <td>Theater #{s.theater_id}</td>
                            <td className="td-nowrap">{s.screening_date}</td>
                            <td className="td-nowrap">{s.timeslot}</td>
                            <td>{s.tickets_sold}</td>
                            <td>{s.seats_remaining}</td>
                            <td>
                              <div className="occ-bar">
                                <div className="occ-bar-track">
                                  <div
                                    className="occ-bar-fill"
                                    style={{ width: `${pct}%`, backgroundColor: color }}
                                  />
                                </div>
                                <span className="occ-pct" style={{ color }}>{pct}%</span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}