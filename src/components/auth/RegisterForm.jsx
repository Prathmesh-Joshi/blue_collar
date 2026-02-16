import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth, db } from "../../firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import PublicHeader from "../common/PublicHeader";

const RegisterForm = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState("customer");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) return alert("Passwords do not match!");
    setLoading(true);

    try {
      // 1️⃣ Create Firebase Auth user
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2️⃣ Save role and name to Firestore
      await setDoc(doc(db, "users", user.uid), {
        fullName,
        email,
        role,
        createdAt: new Date(),
      });

      alert("Registration successful!");
      navigate("/login");
    } catch (err) {
      console.error(err);
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-black">
      <PublicHeader />
      <div className="flex items-center justify-center px-4 py-10">
        <div className="flex w-full max-w-4xl shadow-lg rounded-lg overflow-hidden">
          <div className="hidden md:flex md:w-1/2 bg-black text-white flex-col justify-center items-center p-10">
            <h2 className="text-3xl font-bold mb-4">Join Us!</h2>
            <p className="text-gray-300 text-center">Create an account and start exploring services.</p>
          </div>

          <div className="w-full md:w-1/2 bg-white p-8 space-y-6">
            <form className="space-y-4" onSubmit={handleRegister}>
              <input type="text" placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-4 py-2 border rounded" required />
              <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-2 border rounded" required />
              <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-2 border rounded" required />
              <input type="password" placeholder="Confirm Password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full px-4 py-2 border rounded" required />
              <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full px-4 py-2 border rounded">
                <option value="customer">Customer</option>
                <option value="professional">Professional</option>
              </select>
              <button type="submit" className="w-full bg-black text-white py-2 rounded">{loading ? "Registering..." : "Register"}</button>
            </form>

            <p className="text-sm text-center text-gray-600">
              Already have an account? <Link to="/login" className="text-black font-medium">Login here</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterForm;
