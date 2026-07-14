import { useEffect, useState, useRef } from "react";
import { FaBell, FaTrash } from "react-icons/fa";
import api from "../services/api";
import { formatDate } from "../utils/validators";

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const fetchNotifications = async () => {
    try {
      const res = await api.get("/notifications");
      setNotifications(res.data.notifications);
      setUnreadCount(res.data.unreadCount);
    } catch (err) {
      // fail silently in the bell widget
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 20000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const markAllRead = async () => {
    await api.put("/notifications/mark-all-read");
    fetchNotifications();
  };

  const deleteOne = async (id) => {
    await api.delete(`/notifications/${id}`);
    fetchNotifications();
  };

  return (
    <div className="position-relative" ref={ref}>
      <div className="notification-bell text-white" onClick={() => setOpen(!open)}>
        <FaBell size={20} />
        {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
      </div>

      {open && (
        <div
          className="position-absolute end-0 mt-2 bg-white rounded-3 shadow-lg"
          style={{ width: "320px", zIndex: 1050, maxHeight: "400px", overflowY: "auto" }}
        >
          <div className="d-flex justify-content-between align-items-center p-2 border-bottom">
            <strong className="small">Notifications</strong>
            <button className="btn btn-link btn-sm" onClick={markAllRead}>
              Mark all read
            </button>
          </div>
          {notifications.length === 0 && (
            <p className="text-muted text-center p-3 small mb-0">No notifications</p>
          )}
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`p-2 border-bottom small d-flex justify-content-between ${
                !n.isRead ? "bg-light" : ""
              }`}
            >
              <div>
                <p className="mb-1 fw-semibold">{n.title}</p>
                <p className="mb-1 text-muted">{n.message}</p>
                <p className="mb-0 text-muted" style={{ fontSize: "0.7rem" }}>
                  {formatDate(n.createdAt)}
                </p>
              </div>
              <button
                className="btn btn-sm btn-link text-danger"
                onClick={() => deleteOne(n._id)}
              >
                <FaTrash size={12} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
