// components/dashboard/Earnings.jsx
import React, { useEffect, useState } from "react";
import { collection, query, where, onSnapshot, getDocs } from "firebase/firestore";
import { db, auth } from "../../firebase";
import PublicHeader from "../common/PublicHeader";
import Footer from "../common/Footer";

const Earnings = () => {
  const [completedJobs, setCompletedJobs] = useState([]);
  const [reviews, setReviews] = useState({});
  const [loading, setLoading] = useState(true);

  // ✅ Fetch reviews for a job
  const fetchReviewsForJob = async (jobId) => {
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

  useEffect(() => {
    if (!auth.currentUser) return;

    // ✅ Real-time listener for completed jobs
    const jobsRef = collection(db, "jobs");
    const q = query(
      jobsRef,
      where("acceptedBy", "==", auth.currentUser.uid),
      where("status", "==", "completed")
    );

    const unsubscribe = onSnapshot(
      q,
      async (snapshot) => {
        const jobsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setCompletedJobs(jobsData);

        // ✅ Fetch reviews for each job
        for (let job of jobsData) {
          await fetchReviewsForJob(job.id);
        }

        setLoading(false);
      },
      (error) => {
        console.error("Error fetching completed jobs:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // ✅ Total earnings
  const totalEarnings = completedJobs.reduce(
    (sum, job) => sum + (Number(job.budget) || 0),
    0
  );

  return (
    <>
      <PublicHeader />
      <div className="min-h-screen max-w-5xl mx-auto px-6 py-10 bg-gray-100">
        <h1 className="text-2xl font-semibold mb-6">💰 My Earnings</h1>

        {loading ? (
          <p>Loading earnings...</p>
        ) : (
          <>
            {/* ✅ Total Earnings */}
            <div className="mb-6 p-4 bg-green-100 border border-green-300 rounded">
              <h2 className="text-xl font-bold text-green-800">
                Total Earnings: ₹{totalEarnings}
              </h2>
              <p className="text-sm text-green-700">
                Completed Jobs: {completedJobs.length}
              </p>
            </div>

            {/* ✅ Completed Jobs List */}
            {completedJobs.length === 0 ? (
              <p className="text-gray-600">You haven’t completed any jobs yet.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {completedJobs.map((job) => (
                  <div
                    key={job.id}
                    className="bg-white p-4 rounded shadow hover:shadow-md transition"
                  >
                    <h2 className="font-semibold text-lg">{job.title}</h2>
                    <p className="text-sm text-gray-600 mt-1">📍 {job.location}</p>
                    <p className="text-sm text-gray-700 mt-1">
                      Employer: {job.employerName || "Unknown"}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      Budget: ₹{job.budget}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Completed on:{" "}
                      {job.completedAt
                        ? new Date(
                            job.completedAt.seconds
                              ? job.completedAt.seconds * 1000
                              : job.completedAt
                          ).toLocaleDateString()
                        : "N/A"}
                    </p>

                    {/* ✅ Show Review Section */}
                    {reviews[job.id] ? (
                      <div className="mt-3 p-3 border-t border-gray-200">
                        <p className="text-sm font-semibold">⭐ Review:</p>
                        <p className="text-sm text-gray-700">
                          Rating: {reviews[job.id].rating} / 5
                        </p>
                        <p className="text-sm italic text-gray-600">
                          "{reviews[job.id].comment}"
                        </p>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-400 mt-3 italic">
                        No review given yet.
                      </p>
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

export default Earnings;
