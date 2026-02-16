// src/components/admin/AdminLogin.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../firebase";
import PublicHeader from "../common/PublicHeader";
import { ShieldCheck } from "lucide-react"; // ✅ Admin Icon

const AdminLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Firebase sign in
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Fetch user document from Firestore
      const docRef = doc(db, "users", user.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists() && docSnap.data().role === "admin") {
        // ✅ Admin logged in
        sessionStorage.setItem("isAdminLoggedIn", "true"); // store flag
        navigate("/admin/dashboard");
      } else {
        setError("You are not authorized as admin.");
        await signOut(auth);
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Invalid email or password.");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#f8f7f7] text-black flex flex-col">
      <PublicHeader/>
      <div className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-5xl bg-white rounded-xl shadow-lg overflow-hidden flex flex-col lg:flex-row">
          {/* Left Side */}
          <div className="lg:w-1/2 bg-blue-900 text-white flex flex-col justify-center items-center p-10 space-y-6">
            <ShieldCheck className="h-20 w-20 text-white" />
            <h2 className="text-3xl font-bold">Admin Portal</h2>
            <p className="text-gray-300 text-center">
              Only authorized administrators can access this dashboard.  
              Please login with your admin credentials.
            </p>
          </div>

          {/* Right Side (Form) */}
          <div className="lg:w-1/2 p-10 flex flex-col justify-center">
            <h2 className="text-2xl font-semibold mb-6 text-center text-gray-800">
              Admin Login
            </h2>

            {error && (
              <div className="bg-red-100 text-red-700 px-3 py-2 rounded mb-4">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <input
                  type="email"
                  placeholder="Admin Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full border px-4 py-2 rounded"
                />
              </div>

              <div>
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full border px-4 py-2 rounded"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition"
              >
                {loading ? "Logging in..." : "Login"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
