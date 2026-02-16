// components/common/Header.jsx
import React, { useState } from "react";
import {
  FaUserCircle,
  FaBars,
  FaTimes,
  FaHome,
  FaClipboardList,
  FaBriefcase,
  FaSignOutAlt,
} from "react-icons/fa";
import { BiSearch } from "react-icons/bi";
import { Link, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth"; // ✅ import signOut
import { auth } from "../../firebase"; // ✅ import your Firebase auth instance
import Logo from "../../assets/logo.png";

const Header = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const navItems = [
    { label: "Dashboard", path: "/employer-dashboard", icon: <FaHome /> },
    { label: "Post Job", path: "/post-job", icon: <FaClipboardList /> },
    { label: "My Jobs", path: "/employer/my-jobs", icon: <FaBriefcase /> },
    { label: "Profile", path: "/edit-profile", icon: <FaUserCircle /> },
    { label: "Logout", path: "/logout", icon: <FaSignOutAlt /> },
  ];

  // ✅ Updated logout function
  const handleNavigation = async (item) => {
    if (item.label === "Logout") {
      try {
        await signOut(auth); // ✅ Ends Firebase session
        localStorage.clear(); // ✅ Clear all stored data
        sessionStorage.clear(); // ✅ Optional: clear sessionStorage too
        navigate("/login");
      } catch (error) {
        console.error("Logout failed:", error);
      }
    } else {
      navigate(item.path);
    }
    setIsSidebarOpen(false);
  };

  const handleSearch = () => {
    if (searchQuery.trim() !== "") {
      navigate(`/search/${searchQuery.trim()}`);
      setSearchQuery("");
      setIsSidebarOpen(false);
    }
  };

  return (
    <>
      {/* Navbar */}
      <header className="bg-white shadow-lg border-b border-gray-200 py-3 px-4 sm:px-6 lg:px-20 flex justify-between items-center sticky top-0 z-30">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <img src={Logo} alt="BlueCollarConnect Logo" className="h-14 w-auto" />
        </Link>

        {/* Desktop Search */}
        <div className="hidden md:flex items-center flex-1 justify-center px-6">
          <div className="flex items-center bg-gray-100 px-3 py-2 rounded-full w-96">
            <input
              type="text"
              placeholder="Search by name, service, or location..."
              className="bg-transparent outline-none text-sm w-full"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
            <BiSearch
              className="text-gray-500 ml-2 text-lg cursor-pointer"
              onClick={handleSearch}
            />
          </div>
        </div>

        {/* Hamburger button */}
        <button
          className="text-2xl text-gray-600 ml-4"
          onClick={() => setIsSidebarOpen(true)}
        >
          <FaBars />
        </button>
      </header>

      {/* Sidebar */}
      <div
        className={`fixed top-0 right-0 h-full w-64 bg-white shadow-lg z-50 transform transition-transform duration-300 ease-in-out ${
          isSidebarOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex justify-between items-center p-4 border-b">
          <span className="text-lg font-semibold">Menu</span>
          <FaTimes
            className="text-xl cursor-pointer"
            onClick={() => setIsSidebarOpen(false)}
          />
        </div>

        <div className="flex flex-col gap-4 p-4 text-gray-700">
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={() => handleNavigation(item)}
              className="flex items-center gap-3 px-4 py-2 rounded hover:bg-gray-100 transition text-left"
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}

          {/* Mobile Search */}
          <div className="md:hidden mt-4 flex items-center bg-gray-100 px-3 py-2 rounded-full">
            <input
              type="text"
              placeholder="Search by name, service, or location..."
              className="bg-transparent outline-none text-sm w-full"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
            <BiSearch
              className="text-gray-500 ml-2 text-lg cursor-pointer"
              onClick={handleSearch}
            />
          </div>
        </div>
      </div>

      {/* Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black opacity-40 z-40"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}
    </>
  );
};

export default Header;
