import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { FaSearch, FaCheck, FaBan, FaUnlock, FaTrash } from "react-icons/fa";
import api from "../../services/api";
import { formatCurrency, formatDate } from "../../utils/validators";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const fetchUsers = async () => {
    const res = await api.get("/admin/users", { params: { search, status } });
    setUsers(res.data.users);
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchUsers();
  };

  const approve = async (id) => {
    await api.put(`/admin/users/${id}/approve`);
    toast.success("User approved");
    fetchUsers();
  };

  const block = async (id) => {
    if (!window.confirm("Block this user?")) return;
    await api.put(`/admin/users/${id}/block`);
    toast.success("User blocked");
    fetchUsers();
  };

  const unblock = async (id) => {
    await api.put(`/admin/users/${id}/unblock`);
    toast.success("User unblocked");
    fetchUsers();
  };

  const remove = async (id) => {
    if (!window.confirm("Permanently delete this user? This cannot be undone.")) return;
    await api.delete(`/admin/users/${id}`);
    toast.success("User deleted");
    fetchUsers();
  };

  const statusBadge = (s) => {
    if (s === "active") return "bg-success";
    if (s === "blocked") return "bg-danger";
    return "bg-warning text-dark";
  };

  return (
    <div>
      <h5 className="fw-bold text-navy mb-3">Manage Users</h5>

      <form className="row g-2 mb-3" onSubmit={handleSearch}>
        <div className="col-md-6">
          <input
            type="text"
            className="form-control"
            placeholder="Search by name, email, account or customer ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="col-md-3">
          <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="active">Active</option>
            <option value="blocked">Blocked</option>
          </select>
        </div>
        <div className="col-md-2">
          <button className="btn btn-primary w-100"><FaSearch /> Search</button>
        </div>
      </form>

      <div className="glass-card">
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Customer ID</th>
                <th>Name</th>
                <th>Account No.</th>
                <th>Balance</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 && (
                <tr><td colSpan="7" className="text-center text-muted py-3">No users found</td></tr>
              )}
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="small">{u.customerId}</td>
                  <td>{u.name}<br /><span className="text-muted small">{u.email}</span></td>
                  <td className="small">{u.accountNumber}</td>
                  <td>{formatCurrency(u.balance)}</td>
                  <td><span className={`badge ${statusBadge(u.status)}`}>{u.status}</span></td>
                  <td className="small text-muted">{formatDate(u.createdAt)}</td>
                  <td>
                    <div className="d-flex gap-1 flex-wrap">
                      {u.status === "pending" && (
                        <button className="btn btn-sm btn-success" onClick={() => approve(u._id)} title="Approve">
                          <FaCheck />
                        </button>
                      )}
                      {u.status !== "blocked" ? (
                        <button className="btn btn-sm btn-warning" onClick={() => block(u._id)} title="Block">
                          <FaBan />
                        </button>
                      ) : (
                        <button className="btn btn-sm btn-info" onClick={() => unblock(u._id)} title="Unblock">
                          <FaUnlock />
                        </button>
                      )}
                      <button className="btn btn-sm btn-danger" onClick={() => remove(u._id)} title="Delete">
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Users;
