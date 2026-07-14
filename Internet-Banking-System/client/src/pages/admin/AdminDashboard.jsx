import { useEffect, useState } from "react";
import { Bar, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { FaUsers, FaUserCheck, FaUserSlash, FaExchangeAlt } from "react-icons/fa";
import api from "../../services/api";
import StatCard from "../../components/StatCard";
import { formatCurrency } from "../../utils/validators";

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get("/admin/dashboard").then((res) => setStats(res.data));
  }, []);

  if (!stats) return <p className="text-muted">Loading dashboard...</p>;

  const monthlyData = {
    labels: stats.monthlyTransactions.map((m) => m._id),
    datasets: [
      {
        label: "Transaction Volume (₹)",
        data: stats.monthlyTransactions.map((m) => m.total),
        backgroundColor: "#0d6efd",
      },
    ],
  };

  const growthData = {
    labels: stats.userGrowth.map((g) => g._id),
    datasets: [
      {
        label: "New Users",
        data: stats.userGrowth.map((g) => g.count),
        borderColor: "#0a1f44",
        backgroundColor: "rgba(10,31,68,0.2)",
        tension: 0.3,
      },
    ],
  };

  return (
    <div>
      <h4 className="fw-bold text-navy mb-4">Admin Dashboard</h4>

      <div className="row g-3 mb-4">
        <div className="col-md-3 col-sm-6">
          <StatCard title="Total Users" value={stats.totalUsers} icon={FaUsers} />
        </div>
        <div className="col-md-3 col-sm-6">
          <StatCard title="Active Users" value={stats.activeUsers} icon={FaUserCheck} variant="glass" />
        </div>
        <div className="col-md-3 col-sm-6">
          <StatCard title="Blocked Users" value={stats.blockedUsers} icon={FaUserSlash} variant="glass" />
        </div>
        <div className="col-md-3 col-sm-6">
          <StatCard title="Transactions Today" value={stats.transactionsToday} icon={FaExchangeAlt} variant="glass" />
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <div className="glass-card">
            <p className="text-muted small mb-0">Total Deposits</p>
            <h4 className="fw-bold text-success">{formatCurrency(stats.totalDeposits)}</h4>
          </div>
        </div>
        <div className="col-md-6">
          <div className="glass-card">
            <p className="text-muted small mb-0">Total Withdrawals</p>
            <h4 className="fw-bold text-danger">{formatCurrency(stats.totalWithdrawals)}</h4>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-md-6">
          <div className="glass-card">
            <h6 className="fw-bold text-navy mb-3">Monthly Transactions</h6>
            <Bar data={monthlyData} />
          </div>
        </div>
        <div className="col-md-6">
          <div className="glass-card">
            <h6 className="fw-bold text-navy mb-3">User Growth</h6>
            <Line data={growthData} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
