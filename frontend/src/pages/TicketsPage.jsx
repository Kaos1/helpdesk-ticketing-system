import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

function TicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [filters, setFilters] = useState({
    status: "",
    priority: "",
    category: "",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTickets = async () => {
    setLoading(true);
    setError("");

    try {
      const params = {};

      if (filters.status) {
        params.status = filters.status;
      }

      if (filters.priority) {
        params.priority = filters.priority;
      }

      if (filters.category) {
        params.category = filters.category;
      }

      const response = await api.get("/tickets/", { params });
      setTickets(response.data);
    } catch (error) {
      setError("Could not load tickets.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleFilterChange = (event) => {
    setFilters({
      ...filters,
      [event.target.name]: event.target.value,
    });
  };

  const handleApplyFilters = () => {
    fetchTickets();
  };

  const handleClearFilters = async () => {
  setFilters({
    status: "",
    priority: "",
    category: "",
  });

  setLoading(true);
  setError("");

  try {
    const response = await api.get("/tickets/");
    setTickets(response.data);
  } catch (error) {
    setError("Could not load tickets.");
  } finally {
    setLoading(false);
  }
};

  const formatDate = (value) => {
    if (!value) {
      return "—";
    }

    return new Date(value).toLocaleString();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Tickets</h1>
          <p className="muted">View and track support requests.</p>
        </div>

        <Link className="secondary-button" to="/tickets/new">
          Create Ticket
        </Link>
      </div>

      <div className="card filters-card">
        <div className="filter-group">
          <label>Status</label>
          <select
            name="status"
            value={filters.status}
            onChange={handleFilterChange}
          >
            <option value="">All</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Priority</label>
          <select
            name="priority"
            value={filters.priority}
            onChange={handleFilterChange}
          >
            <option value="">All</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Category</label>
          <select
            name="category"
            value={filters.category}
            onChange={handleFilterChange}
          >
            <option value="">All</option>
            <option value="Hardware">Hardware</option>
            <option value="Software">Software</option>
            <option value="Network">Network</option>
            <option value="Account">Account</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="filter-actions">
          <button className="primary-small-button" onClick={handleApplyFilters}>
            Apply
          </button>
          <button className="outline-button" onClick={handleClearFilters}>
            Clear
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <p>Loading tickets...</p>
      ) : tickets.length === 0 ? (
        <div className="card empty-card">
          <h2>No tickets found</h2>
          <p className="muted">Create a ticket to start tracking support requests.</p>
          <Link className="primary-link-button" to="/tickets/new">
            Create Ticket
          </Link>
        </div>
      ) : (
        <div className="tickets-grid">
          {tickets.map((ticket) => (
            <Link
              key={ticket.id}
              to={`/tickets/${ticket.id}`}
              className="ticket-card card"
            >
              <div className="ticket-card-header">
                <h2>{ticket.title}</h2>
                <span className={`status-badge status-${ticket.status}`}>
                  {ticket.status.replace("_", " ")}
                </span>
              </div>

              <p className="ticket-description">{ticket.description}</p>

              <div className="ticket-meta">
                <span>Priority: {ticket.priority}</span>
                <span>Category: {ticket.category || "—"}</span>
                <span>Created: {formatDate(ticket.created_at)}</span>
                <span>Assigned to: {ticket.assigned_to_id || "Unassigned"}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default TicketsPage;