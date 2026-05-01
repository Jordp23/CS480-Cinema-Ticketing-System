import { useEffect, useState } from "react";
import { getPersons, getPerson } from "../api";

export default function Person() {
  const [persons,  setPersons]  = useState([]);
  const [selected, setSelected] = useState(null);
  const [profile,  setProfile]  = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [profLoad, setProfLoad] = useState(false);

  useEffect(() => {
    getPersons()
      .then(data => setPersons(Array.isArray(data) ? data : []))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  function handleSelect(person) {
    setSelected(person);
    setProfLoad(true);
    getPerson(person.name)
      .then(data => setProfile(data))
      .catch(err => console.error(err))
      .finally(() => setProfLoad(false));
  }

  return (
    <div className="page">
      <div className="page-header">
      <p className="eyebrow">Cast & Crew</p>
      <h1>Stars</h1>
      <p>Browse directors, writers, producers, and actors.</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: "24px", alignItems: "start" }}>

        {/* left: person list */}
        <div className="panel" style={{ padding: "16px" }}>
          {loading && <p className="loading-text">Loading…</p>}
          {persons.map(p => (
            <div
              key={p.name}
              onClick={() => handleSelect(p)}
              style={{
                padding: "12px 16px",
                borderRadius: "12px",
                cursor: "pointer",
                background: selected?.name === p.name ? "#e2f4ff" : "transparent",
                borderLeft: selected?.name === p.name ? "3px solid #258ccc" : "3px solid transparent",
                marginBottom: "4px",
                transition: "background 0.15s",
              }}
            >
              <div style={{ fontWeight: 700, color: "#14334c", fontSize: "0.95rem" }}>{p.name}</div>
              <div style={{ color: "#7da9c0", fontSize: "0.78rem" }}>{p.birthday}</div>
            </div>
          ))}
        </div>

        {/* right: profile panel */}
        <div>
          {!selected && (
            <div className="panel" style={{ textAlign: "center", color: "#7da9c0" }}>
              Select a person to view their profile.
            </div>
          )}

          {profLoad && <p className="loading-text">Loading profile…</p>}

          {!profLoad && profile && (
            <div className="panel">
              <p className="eyebrow" style={{ marginBottom: "4px" }}>Profile</p>
              <h2 style={{ color: "#14334c", fontWeight: 800, margin: "0 0 4px" }}>{profile.name}</h2>
              <p style={{ color: "#7da9c0", fontSize: "0.85rem", marginBottom: "16px" }}>Born {profile.birthday}</p>
              <p style={{ color: "#3e6784", lineHeight: 1.6, marginBottom: "24px" }}>{profile.biography}</p>

              {/* filmography */}
              {[
                { label: "Directed",  items: profile.directed,  render: t => t },
                { label: "Written",   items: profile.written,   render: t => t },
                { label: "Produced",  items: profile.produced,  render: t => t },
              ].map(({ label, items, render }) => items?.length > 0 && (
                <div key={label} style={{ marginBottom: "16px" }}>
                  <div style={{ color: "#1978b7", fontWeight: 800, fontSize: "0.85rem",
                                textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "8px" }}>
                    {label}
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                    {items.map(item => (
                      <span key={item} style={{
                        background: "#e2f4ff", border: "1px solid #add5ef",
                        borderRadius: "999px", padding: "4px 14px",
                        color: "#14334c", fontSize: "0.85rem", fontWeight: 600
                      }}>
                        {render(item)}
                      </span>
                    ))}
                  </div>
                </div>
              ))}

              {profile.acted_in?.length > 0 && (
                <div style={{ marginBottom: "16px" }}>
                  <div style={{ color: "#1978b7", fontWeight: 800, fontSize: "0.85rem",
                                textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "8px" }}>
                    Acting Roles
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                    {profile.acted_in.map(a => (
                      <span key={a.title + a.character} style={{
                        background: "#e2f4ff", border: "1px solid #add5ef",
                        borderRadius: "999px", padding: "4px 14px",
                        color: "#14334c", fontSize: "0.85rem", fontWeight: 600
                      }}>
                        {a.title} <span style={{ color: "#7da9c0" }}>as {a.character}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* awards */}
              {profile.awards?.length > 0 && (
                <div>
                  <div style={{ color: "#1978b7", fontWeight: 800, fontSize: "0.85rem",
                                textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "8px" }}>
                    Awards
                  </div>
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Award</th>
                          <th>Year</th>
                          <th>Role</th>
                          <th>Movie</th>
                        </tr>
                      </thead>
                      <tbody>
                        {profile.awards.map((a, i) => (
                          <tr key={i}>
                            <td className="td-title">🏆 {a.award}</td>
                            <td>{a.year}</td>
                            <td>{a.role}</td>
                            <td>{a.title}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}