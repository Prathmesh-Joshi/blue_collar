// components/dashboard/MyJobs.jsx
import React, { useEffect, useState } from "react";
import {
  collection,
  query,
  where,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
  addDoc,
} from "firebase/firestore";
import { db, auth } from "../../firebase";
import PublicHeader from "../common/PublicHeader";
import Footer from "../common/Footer";
import { FaTrashAlt } from "react-icons/fa";

// ✅ Review Form Component
const ReviewForm = ({ jobId, workerId, onSubmit }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      alert("Please write a review before submitting.");
      return;
    }
    onSubmit(jobId, workerId, rating, comment);
    setComment("");
    setRating(5);
  };

  return (
    <form onSubmit={handleSubmit} className="mt-3 p-3 border rounded bg-gray-50">
      <label className="block text-sm font-medium">Rating:</label>
      <select
        value={rating}
        onChange={(e) => setRating(Number(e.target.value))}
        className="border rounded px-2 py-1 mt-1"
      >
        {[1, 2, 3, 4, 5].map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>

      <label className="block text-sm font-medium mt-3">Review:</label>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        className="w-full border rounded px-2 py-1 mt-1"
      ></textarea>

      <button
        type="submit"
        className="mt-3 bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
      >
        Submit Review
      </button>
    </form>
  );
};

const MyJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [requests, setRequests] = useState([]);
  const [reviews, setReviews] = useState({});
  const [loading, setLoading] = useState(true);

  // ✅ Fetch jobs
  const fetchMyJobs = async () => {
    if (!auth.currentUser) return;
    try {
      const jobsRef = collection(db, "jobs");
      const q = query(jobsRef, where("employerId", "==", auth.currentUser.uid));
      const querySnapshot = await getDocs(q);
      const jobsData = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setJobs(jobsData);

      // fetch reviews for these jobs
      for (let job of jobsData) {
        await fetchJobReview(job.id);
      }
    } catch (error) {
      console.error("Error fetching jobs:", error);
    }
  };

  // ✅ Fetch requests
  const fetchMyRequests = async () => {
    if (!auth.currentUser) return;
    try {
      const reqRef = collection(db, "applications");
      const q = query(reqRef, where("employerId", "==", auth.currentUser.uid));
      const querySnapshot = await getDocs(q);
      const reqData = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setRequests(reqData);
    } catch (error) {
      console.error("Error fetching requests:", error);
    }
  };

  // ✅ Fetch single job review
  const fetchJobReview = async (jobId) => {
    try {
      const reviewsRef = collection(db, "reviews");
      const q = query(reviewsRef, where("jobId", "==", jobId));
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        const reviewData = snapshot.docs[0].data();
        setReviews((prev) => ({ ...prev, [jobId]: reviewData }));
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
    }
  };

  // ✅ Delete a job
  const handleDeleteJob = async (jobId) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this job?");
    if (!confirmDelete) return;
    try {
      await deleteDoc(doc(db, "jobs", jobId));
      setJobs((prev) => prev.filter((job) => job.id !== jobId));
    } catch (error) {
      console.error("Error deleting job:", error);
    }
  };

  // ✅ Cancel a request
  const handleCancelRequest = async (reqId) => {
    const confirmCancel = window.confirm("Cancel this worker request?");
    if (!confirmCancel) return;
    try {
      await updateDoc(doc(db, "applications", reqId), { status: "cancelled" });
      setRequests((prev) =>
        prev.map((r) => (r.id === reqId ? { ...r, status: "cancelled" } : r))
      );
    } catch (error) {
      console.error("Error cancelling request:", error);
    }
  };

  // ✅ Confirm completion
  const handleConfirmCompletion = async (jobId) => {
    try {
      await updateDoc(doc(db, "jobs", jobId), {
        status: "completed",
        completedAt: new Date(),
      });
      setJobs((prev) =>
        prev.map((j) => (j.id === jobId ? { ...j, status: "completed" } : j))
      );
      alert("✅ Job confirmed as completed! You can now leave a review.");
    } catch (error) {
      console.error("Error confirming job completion:", error);
    }
  };

  // ✅ Submit review → saves in "reviews" collection
  const handleSubmitReview = async (jobId, workerId, rating, comment) => {
    try {
      const reviewObj = {
        jobId,
        workerId,
        employerId: auth.currentUser?.uid,
        rating,
        comment,
        givenBy: "employer",
        givenAt: new Date(),
      };

      await addDoc(collection(db, "reviews"), reviewObj);
      setReviews((prev) => ({ ...prev, [jobId]: reviewObj }));

      alert("✅ Review submitted!");
    } catch (error) {
      console.error("Error submitting review:", error);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await fetchMyJobs();
      await fetchMyRequests();
      setLoading(false);
    };
    fetchData();
  }, []);

  return (
    <>
      <PublicHeader />
      <div className="min-h-screen max-w-7xl mx-auto px-6 py-10 bg-gray-100">
        <h1 className="text-2xl font-semibold mb-6">📌 My Jobs & Requests</h1>

        {loading ? (
          <p>Loading your jobs and requests...</p>
        ) : (
          <>
            {/* ✅ Section 1: Jobs */}
            <h2 className="text-xl font-semibold mb-4">📝 Jobs You Posted</h2>
            {jobs.length === 0 ? (
              <p className="text-gray-600 mb-8">You haven't posted any jobs yet.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-10">
                {jobs.map((job) => (
                  <div
                    key={job.id}
                    className="bg-white p-4 rounded shadow hover:shadow-md transition relative"
                  >
                    <h2 className="font-semibold text-lg">{job.title}</h2>
                    <p className="text-sm text-gray-600 mt-1">📍 {job.location}</p>
                    <p className="text-sm text-gray-700 mt-1">{job.description}</p>
                    <p className="text-sm text-gray-500 mt-1">Skills: {job.skills}</p>
                    <p className="text-sm text-gray-500 mt-1">Budget: ₹{job.budget}</p>

                    <p className="text-xs text-gray-500 mt-1">
                      Status:{" "}
                      {job.status === "completed"
                        ? "✅ Completed"
                        : job.status === "completedByWorker"
                        ? "⏳ Worker marked completed (Pending your confirmation)"
                        : job.status === "cancelled"
                        ? "❌ Cancelled"
                        : "⏳ Active"}
                    </p>

                    {/* ✅ Worker accepted info */}
                    {job.acceptedBy && (
                      <div className="mt-3 p-2 border rounded bg-green-50">
                        <h3 className="font-medium text-green-700">✅ Worker Assigned</h3>
                        <p className="text-sm text-gray-700">
                          Worker: {job.workerDetails?.name || "N/A"}
                        </p>
                        <p className="text-sm text-gray-600">
                          Contact: {job.workerDetails?.contact || "N/A"}
                        </p>

                        {/* Employer confirms completion */}
                        {job.status === "completedByWorker" && (
                          <button
                            className="mt-2 bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                            onClick={() => handleConfirmCompletion(job.id)}
                          >
                            ✅ Confirm Work Done
                          </button>
                        )}

                        {/* Review after completion */}
                        {job.status === "completed" && (
                          <div className="mt-3">
                            {reviews[job.id] ? (
                              <div className="text-gray-600">
                                ⭐ {reviews[job.id].rating}/5 –{" "}
                                {reviews[job.id].comment}
                                <p className="text-xs text-gray-500 mt-1">
                                  Given on:{" "}
                                  {reviews[job.id].givenAt
                                    ? new Date(
                                        reviews[job.id].givenAt.seconds
                                          ? reviews[job.id].givenAt.seconds * 1000
                                          : reviews[job.id].givenAt
                                      ).toLocaleDateString()
                                    : ""}
                                </p>
                              </div>
                            ) : (
                              <ReviewForm
                                jobId={job.id}
                                workerId={job.acceptedBy}
                                onSubmit={handleSubmitReview}
                              />
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Delete job */}
                    <button
                      className="absolute top-2 right-2 text-red-600 hover:text-red-800"
                      onClick={() => handleDeleteJob(job.id)}
                      title="Delete Job"
                    >
                      <FaTrashAlt />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* ✅ Section 2: Requests */}
            <h2 className="text-xl font-semibold mb-4">📤 Worker Requests You Sent</h2>
            {requests.length === 0 ? (
              <p className="text-gray-600">You haven't sent any requests yet.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {requests.map((req) => (
                  <div
                    key={req.id}
                    className="bg-white p-4 rounded shadow hover:shadow-md transition relative"
                  >
                    <h2 className="font-semibold text-lg">
                      {req.jobTitle || "Job Request"}
                    </h2>
                    <p className="text-sm text-gray-600 mt-1">📍 {req.workerCity}</p>
                    <p className="text-sm text-gray-700 mt-1">
                      Worker: {req.workerName}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      Contact: {req.workerContact || "N/A"}
                    </p>
                    <p className="text-sm mt-2">
                      <span className="font-medium">Status:</span>{" "}
                      {req.status === "accepted" ? (
                        <span className="text-green-600">✅ Accepted</span>
                      ) : req.status === "rejected" ? (
                        <span className="text-red-600">❌ Rejected</span>
                      ) : req.status === "cancelled" ? (
                        <span className="text-gray-600">🚫 Cancelled</span>
                      ) : (
                        <span className="text-yellow-600">⏳ Pending</span>
                      )}
                    </p>

                    {/* Cancel option */}
                    {req.status === "pending" && (
                      <button
                        className="mt-3 bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                        onClick={() => handleCancelRequest(req.id)}
                      >
                        ❌ Cancel Request
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
      <Footer />
    </>
  );
};

export default MyJobs;
