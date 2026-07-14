import { useState } from "react";
import { FaFileAlt } from "react-icons/fa";
import api from "../../services/api";
import { formatCurrency, formatDate } from "../../utils/validators";

const Reports = () => {
  const [type, setType] = useState("monthly");
  const [report, setReport] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchReport = async (selected) => {
    setLoading(true);
    setType(selected);
    try {
      const res = await api.get("/admin/reports", { params: { type: selected } });
      setReport(res.data.report);
    } finally {
      setLoading(false);
    }
  };

  useState(() => {
    fetchReport("monthly");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <h5 className="fw-bold text-navy mb-3"><FaFileAlt /> Reports</h5>

      <div className="btn-group mb-3">
        <button className={`btn btn-sm ${type === "monthly" ? "btn-primary" : "btn-outline-primary"}`} onClick={() => fetchReport("monthly")}>
          Monthly Report
        </button>
        <button className={`btn btn-sm ${type === "user" ? "btn-primary" : "btn-outline-primary"}`} onClick={() => fetchReport("user")}>
          User Report
        </button>
        <button className={`btn btn-sm ${type === "transaction" ? "btn-primary" : "btn-outline-primary"}`} onClick={() => fetchReport("transaction")}>
          Transaction Report
        </button>
      </div>

      <div className="glass-card">
        {loading && <p className="text-muted">Loading report...</p>}

        {!loading && type === "monthly" && (
          <div className="table-responsive">
            <table className="table">
              <thead><tr><th>Month</th><th>Type</th><th>Count</th><th>Total Amount</th></tr></thead>
              <tbody>
                {report.map((r, i) => (
                  <tr key={i}>
                    <td>{r._id.month}</td>
                    <td className="text-capitalize">{r._id.type}</td>
                    <td>{r.count}</td>
                    <td>{formatCurrency(r.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && type === "user" && (
          <div className="table-responsive">
            <table className="table">
              <thead><tr><th>Customer ID</th><th>Name</th><th>Email</th><th>Balance</th><th>Status</th><th>Joined</th></tr></thead>
              <tbody>
                {report.map((u) => (
                  <tr key={u._id}>
                    <td>{u.customerId}</td>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{formatCurrency(u.balance)}</td>
                    <td className="text-capitalize">{u.status}</td>
                    <td className="small text-muted">{formatDate(u.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && type === "transaction" && (
          <div className="table-responsive">
            <table className="table">
              <thead><tr><th>Date</th><th>Type</th><th>Sender</th><th>Receiver</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody>
                {report.map((t) => (
                  <tr key={t._id}>
                    <td className="small">{formatDate(t.createdAt)}</td>
                    <td className="text-capitalize">{t.transactionType}</td>
                    <td className="small">{t.sender ? t.sender.name : "-"}</td>
                    <td className="small">{t.receiver ? t.receiver.name : "-"}</td>
                    <td>{formatCurrency(t.amount)}</td>
                    <td className="text-capitalize">{t.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="text-muted small mt-2">
        Note: PDF export can be added later using a library such as jsPDF or pdf-lib on top of this report data.
      </p>
    </div>
  );
};

export default Reports;
