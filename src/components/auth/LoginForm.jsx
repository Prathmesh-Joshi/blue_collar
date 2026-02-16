import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth, db } from "../../firebase";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import PublicHeader from "../common/PublicHeader";

const LoginForm = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // 1️⃣ Sign in with Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2️⃣ Fetch user data from Firestore
      const userDoc = await getDoc(doc(db, "users", user.uid));

      if (userDoc.exists()) {
        const userData = userDoc.data();

        // 🚫 Check if banned
        if (userData.status === "banned") {
          await signOut(auth);
          setError("Your account has been banned. Please contact support.");
          return;
        }

        // 3️⃣ Redirect based on role
        if (userData.role === "customer" || userData.role === "employer") {
          navigate("/employer-dashboard");
        } else if (userData.role === "professional") {
          navigate("/worker-dashboard");
        } else {
          setError("Invalid user role. Contact admin.");
        }
      } else {
        setError("User data not found.");
      }
    } catch (err) {
      console.error(err);
      setError("Invalid email or password!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f7f7] text-black flex flex-col">
      <PublicHeader />
      <div className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-5xl bg-white rounded-xl shadow-lg overflow-hidden flex flex-col lg:flex-row">
          {/* Left Side */}
          <div className="lg:w-1/2 bg-black text-white flex flex-col justify-center items-center p-10 space-y-6">
            <h2 className="text-4xl font-bold">Welcome Back!</h2>
            <p className="text-gray-300 text-center">
              We’re glad to see you again. Please login to continue.
            </p>
          </div>

          {/* Right Side */}
          <div className="lg:w-1/2 p-10 flex flex-col justify-center">
            {error && (
              <div className="bg-red-100 text-red-700 px-4 py-2 rounded mb-4">
                {error}
              </div>
            )}

            <form className="space-y-4" onSubmit={handleLogin}>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 border rounded"
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border rounded"
                required
              />
              <button
                type="submit"
                className="w-full bg-black text-white py-2 rounded hover:bg-gray-800"
                disabled={loading}
              >
                {loading ? "Logging in..." : "Login"}
              </button>
            </form>

            <p className="text-sm text-center text-gray-600 mt-4">
              Don't have an account?{" "}
              <Link to="/register" className="text-black font-medium">
                Register here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
