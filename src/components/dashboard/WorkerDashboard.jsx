// components/dashboard/WorkerDashboard.jsx
import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FaBars,
  FaHome,
  FaUserCircle,
  FaBriefcase,
  FaTasks,
  FaWallet,
  FaSignOutAlt,
} from "react-icons/fa";
import PublicHeader from "../common/PublicHeader";
import Footer from "../common/Footer";

import { auth, db } from "../../firebase";
import {
  doc,
  getDoc,
  collection,
  getDocs,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { signOut } from "firebase/auth";

const WorkerDashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [status, setStatus] = useState("Active");
  const [user, setUser] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [acceptingJob, setAcceptingJob] = useState(null);

  const location = useLocation();
  const navigate = useNavigate();

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  // Fetch worker user data
  const fetchUserData = async () => {
    if (!auth.currentUser) return;
    try {
      const docRef = doc(db, "users", auth.currentUser.uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setUser({
          id: auth.currentUser.uid,
          name: data.fullName || "Worker",
          location: data.location || "Unknown",
          description: data.profession || "Professional Worker",
          contact: data.contact || "N/A",
        });
        setStatus(data.status || "Active");
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    }
  };

  // Fetch jobs matching worker's city
  const fetchJobs = async () => {
    if (!user) return;
    setLoadingJobs(true);
    try {
      const jobsRef = collection(db, "jobs");
      const querySnapshot = await getDocs(jobsRef);
      const jobsData = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      const filteredJobs = jobsData.filter(
        (job) =>
          (!job.acceptedBy || job.acceptedBy === null) &&
          (job.status === "pending" || job.status === "open" || !job.status) &&
          job.city?.toLowerCase() === user.location.toLowerCase()
      );

      setJobs(filteredJobs);
    } catch (error) {
      console.error("Error fetching jobs:", error);
    } finally {
      setLoadingJobs(false);
    }
  };

  // Accept a job
  const handleAcceptJob = async (job) => {
    if (!user) return;
    setAcceptingJob(job.id);
    try {
      const jobRef = doc(db, "jobs", job.id);
      await updateDoc(jobRef, {
        status: "accepted",
        acceptedBy: user.id,
        acceptedAt: serverTimestamp(),
        workerDetails: {
          id: user.id,
          name: user.name,
          location: user.location,
          description: user.description,
          contact: user.contact,
        },
      });

      setJobs((prev) => prev.filter((j) => j.id !== job.id));
      alert(`You have accepted the job: ${job.title}`);
    } catch (error) {
      console.error("Error accepting job:", error);
      alert("Failed to accept job, try again.");
    } finally {
      setAcceptingJob(null);
    }
  };

  // Update worker status
  const handleStatusChange = async (newStatus) => {
    setStatus(newStatus);
    if (!auth.currentUser) return;
    try {
      const userRef = doc(db, "users", auth.currentUser.uid);
      await updateDoc(userRef, {
        status: newStatus,
        statusUpdatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  // Logout worker
  const handleLogout = async () => {
    await signOut(auth);
    localStorage.removeItem("role");
    navigate("/login");
  };

  // Fetch user first, then fetch jobs
  useEffect(() => {
    fetchUserData();
  }, []);

  useEffect(() => {
    if (user) fetchJobs();
  }, [user]);

  if (!user) return <div>Loading...</div>;

  const navItems = [
    { label: "Home", icon: <FaHome />, path: "/worker-dashboard" },
    { label: "My Profile", icon: <FaUserCircle />, path: "/edit-profile" },
    { label: "Work Requests", icon: <FaBriefcase />, path: "/job-request" },
    { label: "My Jobs", icon: <FaTasks />, path: "/worker/my-jobs" },
    { label: "Earnings", icon: <FaWallet />, path: "/my-earnings" },
    { label: "Logout", icon: <FaSignOutAlt />, path: "/logout" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <PublicHeader />

      <div className="flex flex-1">
        {/* Sidebar */}
        <div
          className={`fixed md:static top-0 left-0 h-full w-64 bg-white border-r z-50 transform transition-transform duration-200 ease-in-out ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
          }`}
        >
          <div className="p-4 border-b text-lg font-bold text-gray-700">
            Worker Dashboard
          </div>
          <nav className="flex flex-col gap-1 p-3 text-gray-700 text-sm">
            {navItems.map((item) => (
              <button
                key={item.label}
                onClick={() =>
                  item.label === "Logout" ? handleLogout() : navigate(item.path)
                }
                className={`flex items-center gap-3 px-4 py-2 rounded transition-all ${
                  location.pathname === item.path
                    ? "bg-gray-200 text-black font-semibold"
                    : "hover:bg-gray-100"
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Hamburger */}
        <button
          onClick={toggleSidebar}
          className="md:hidden fixed top-4 left-4 z-50 bg-white border p-2 rounded shadow"
        >
          <FaBars />
        </button>

        {/* Main Content */}
        <main className="flex-1 px-4 sm:px-6 md:px-8 py-6 overflow-y-auto">
          {/* Welcome Section (no profile image) */}
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-2xl font-semibold text-gray-800">
              Welcome, {user.name} 👋
            </h2>
            <p className="text-gray-600 mt-1">{user.description}</p>
            <p className="text-sm text-gray-500">📍 {user.location}</p>
          </div>

          {/* Profile Status */}
          <div className="bg-white p-6 rounded-lg shadow mb-6">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">
              Profile Status
            </h3>
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <label className="font-medium">Set your status:</label>
              <select
                value={status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className={`px-3 py-1 rounded border text-sm font-semibold ${
                  status === "Active"
                    ? "bg-green-100 text-green-800"
                    : status === "Ongoing"
                    ? "bg-yellow-100 text-yellow-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                <option value="Active">Active</option>
                <option value="Ongoing">Ongoing</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <p className="text-sm text-gray-600">
              {status === "Inactive"
                ? "Your profile is hidden from employers."
                : "Your profile is visible to employers."}
            </p>
          </div>

          {/* Available Jobs */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-4 text-gray-800">
              Available Jobs
            </h3>
            {loadingJobs ? (
              <p>Loading jobs...</p>
            ) : jobs.length === 0 ? (
              <p className="text-gray-600">
                No jobs available in your city at the moment.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {jobs.map((job) => (
                  <div
                    key={job.id}
                    className="border rounded-lg p-4 bg-gray-50 hover:shadow-md transition"
                  >
                    <h4 className="font-semibold text-base text-gray-800">
                      {job.title}
                    </h4>
                    <p className="text-sm text-gray-600">📍 {job.city}</p>
                    <p className="text-sm text-gray-700 mt-1">
                      {job.description}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      Skills: {job.skills}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      Budget: ₹{job.budget}
                    </p>
                    <button
                      onClick={() => handleAcceptJob(job)}
                      disabled={acceptingJob === job.id}
                      className="mt-3 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 transition"
                    >
                      {acceptingJob === job.id
                        ? "Accepting..."
                        : "Accept Job"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};

export default WorkerDashboard;
