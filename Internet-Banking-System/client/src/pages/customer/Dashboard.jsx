import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaWallet,
  FaArrowDown,
  FaMoneyBillWave,
  FaExchangeAlt,
  FaHistory,
} from "react-icons/fa";
import api from "../../services/api";
import { AuthContext } from "../../context/AuthContext";
import StatCard from "../../components/StatCard";
import { formatCurrency, formatDate } from "../../utils/validators";

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    api.get("/transactions/summary").then((res) => setSummary(res.data));
  }, []);

  return (
    <div>
      <h4 className="fw-bold text-navy mb-4">Dashboard</h4>

      <div className="row g-3 mb-4">
        <div className="col-md-3 col-sm-6">
          <StatCard title="Current Balance" value={formatCurrency(user?.balance)} icon={FaWallet} />
        </div>
        <div className="col-md-3 col-sm-6">
          <StatCard title="Total Deposits" value={formatCurrency(summary?.totalDeposits)} icon={FaArrowDown} variant="glass" />
        </div>
        <div className="col-md-3 col-sm-6">
          <StatCard title="Total Withdrawals" value={formatCurrency(summary?.totalWithdrawals)} icon={FaMoneyBillWave} variant="glass" />
        </div>
        <div className="col-md-3 col-sm-6">
          <StatCard title="Total Transfers" value={formatCurrency(summary?.totalTransfers)} icon={FaExchangeAlt} variant="glass" />
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-3 col-sm-6">
          <Link to="/dashboard/deposit" className="btn btn-primary w-100 py-3">
            <FaArrowDown className="mb-1" /><br /> Deposit
          </Link>
        </div>
        <div className="col-md-3 col-sm-6">
          <Link to="/dashboard/withdraw" className="btn btn-outline-primary w-100 py-3">
            <FaMoneyBillWave className="mb-1" /><br /> Withdraw
          </Link>
        </div>
        <div className="col-md-3 col-sm-6">
          <Link to="/dashboard/transfer" className="btn btn-outline-primary w-100 py-3">
            <FaExchangeAlt className="mb-1" /><br /> Transfer Money
          </Link>
        </div>
        <div className="col-md-3 col-sm-6">
          <Link to="/dashboard/history" className="btn btn-outline-primary w-100 py-3">
            <FaHistory className="mb-1" /><br /> View History
          </Link>
        </div>
      </div>

      <div className="glass-card">
        <h6 className="fw-bold text-navy mb-3">Recent Transactions</h6>
        {summary?.recentTransactions?.length === 0 && (
          <p className="text-muted small mb-0">No transactions yet.</p>
        )}
        <div className="table-responsive">
          <table className="table table-sm align-middle">
            <tbody>
              {summary?.recentTransactions?.map((t) => (
                <tr key={t._id}>
                  <td className="text-capitalize">{t.transactionType}</td>
                  <td>{formatCurrency(t.amount)}</td>
                  <td>
                    <span className={`badge bg-${t.status === "success" ? "success" : "danger"}`}>
                      {t.status}
                    </span>
                  </td>
                  <td className="text-muted small">{formatDate(t.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
