// src/components/admin/AdminJobs.jsx
import React, { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  updateDoc,
  doc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "../../firebase";
import { Trash2, AlertTriangle } from "lucide-react";

const AdminJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(false);

  // Fetch all jobs
  const fetchJobs = async () => {
    setLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, "jobs"));
      const jobsList = querySnapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));
      setJobs(jobsList);
    } catch (error) {
      console.error("Error fetching jobs:", error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // Delete job
  const deleteJob = async (jobId) => {
    if (!window.confirm("Are you sure you want to delete this job?")) return;
    try {
      await deleteDoc(doc(db, "jobs", jobId));
      setJobs(jobs.filter((job) => job.id !== jobId));
    } catch (error) {
      console.error("Error deleting job:", error);
    }
  };

  // Mark as fraudulent
  const markFraudulent = async (jobId) => {
    if (!window.confirm("Mark this job as fraudulent?")) return;
    try {
      await updateDoc(doc(db, "jobs", jobId), {
        status: "fraudulent",
      });
      fetchJobs();
    } catch (error) {
      console.error("Error marking fraudulent:", error);
    }
  };

  // Filter jobs
  const filteredJobs =
    filter === "all" ? jobs : jobs.filter((job) => job.status === filter);

  // Status badge colors
  const statusColors = {
    pending: "bg-yellow-100 text-yellow-700 border border-yellow-300",
    active: "bg-blue-100 text-blue-700 border border-blue-300",
    completed: "bg-green-100 text-green-700 border border-green-300",
    fraudulent: "bg-red-100 text-red-700 border border-red-300",
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Jobs Management</h2>
        {/* Status Filter */}
        <div className="flex items-center gap-2">
          <label className="font-medium text-gray-600">Filter:</label>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="border px-3 py-2 rounded-md shadow-sm focus:ring-2 focus:ring-blue-400"
          >
            <option value="all">All</option>
            <option value="pending">Pending</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="fraudulent">Fraudulent</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading jobs...</p>
      ) : (
        <div className="overflow-x-auto rounded-lg shadow">
          <table className="w-full border-collapse">
            <thead className="bg-gray-100 sticky top-0 z-10">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 border-b">
                  Title
                </th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-gray-700 border-b">
                  Status
                </th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-gray-700 border-b">
                  Assigned Worker
                </th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-gray-700 border-b">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredJobs.map((job, index) => (
                <tr
                  key={job.id}
                  className={`text-sm ${
                    index % 2 === 0 ? "bg-white" : "bg-gray-50"
                  } hover:bg-gray-100`}
                >
                  <td className="px-6 py-3 border-b text-gray-800">
                    {job.title}
                  </td>
                  <td className="px-6 py-3 border-b text-center">
                    <span
                      className={`px-3 py-1 text-xs font-medium rounded-full ${statusColors[job.status] || "bg-gray-100 text-gray-700 border"}`}
                    >
                      {job.status || "pending"}
                    </span>
                  </td>
                  <td className="px-6 py-3 border-b text-center text-gray-600">
                    {job.assignedWorker ? job.assignedWorker : "—"}
                  </td>
                  <td className="px-6 py-3 border-b text-center flex justify-center gap-3">
                    {/* Mark Fraudulent */}
                    <button
                      onClick={() => markFraudulent(job.id)}
                      className="bg-red-500 text-white px-3 py-1 rounded-md flex items-center gap-1 hover:bg-red-600 transition"
                    >
                      <AlertTriangle size={16} /> Fraud
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => deleteJob(job.id)}
                      className="bg-gray-700 text-white px-3 py-1 rounded-md flex items-center gap-1 hover:bg-gray-800 transition"
                    >
                      <Trash2 size={16} /> Delete
                    </button>
                  </td>
                </tr>
              ))}

              {filteredJobs.length === 0 && (
                <tr>
                  <td
                    colSpan="4"
                    className="px-6 py-6 text-gray-500 text-center"
                  >
                    No jobs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminJobs;
