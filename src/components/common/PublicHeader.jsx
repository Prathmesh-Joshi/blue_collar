import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Menu } from "lucide-react";
import { auth } from "../../firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import Logo from "../../assets/logo.png";

const PublicHeader = () => {
  const { i18n, t } = useTranslation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  // ✅ Track auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // ✅ Handle Logout
  const handleLogout = async () => {
    await signOut(auth);
    navigate("/"); // redirect after logout
  };

  const changeLanguage = (e) => {
    i18n.changeLanguage(e.target.value);
  };

  return (
    <>
      {/* Header */}
      <header className="bg-white border-b shadow-sm px-4 sm:px-8 py-3">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <img
              src={Logo}
              alt="BlueCollarConnect Logo"
              className="h-14 w-auto"
            />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-4 text-sm text-gray-700">
            <Link to="/about" className="hover:underline">
              {t("header.about")}
            </Link>
            <Link to="/contact" className="hover:underline">
              {t("header.contact")}
            </Link>
          </nav>

          {/* Right Side */}
          <div className="hidden md:flex items-center gap-4">
            {/* Language Selector */}
            <select
              onChange={changeLanguage}
              value={i18n.language}
              className="border px-2 py-1 rounded text-sm"
            >
              <option value="en">EN</option>
              <option value="hi">हि</option>
              <option value="mr">म</option>
            </select>

            {/* Auth Links */}
            {user ? (
              <button
                onClick={handleLogout}
                className="text-sm font-medium text-white bg-red-500 px-3 py-1 rounded hover:bg-red-600 transition"
              >
                {t("header.logout") || "Logout"}
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium text-black hover:underline"
                >
                  {t("header.login")}
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-medium text-white bg-black px-3 py-1 rounded hover:bg-gray-800 transition"
                >
                  {t("header.register")}
                </Link>
                {/* 🚀 Admin Login */}
                <Link
                  to="/admin-login"
                  className="text-sm font-medium text-white bg-blue-600 px-3 py-1 rounded hover:bg-blue-700 transition"
                >
                  Admin Login
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Icon */}
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="md:hidden focus:outline-none"
          >
            <Menu className="h-6 w-6 text-black" />
          </button>
        </div>
      </header>

      {/* Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-transparent z-40"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 right-0 w-64 h-full bg-white shadow-md z-50 transform transition-transform duration-300 ease-in-out ${
          isSidebarOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex flex-col p-4 space-y-4">
          <Link
            to="/about"
            className="text-gray-700 hover:underline"
            onClick={() => setIsSidebarOpen(false)}
          >
            {t("header.about")}
          </Link>
          <Link
            to="/contact"
            className="text-gray-700 hover:underline"
            onClick={() => setIsSidebarOpen(false)}
          >
            {t("header.contact")}
          </Link>

          {/* Language Selector */}
          <select
            onChange={changeLanguage}
            value={i18n.language}
            className="border px-2 py-1 rounded text-sm"
          >
            <option value="en">EN</option>
            <option value="hi">हि</option>
            <option value="mr">म</option>
          </select>

          {user ? (
            <button
              onClick={() => {
                handleLogout();
                setIsSidebarOpen(false);
              }}
              className="text-sm font-medium text-white bg-red-500 px-3 py-1 rounded hover:bg-red-600 transition"
            >
              {t("header.logout") || "Logout"}
            </button>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-medium text-black hover:underline"
                onClick={() => setIsSidebarOpen(false)}
              >
                {t("header.login")}
              </Link>
              <Link
                to="/register"
                className="text-sm font-medium text-white bg-black px-3 py-1 rounded hover:bg-gray-800 transition"
                onClick={() => setIsSidebarOpen(false)}
              >
                {t("header.register")}
              </Link>
              {/* 🚀 Admin Login (mobile) */}
              <Link
                to="/admin-login"
                className="text-sm font-medium text-white bg-blue-600 px-3 py-1 rounded hover:bg-blue-700 transition"
                onClick={() => setIsSidebarOpen(false)}
              >
                Admin Login
              </Link>
            </>
          )}
        </div>
      </aside>
    </>
  );
};

export default PublicHeader;
