// src/components/admin/Reviews.jsx
import React, { useEffect, useState } from "react";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db } from "../../firebase";

const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [usersMap, setUsersMap] = useState({});
  const [jobsMap, setJobsMap] = useState({});
  const [loading, setLoading] = useState(false);

  // Fetch all users and create a map: id => name
  const fetchUsers = async () => {
    const usersSnap = await getDocs(collection(db, "users"));
    const map = {};
    usersSnap.docs.forEach((d) => {
      map[d.id] = d.data().fullName || d.data().email || "Unknown";
    });
    setUsersMap(map);
  };

  // Fetch all jobs and create a map: id => title
  const fetchJobs = async () => {
    const jobsSnap = await getDocs(collection(db, "jobs"));
    const map = {};
    jobsSnap.docs.forEach((d) => {
      map[d.id] = d.data().title || "Untitled Job";
    });
    setJobsMap(map);
  };

  // Fetch reviews
  const fetchReviews = async () => {
    setLoading(true);
    try {
      const reviewsSnap = await getDocs(collection(db, "reviews"));
      const revData = reviewsSnap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));
      setReviews(revData);
    } catch (error) {
      console.error("Error fetching reviews:", error);
    }
    setLoading(false);
  };

  // Delete a review
  const deleteReview = async (reviewId) => {
    if (!window.confirm("Are you sure you want to delete this review?")) return;
    try {
      await deleteDoc(doc(db, "reviews", reviewId));
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchJobs();
    fetchReviews();
  }, []);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h2 className="text-2xl font-bold mb-6">Reviews</h2>

      {loading ? (
        <p>Loading reviews...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border rounded-md overflow-hidden">
            <thead className="bg-gray-100">
              <tr className="text-left">
                <th className="px-4 py-2 border">Job</th>
                <th className="px-4 py-2 border">Worker</th>
                <th className="px-4 py-2 border">Employer</th>
                <th className="px-4 py-2 border">Rating</th>
                <th className="px-4 py-2 border">Comment</th>
                <th className="px-4 py-2 border">Action</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2 border">{jobsMap[r.jobId] || r.jobId}</td>
                  <td className="px-4 py-2 border">{usersMap[r.workerId] || r.workerId}</td>
                  <td className="px-4 py-2 border">{usersMap[r.employerId] || r.employerId}</td>
                  <td className="px-4 py-2 border font-medium">{r.rating}</td>
                  <td className="px-4 py-2 border">{r.comment}</td>
                  <td className="px-4 py-2 border flex gap-2">
                    <button
                      onClick={() => deleteReview(r.id)}
                      className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {reviews.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-4 py-6 text-gray-500 text-center">
                    No reviews found.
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

export default Reviews;
