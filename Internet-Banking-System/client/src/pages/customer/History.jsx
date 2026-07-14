import { useContext, useEffect, useState } from "react";
import { FaHistory, FaSearch } from "react-icons/fa";
import api from "../../services/api";
import { AuthContext } from "../../context/AuthContext";
import { formatCurrency, formatDate } from "../../utils/validators";

const History = () => {
  const { user } = useContext(AuthContext);
  const [transactions, setTransactions] = useState([]);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const fetchHistory = async () => {
    const res = await api.get("/transactions/history", {
      params: { search, type, page, limit: 8 },
    });
    setTransactions(res.data.transactions);
    setPages(res.data.pages || 1);
  };

  useEffect(() => {
    fetchHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, type]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchHistory();
  };

  const getDirection = (t) => {
    if (t.transactionType === "deposit") return "Credit";
    if (t.transactionType === "withdraw") return "Debit";
    if (t.transactionType === "transfer") {
      return t.senderAccountNumber === user.accountNumber ? "Debit" : "Credit";
    }
    return "-";
  };

  return (
    <div>
      <h5 className="fw-bold text-navy mb-3"><FaHistory /> Transaction History</h5>

      <form className="row g-2 mb-3" onSubmit={handleSearch}>
        <div className="col-md-5">
          <input
            type="text"
            className="form-control"
            placeholder="Search by account number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="col-md-3">
          <select className="form-select" value={type} onChange={(e) => { setType(e.target.value); setPage(1); }}>
            <option value="">All Types</option>
            <option value="deposit">Deposit</option>
            <option value="withdraw">Withdraw</option>
            <option value="transfer">Transfer</option>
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
                <th>Transaction ID</th>
                <th>Date</th>
                <th>Type</th>
                <th>Direction</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length === 0 && (
                <tr><td colSpan="6" className="text-center text-muted py-3">No transactions found</td></tr>
              )}
              {transactions.map((t) => (
                <tr key={t._id}>
                  <td className="small text-muted">{t._id.slice(-8).toUpperCase()}</td>
                  <td className="small">{formatDate(t.createdAt)}</td>
                  <td className="text-capitalize">{t.transactionType}</td>
                  <td>
                    <span className={`badge ${getDirection(t) === "Credit" ? "bg-success" : "bg-secondary"}`}>
                      {getDirection(t)}
                    </span>
                  </td>
                  <td>{formatCurrency(t.amount)}</td>
                  <td>
                    <span className={`badge bg-${t.status === "success" ? "success" : "danger"}`}>
                      {t.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pages > 1 && (
          <div className="d-flex justify-content-center gap-2 mt-2">
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                className={`btn btn-sm ${p === page ? "btn-primary" : "btn-outline-primary"}`}
                onClick={() => setPage(p)}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default History;
