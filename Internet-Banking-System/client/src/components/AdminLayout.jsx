import { useContext } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import {
  FaTachometerAlt,
  FaUsers,
  FaExchangeAlt,
  FaBullhorn,
  FaFileAlt,
  FaSignOutAlt,
} from "react-icons/fa";
import Sidebar from "./Sidebar";
import { AuthContext } from "../context/AuthContext";

const links = [
  { to: "/admin/dashboard", label: "Dashboard", icon: FaTachometerAlt, end: true },
  { to: "/admin/users", label: "Manage Users", icon: FaUsers },
  { to: "/admin/transactions", label: "Transactions", icon: FaExchangeAlt },
  { to: "/admin/notifications", label: "Notifications", icon: FaBullhorn },
  { to: "/admin/reports", label: "Reports", icon: FaFileAlt },
];

const AdminLayout = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/admin/login");
  };

  return (
    <div className="d-flex">
      <Sidebar links={links} brand="SecureBank Admin" />
      <div className="flex-grow-1">
        <nav className="navbar navbar-dark bg-navy px-3 d-flex justify-content-between">
          <span className="text-white fw-semibold">Admin: {user?.name}</span>
          <button className="btn btn-sm btn-outline-light" onClick={handleLogout}>
            <FaSignOutAlt /> Logout
          </button>
        </nav>
        <div className="p-3 p-md-4">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
