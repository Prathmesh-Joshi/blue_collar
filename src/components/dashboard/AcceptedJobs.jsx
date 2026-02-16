// components/dashboard/AcceptedJobs.jsx
import React, { useEffect, useState } from "react";
import { collection, query, where, onSnapshot, updateDoc, doc } from "firebase/firestore";
import { db, auth } from "../../firebase";
import PublicHeader from "../common/PublicHeader";
import Footer from "../common/Footer";

const AcceptedJobs = () => {
  const [acceptedJobs, setAcceptedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;

    // ✅ Listen for accepted jobs assigned to this worker
    const jobsRef = collection(db, "jobs");
    const q = query(
      jobsRef,
      where("acceptedBy", "==", auth.currentUser.uid),
      where("status", "==", "accepted")
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const jobsData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setAcceptedJobs(jobsData);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching accepted jobs:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // ✅ Mark job as completed
  const handleMarkCompleted = async (jobId) => {
    const confirm = window.confirm("Mark this job as completed?");
    if (!confirm) return;

    try {
      await updateDoc(doc(db, "jobs", jobId), {
        status: "completedByWorker",
        completedAt: new Date(),
      });
      alert("✅ Job marked as completed! Waiting for employer confirmation.");
    } catch (error) {
      console.error("Error marking job as completed:", error);
    }
  };

  return (
    <>
      <PublicHeader />
      <div className="min-h-screen max-w-5xl mx-auto px-6 py-10 bg-gray-100">
        <h1 className="text-2xl font-semibold mb-6">✅ Accepted Jobs</h1>

        {loading ? (
          <p>Loading accepted jobs...</p>
        ) : acceptedJobs.length === 0 ? (
          <p className="text-gray-600">You have no accepted jobs at the moment.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {acceptedJobs.map((job) => (
              <div
                key={job.id}
                className="bg-white p-4 rounded shadow hover:shadow-md transition"
              >
                <h2 className="font-semibold text-lg">{job.title}</h2>
                <p className="text-sm text-gray-600 mt-1">📍 {job.location}</p>
                <p className="text-sm text-gray-700 mt-1">Employer: {job.employerName || "N/A"}</p>
                <p className="text-sm text-gray-500 mt-1">Budget: ₹{job.budget}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Accepted on:{" "}
                  {job.acceptedAt
                    ? new Date(
                        job.acceptedAt.seconds
                          ? job.acceptedAt.seconds * 1000
                          : job.acceptedAt
                      ).toLocaleDateString()
                    : "N/A"}
                </p>

                {/* ✅ Mark as Completed */}
                <button
                  className="mt-3 bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                  onClick={() => handleMarkCompleted(job.id)}
                >
                  ✅ Mark as Completed
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </>
  );
};

export default AcceptedJobs;
