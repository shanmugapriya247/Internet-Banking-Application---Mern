import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { FaBullhorn } from "react-icons/fa";
import api from "../../services/api";

const Notifications = () => {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ title: "", message: "", target: "all" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get("/admin/users", { params: { status: "active" } }).then((res) => setUsers(res.data.users));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.message.trim()) {
      toast.error("Title and message are required");
      return;
    }

    setLoading(true);
    try {
      await api.post("/admin/notifications", form);
      toast.success("Notification sent successfully");
      setForm({ title: "", message: "", target: "all" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send notification");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-md-7">
        <div className="glass-card">
          <h5 className="fw-bold text-navy mb-3"><FaBullhorn /> Send Notification</h5>

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Send To</label>
              <select
                className="form-select"
                value={form.target}
                onChange={(e) => setForm({ ...form, target: e.target.value })}
              >
                <option value="all">All Users</option>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name} ({u.accountNumber})
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label className="form-label">Title</label>
              <input
                type="text"
                className="form-control"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>

            <div className="mb-4">
              <label className="form-label">Message</label>
              <textarea
                rows="4"
                className="form-control"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
              />
            </div>

            <button className="btn btn-primary w-100" disabled={loading}>
              {loading ? "Sending..." : "Send Notification"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Notifications;
