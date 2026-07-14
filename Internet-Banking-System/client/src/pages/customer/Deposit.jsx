import { useContext, useState } from "react";
import { toast } from "react-toastify";
import { FaArrowDown } from "react-icons/fa";
import api from "../../services/api";
import { AuthContext } from "../../context/AuthContext";
import { formatCurrency } from "../../utils/validators";

const Deposit = () => {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const { user, updateUser } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (Number(amount) <= 0) {
      toast.error("Amount must be greater than 0");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/transactions/deposit", { amount });
      updateUser({ balance: res.data.balance });
      toast.success(res.data.message);
      setAmount("");
    } catch (err) {
      toast.error(err.response?.data?.message || "Deposit failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-md-6">
        <div className="glass-card">
          <h5 className="fw-bold text-navy mb-1"><FaArrowDown /> Deposit Money</h5>
          <p className="text-muted small">Current Balance: {formatCurrency(user?.balance)}</p>

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Amount (₹)</label>
              <input
                type="number"
                min="1"
                step="0.01"
                className="form-control"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>
            <button className="btn btn-primary w-100" disabled={loading}>
              {loading ? "Processing..." : "Deposit"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Deposit;
