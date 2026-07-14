import { useContext, useState } from "react";
import { toast } from "react-toastify";
import { FaExchangeAlt } from "react-icons/fa";
import api from "../../services/api";
import { AuthContext } from "../../context/AuthContext";
import { formatCurrency } from "../../utils/validators";

const Transfer = () => {
  const [form, setForm] = useState({ receiverAccountNumber: "", amount: "" });
  const [loading, setLoading] = useState(false);
  const { user, updateUser } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (Number(form.amount) <= 0) {
      toast.error("Amount must be greater than 0");
      return;
    }
    if (form.receiverAccountNumber === user.accountNumber) {
      toast.error("You cannot transfer money to your own account");
      return;
    }
    if (Number(form.amount) > user.balance) {
      toast.error("Insufficient balance");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/transactions/transfer", form);
      updateUser({ balance: res.data.balance });
      toast.success(res.data.message);
      setForm({ receiverAccountNumber: "", amount: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Transfer failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-md-6">
        <div className="glass-card">
          <h5 className="fw-bold text-navy mb-1"><FaExchangeAlt /> Transfer Money</h5>
          <p className="text-muted small">Current Balance: {formatCurrency(user?.balance)}</p>

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Receiver Account Number</label>
              <input
                type="text"
                className="form-control"
                value={form.receiverAccountNumber}
                onChange={(e) => setForm({ ...form, receiverAccountNumber: e.target.value })}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">Amount (₹)</label>
              <input
                type="number"
                min="1"
                step="0.01"
                className="form-control"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                required
              />
            </div>
            <button className="btn btn-primary w-100" disabled={loading}>
              {loading ? "Processing..." : "Transfer"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Transfer;
