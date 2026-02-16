// src/components/admin/AdminLayout.jsx
import React from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  FaTachometerAlt,
  FaUsers,
  FaBriefcase,
  FaStar,
  FaMoneyBillWave,
  FaSignOutAlt,
} from "react-icons/fa";
import { signOut } from "firebase/auth";
import { auth } from "../../firebase";

const AdminLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { label: "Dashboard", path: "/admin/dashboard", icon: <FaTachometerAlt /> },
    { label: "Users", path: "/admin/users", icon: <FaUsers /> },
    { label: "Jobs", path: "/admin/jobs", icon: <FaBriefcase /> },
    { label: "Reviews", path: "/admin/reviews", icon: <FaStar /> },
    { label: "Earnings", path: "/admin/earnings", icon: <FaMoneyBillWave /> },
  ];

  const handleLogout = async () => {
    try {
      // ✅ End Firebase session
      await signOut(auth);

      // ✅ Remove admin session flag
      sessionStorage.removeItem("isAdminLoggedIn");

      // ✅ Redirect to login
      navigate("/admin-login");
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="bg-blue-900 text-white w-64 flex flex-col justify-between h-screen sticky top-0">
        <div className="p-6 overflow-y-auto flex-1">
          {/* Brand */}
          <h1 className="text-xl font-bold mb-8 text-center tracking-wide">
            BlueCollar<span className="text-yellow-400">Admin</span>
          </h1>

          {/* Navigation */}
          <nav className="flex flex-col gap-3">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-2 rounded-lg transition-all ${
                  location.pathname === item.path
                    ? "bg-yellow-400 text-blue-900 font-semibold"
                    : "hover:bg-blue-800 hover:text-yellow-300"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Logout Button */}
        <div className="p-6 border-t border-blue-800">
          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 transition text-white font-medium"
          >
            <FaSignOutAlt />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
