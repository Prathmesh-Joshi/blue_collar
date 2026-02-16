// components/dashboard/WorkReq.jsx
import React, { useEffect, useState } from "react";
import { auth, db } from "../../firebase";
import {
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  doc,
} from "firebase/firestore";
import Header from "../common/Header";
import Footer from "../common/Footer";

const WorkReq = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ Fetch work requests for logged-in worker
  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const user = auth.currentUser;
        if (!user) return;

        const q = query(
          collection(db, "applications"),
          where("workerId", "==", user.uid)
        );
        const querySnapshot = await getDocs(q);

        const requestsData = querySnapshot.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));

        setRequests(requestsData);
      } catch (error) {
        console.error("Error fetching requests:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);

  // ✅ Handle Accept
  const handleAccept = async (requestId) => {
    try {
      await updateDoc(doc(db, "applications", requestId), {
        status: "accepted",
      });
      setRequests((prev) =>
        prev.map((req) =>
          req.id === requestId ? { ...req, status: "accepted" } : req
        )
      );
    } catch (error) {
      console.error("Error accepting request:", error);
    }
  };

  // ✅ Handle Reject
  const handleReject = async (requestId) => {
    try {
      await updateDoc(doc(db, "applications", requestId), {
        status: "rejected",
      });
      setRequests((prev) =>
        prev.map((req) =>
          req.id === requestId ? { ...req, status: "rejected" } : req
        )
      );
    } catch (error) {
      console.error("Error rejecting request:", error);
    }
  };

  if (loading) return <div className="p-6">Loading requests...</div>;

  return (
    <>
      <Header />

      <div className="min-h-screen bg-gray-50 px-6 py-10 max-w-5xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Work Requests</h1>

        {requests.length === 0 ? (
          <p className="text-gray-600">No work requests found.</p>
        ) : (
          <div className="space-y-6">
            {requests.map((req) => (
              <div
                key={req.id}
                className="bg-white shadow-md rounded-lg p-5 flex justify-between items-center"
              >
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">
                    {req.employerName || "Unknown Employer"}
                  </h2>
                  <p className="text-sm text-gray-600">
                    📍 {req.location || "Location not provided"}
                  </p>
                  <p className="text-sm text-gray-600">
                    🛠 {req.jobType || "General Work"}
                  </p>
                  <p
                    className={`text-sm font-semibold mt-2 ${
                      req.status === "accepted"
                        ? "text-green-600"
                        : req.status === "rejected"
                        ? "text-red-600"
                        : "text-yellow-600"
                    }`}
                  >
                    Status: {req.status || "pending"}
                  </p>
                </div>

                {/* ✅ Buttons only if request is pending */}
                {req.status === "pending" && (
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleAccept(req.id)}
                      className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => handleReject(req.id)}
                      className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </>
  );
};

export default WorkReq;
