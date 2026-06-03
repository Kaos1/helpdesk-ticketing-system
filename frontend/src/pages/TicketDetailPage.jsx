import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

function TicketDetailPage() {
  const { ticketId } = useParams();
  const { user } = useAuth();

  const [ticket, setTicket] = useState(null);
  const [users, setUsers] = useState([]);
  const [comment, setComment] = useState("");

  const [updateData, setUpdateData] = useState({
    status: "",
    priority: "",
    assigned_to_id: "",
  });

  const [loading, setLoading] = useState(true);
  const [commentLoading, setCommentLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [error, setError] = useState("");

  const isAdminOrAgent = user?.role === "ADMIN" || user?.role === "AGENT";

  const fetchTicket = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(`/tickets/${ticketId}`);
      setTicket(response.data);

      setUpdateData({
        status: response.data.status || "",
        priority: response.data.priority || "",
        assigned_to_id: response.data.assigned_to_id || "",
      });
    } catch (error) {
      setError("Could not load ticket.");
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    if (!isAdminOrAgent) {
      return;
    }

    try {
      const response = await api.get("/auth/users");
      setUsers(response.data);
    } catch (error) {
      console.log("Could not load users.");
    }
  };

  useEffect(() => {
    fetchTicket();
  }, [ticketId]);

  useEffect(() => {
    fetchUsers();
  }, [user]);

  const handleCommentSubmit = async (event) => {
    event.preventDefault();

    if (!comment.trim()) {
      return;
    }

    setCommentLoading(true);
    setError("");

    try {
      await api.post(`/tickets/${ticketId}/comments`, {
        content: comment,
      });

      setComment("");
      await fetchTicket();
    } catch (error) {
      setError("Could not add comment.");
    } finally {
      setCommentLoading(false);
    }
  };

  const handleUpdateChange = (event) => {
    setUpdateData({
      ...updateData,
      [event.target.name]: event.target.value,
    });
  };

  const handleUpdateSubmit = async (event) => {
    event.preventDefault();

    setUpdateLoading(true);
    setError("");

    try {
      const payload = {
        status: updateData.status,
        priority: updateData.priority,
      };

      if (updateData.assigned_to_id) {
        payload.assigned_to_id = Number(updateData.assigned_to_id);
      } else {
        payload.assigned_to_id = null;
      }

      await api.put(`/tickets/${ticketId}`, payload);
      await fetchTicket();
    } catch (error) {
      if (error.response?.data?.detail) {
        setError(error.response.data.detail);
      } else {
        setError("Could not update ticket.");
      }
    } finally {
      setUpdateLoading(false);
    }
  };

  const formatDate = (value) => {
    if (!value) {
      return "—";
    }

    return new Date(value).toLocaleString();
  };

  if (loading) {
    return <p>Loading ticket...</p>;
  }

  if (error && !ticket) {
    return <div className="error-message">{error}</div>;
  }

  if (!ticket) {
    return <p>Ticket not found.</p>;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <Link className="back-link" to="/tickets">
            ← Back to tickets
          </Link>
          <h1>{ticket.title}</h1>
          <p className="muted">Ticket #{ticket.id}</p>
        </div>

        <span className={`status-badge status-${ticket.status}`}>
          {ticket.status.replace("_", " ")}
        </span>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="detail-layout">
        <section className="card detail-main-card">
          <h2>Issue Details</h2>
          <p>{ticket.description}</p>

          <div className="detail-grid">
            <div>
              <strong>Category</strong>
              <span>{ticket.category || "—"}</span>
            </div>

            <div>
              <strong>Priority</strong>
              <span>{ticket.priority}</span>
            </div>

            <div>
              <strong>Status</strong>
              <span>{ticket.status.replace("_", " ")}</span>
            </div>

            <div>
              <strong>Created By</strong>
              <span>User #{ticket.created_by_id}</span>
            </div>

            <div>
              <strong>Assigned To</strong>
              <span>
                {ticket.assigned_to_id
                  ? `User #${ticket.assigned_to_id}`
                  : "Unassigned"}
              </span>
            </div>

            <div>
              <strong>Created At</strong>
              <span>{formatDate(ticket.created_at)}</span>
            </div>

            <div>
              <strong>Updated At</strong>
              <span>{formatDate(ticket.updated_at)}</span>
            </div>

            <div>
              <strong>Resolved At</strong>
              <span>{formatDate(ticket.resolved_at)}</span>
            </div>
          </div>
        </section>

        {isAdminOrAgent && (
          <aside className="card detail-side-card">
            <h2>Update Ticket</h2>

            <form onSubmit={handleUpdateSubmit}>
              <label>Status</label>
              <select
                name="status"
                value={updateData.status}
                onChange={handleUpdateChange}
              >
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
                <option value="CLOSED">Closed</option>
              </select>

              <label>Priority</label>
              <select
                name="priority"
                value={updateData.priority}
                onChange={handleUpdateChange}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>

              <label>Assign To</label>
              <select
                name="assigned_to_id"
                value={updateData.assigned_to_id}
                onChange={handleUpdateChange}
              >
                <option value="">Unassigned</option>
                {users.map((userItem) => (
                  <option key={userItem.id} value={userItem.id}>
                    {userItem.full_name} ({userItem.role})
                  </option>
                ))}
              </select>

              <button
                className="primary-button"
                type="submit"
                disabled={updateLoading}
              >
                {updateLoading ? "Updating..." : "Update Ticket"}
              </button>
            </form>
          </aside>
        )}
      </div>

      <section className="card comments-card">
        <h2>Comments</h2>

        <form className="comment-form" onSubmit={handleCommentSubmit}>
          <textarea
            placeholder="Add a comment..."
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            rows="4"
          />

          <button
            className="primary-small-button"
            type="submit"
            disabled={commentLoading}
          >
            {commentLoading ? "Adding..." : "Add Comment"}
          </button>
        </form>

        {ticket.comments.length === 0 ? (
          <p className="muted">No comments yet.</p>
        ) : (
          <div className="timeline-list">
            {ticket.comments.map((item) => (
              <div className="timeline-item" key={item.id}>
                <p>{item.content}</p>
                <span>
                  User #{item.author_id} • {formatDate(item.created_at)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="card activity-card">
        <h2>Activity History</h2>

        {ticket.activity_logs.length === 0 ? (
          <p className="muted">No activity yet.</p>
        ) : (
          <div className="timeline-list">
            {ticket.activity_logs.map((item) => (
              <div className="timeline-item" key={item.id}>
                <p>{item.action}</p>
                <span>{formatDate(item.created_at)}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default TicketDetailPage;