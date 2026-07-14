import { useContext } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import {
  FaHome,
  FaExchangeAlt,
  FaHistory,
  FaBell,
  FaUser,
  FaKey,
  FaSignOutAlt,
  FaMoneyBillWave,
  FaArrowDown,
} from "react-icons/fa";
import Sidebar from "./Sidebar";
import NotificationBell from "./NotificationBell";
import { AuthContext } from "../context/AuthContext";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: FaHome, end: true },
  { to: "/dashboard/deposit", label: "Deposit", icon: FaArrowDown },
  { to: "/dashboard/withdraw", label: "Withdraw", icon: FaMoneyBillWave },
  { to: "/dashboard/transfer", label: "Transfer", icon: FaExchangeAlt },
  { to: "/dashboard/history", label: "History", icon: FaHistory },
  { to: "/dashboard/notifications", label: "Notifications", icon: FaBell },
  { to: "/dashboard/profile", label: "Profile", icon: FaUser },
  { to: "/dashboard/change-password", label: "Change Password", icon: FaKey },
];

const DashboardLayout = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="d-flex">
      <Sidebar links={links} brand="SecureBank" />
      <div className="flex-grow-1">
        <nav className="navbar navbar-dark bg-navy px-3 d-flex justify-content-between">
          <span className="text-white fw-semibold">
            Welcome, {user?.name} <span className="text-white-50 small">({user?.accountNumber})</span>
          </span>
          <div className="d-flex align-items-center gap-3">
            <NotificationBell />
            <button className="btn btn-sm btn-outline-light" onClick={handleLogout}>
              <FaSignOutAlt /> Logout
            </button>
          </div>
        </nav>
        <div className="p-3 p-md-4">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
