
import { useEffect, useState } from "react";

function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAlerts = async () => {
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/complaints"
      );

      if (!response.ok) {
        throw new Error("Unable to fetch city alerts");
      }

      const data = await response.json();

      setAlerts(data);
      setError("");
    } catch (err) {
      setError("Unable to connect to the complaint database.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();

    const interval = setInterval(fetchAlerts, 15000);

    return () => clearInterval(interval);
  }, []);

  const getPriorityClass = (priority) => {
    return (priority || "Medium").toLowerCase();
  };

  const formatTime = (date) => {
    if (!date) return "Recently reported";

    const minutes = Math.floor(
      (Date.now() - new Date(date).getTime()) / 60000
    );

    if (!Number.isFinite(minutes) || minutes < 0) {
      return "Recently reported";
    }

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} minutes ago`;

    const hours = Math.floor(minutes / 60);

    if (hours < 24) return `${hours} hours ago`;

    return `${Math.floor(hours / 24)} days ago`;
  };

  return (
    <section className="alerts-section" id="alerts">
      <div className="section-heading">
        <div>
          <h2>Recent City Alerts</h2>
          <p>Latest reported city incidents</p>
        </div>

        <span className="demo-label">LIVE DATABASE</span>
      </div>

      <div className="alerts-list">

        {loading && (
          <p>Loading city alerts...</p>
        )}

        {error && (
          <p>{error}</p>
        )}

        {!loading && !error && alerts.length === 0 && (
          <p>No civic complaints reported yet.</p>
        )}

        {!loading && !error && alerts.map((alert) => (
          <div className="alert-card" key={alert.id}>

            <div>
              <span className="alert-type">
                {alert.category}
              </span>

              <h3>{alert.title}</h3>

              <p>
                {alert.location} · {formatTime(alert.created_at)}
              </p>

              <p>
                Status: {alert.status}
              </p>
            </div>

            <span
              className={`priority ${getPriorityClass(alert.priority)}`}
            >
              {alert.priority || "Medium"} Priority
            </span>

          </div>
        ))}

      </div>
    </section>
  );
}

export default Alerts;
