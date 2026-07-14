import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { FaBell, FaTrash, FaCheckDouble } from "react-icons/fa";
import api from "../../services/api";
import { formatDate } from "../../utils/validators";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await api.get("/notifications");
      setNotifications(res.data.notifications);
    } catch (err) {
      toast.error("Failed to load notifications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markRead = async (id) => {
    await api.put(`/notifications/${id}/read`);
    fetchNotifications();
  };

  const markAllRead = async () => {
    await api.put("/notifications/mark-all-read");
    fetchNotifications();
    toast.success("All notifications marked as read");
  };

  const deleteOne = async (id) => {
    await api.delete(`/notifications/${id}`);
    fetchNotifications();
  };

  const clearAll = async () => {
    if (!window.confirm("Clear all notifications? This cannot be undone.")) return;
    await api.delete("/notifications/clear-all");
    fetchNotifications();
    toast.success("All notifications cleared");
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="fw-bold text-navy mb-0"><FaBell /> Notifications</h5>
        <div className="d-flex gap-2">
          <button className="btn btn-sm btn-outline-primary" onClick={markAllRead}>
            <FaCheckDouble /> Mark all read
          </button>
          <button className="btn btn-sm btn-outline-danger" onClick={clearAll}>
            <FaTrash /> Clear all
          </button>
        </div>
      </div>

      {loading && <p className="text-muted">Loading...</p>}
      {!loading && notifications.length === 0 && (
        <div className="glass-card text-center text-muted py-4">No notifications yet.</div>
      )}

      <div className="d-flex flex-column gap-2">
        {notifications.map((n) => (
          <div
            key={n._id}
            className={`glass-card d-flex justify-content-between align-items-start ${
              !n.isRead ? "border-start border-4 border-primary" : ""
            }`}
          >
            <div>
              <h6 className="fw-bold mb-1">{n.title}</h6>
              <p className="mb-1">{n.message}</p>
              <p className="text-muted small mb-0">{formatDate(n.createdAt)}</p>
            </div>
            <div className="d-flex gap-2">
              {!n.isRead && (
                <button className="btn btn-sm btn-outline-secondary" onClick={() => markRead(n._id)}>
                  Mark read
                </button>
              )}
              <button className="btn btn-sm btn-outline-danger" onClick={() => deleteOne(n._id)}>
                <FaTrash />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Notifications;
