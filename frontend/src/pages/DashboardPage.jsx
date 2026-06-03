import { useEffect, useState } from "react";
import api from "../api/axios";

function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [ticketsByStatus, setTicketsByStatus] = useState([]);
  const [ticketsByPriority, setTicketsByPriority] = useState([]);
  const [ticketsByAgent, setTicketsByAgent] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    setLoading(true);
    setError("");

    try {
      const [
        statsResponse,
        statusResponse,
        priorityResponse,
        agentResponse,
      ] = await Promise.all([
        api.get("/dashboard/stats"),
        api.get("/dashboard/tickets-by-status"),
        api.get("/dashboard/tickets-by-priority"),
        api.get("/dashboard/tickets-by-agent"),
      ]);

      setStats(statsResponse.data);
      setTicketsByStatus(statusResponse.data);
      setTicketsByPriority(priorityResponse.data);
      setTicketsByAgent(agentResponse.data);
    } catch (error) {
      setError("Could not load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return <p>Loading dashboard...</p>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p className="muted">
            Monitor ticket volume, resolution time, and support workload.
          </p>
        </div>
      </div>

      {stats && (
        <div className="stats-grid">
          <div className="card stat-card">
            <span>Total Tickets</span>
            <strong>{stats.total_tickets}</strong>
          </div>

          <div className="card stat-card">
            <span>Open</span>
            <strong>{stats.open_tickets}</strong>
          </div>

          <div className="card stat-card">
            <span>In Progress</span>
            <strong>{stats.in_progress_tickets}</strong>
          </div>

          <div className="card stat-card">
            <span>Resolved</span>
            <strong>{stats.resolved_tickets}</strong>
          </div>

          <div className="card stat-card">
            <span>Closed</span>
            <strong>{stats.closed_tickets}</strong>
          </div>

          <div className="card stat-card">
            <span>Avg. Resolution</span>
            <strong>{stats.average_resolution_hours}h</strong>
          </div>
        </div>
      )}

      <div className="dashboard-layout">
        <section className="card dashboard-card">
          <h2>Tickets by Status</h2>

          {ticketsByStatus.length === 0 ? (
            <p className="muted">No status data yet.</p>
          ) : (
            <div className="dashboard-list">
              {ticketsByStatus.map((item) => (
                <div className="dashboard-row" key={item.status}>
                  <span>{item.status.replace("_", " ")}</span>
                  <strong>{item.count}</strong>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card dashboard-card">
          <h2>Tickets by Priority</h2>

          {ticketsByPriority.length === 0 ? (
            <p className="muted">No priority data yet.</p>
          ) : (
            <div className="dashboard-list">
              {ticketsByPriority.map((item) => (
                <div className="dashboard-row" key={item.priority}>
                  <span>{item.priority}</span>
                  <strong>{item.count}</strong>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card dashboard-card">
          <h2>Tickets by Agent</h2>

          {ticketsByAgent.length === 0 ? (
            <p className="muted">No assigned tickets yet.</p>
          ) : (
            <div className="dashboard-list">
              {ticketsByAgent.map((item) => (
                <div className="dashboard-row" key={item.agent}>
                  <span>{item.agent}</span>
                  <strong>{item.count}</strong>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default DashboardPage;