// components/dashboard/ServiceProviders.jsx
import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import Header from "../common/Header";
import Footer from "../common/Footer";
import { db, auth } from "../../firebase";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

const ServiceProviders = () => {
  const { type, query: searchQueryParam } = useParams();
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(searchQueryParam || "");
  const [employerLocation, setEmployerLocation] = useState(null);
  const [employerData, setEmployerData] = useState(null);
  const [sendingRequest, setSendingRequest] = useState(null);

  // ✅ Fetch Employer Location + Data
  useEffect(() => {
    const fetchEmployer = async () => {
      try {
        const user = auth.currentUser;
        if (!user) return;

        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          setEmployerLocation(data.location || null);
          setEmployerData({
            id: user.uid,
            name: data.fullName,
            contact: data.contact || "N/A",
          });
        }
      } catch (error) {
        console.error("Error fetching employer data:", error);
      }
    };

    fetchEmployer();
  }, []);

  // ✅ Fetch Workers
  useEffect(() => {
    const fetchWorkers = async () => {
      setLoading(true);
      try {
        // Fetch only professionals
        const q = query(
          collection(db, "users"),
          where("role", "==", "professional")
        );
        const querySnapshot = await getDocs(q);

        let workersData = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        // ✅ Filter only Active & Ongoing workers
        workersData = workersData.filter(
          (worker) => worker.status === "Active" || worker.status === "Ongoing"
        );

        // ✅ Filter by employer city
        if (employerLocation) {
          workersData = workersData.filter(
            (worker) =>
              worker.location &&
              worker.location.toLowerCase() === employerLocation.toLowerCase()
          );
        }

        // ✅ Filter by category (type param)
        if (type) {
          const lowerType = type.toLowerCase();
          workersData = workersData.filter((worker) =>
            worker.skills?.some((skill) => skill.toLowerCase().includes(lowerType))
          );
        }

        // ✅ Filter by universal search (searchQuery)
        if (searchQuery) {
          const lowerQuery = searchQuery.toLowerCase();
          workersData = workersData.filter((worker) => {
            const nameMatch = worker.fullName?.toLowerCase().includes(lowerQuery);
            const locationMatch = worker.location?.toLowerCase().includes(lowerQuery);
            const skillMatch = worker.skills?.some((skill) =>
              skill.toLowerCase().includes(lowerQuery)
            );
            return nameMatch || locationMatch || skillMatch;
          });
        }

        setWorkers(workersData);
      } catch (error) {
        console.error("Error fetching workers:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchWorkers();
  }, [type, searchQueryParam, searchQuery, employerLocation]);

  // ✅ Send Request Function
  const handleSendRequest = async (worker) => {
    if (!auth.currentUser || !employerData) return;
    setSendingRequest(worker.id);

    try {
      await addDoc(collection(db, "applications"), {
        employerId: employerData.id,
        employerName: employerData.name,
        employerContact: employerData.contact,

        workerId: worker.id,
        workerName: worker.fullName,
        workerContact: worker.contact || "N/A",
        workerLocation: worker.location || "Unknown",

        jobTitle: type || "Requested Service",
        jobDescription:
          "Employer sent a direct request to the worker from search.",
        budget: worker.expectedBudget || "N/A",
        location: worker.location || "Unknown",

        status: "pending",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      alert(`Request sent to ${worker.fullName}`);
    } catch (error) {
      console.error("Error sending request:", error);
      alert("Failed to send request. Try again.");
    } finally {
      setSendingRequest(null);
    }
  };

  if (loading) return <div>Loading workers...</div>;

  return (
    <>
      <Header serviceQuery={searchQuery} setServiceQuery={setSearchQuery} />

      <div className="min-h-screen px-6 py-10 bg-white text-black max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-semibold capitalize">
            {type
              ? `Workers in "${type}" (${employerLocation || "All Cities"})`
              : searchQuery
              ? `Search Results for "${searchQuery}" in ${
                  employerLocation || "All Cities"
                }`
              : `Available Workers in ${employerLocation || "All Cities"}`}
          </h1>
          <Link
            to="/post-job"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition text-sm"
          >
            Can't find the right worker? Post a Job
          </Link>
        </div>

        {workers.length === 0 ? (
          <p className="text-gray-600">
            No workers found in {employerLocation || "your city"} matching your
            search/category.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {workers.map((worker) => (
              <div
                key={worker.id}
                className="bg-gray-50 rounded-xl shadow p-4 hover:shadow-md transition flex flex-col gap-3"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={worker.profileImage || "https://i.imgur.com/U5gZ5JN.jpg"}
                    alt={worker.fullName}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                  <div>
                    <h2 className="text-lg font-semibold">{worker.fullName}</h2>
                    <p className="text-sm text-gray-600">
                      🏙️ City: {worker.location}
                    </p>
                    <p className="text-sm text-gray-600">
                      ⭐ {worker.rating || 0} Rating
                    </p>
                    <p
                      className={`text-xs font-semibold mt-1 ${
                        worker.status === "Active"
                          ? "text-green-600"
                          : worker.status === "Ongoing"
                          ? "text-yellow-600"
                          : "text-gray-500"
                      }`}
                    >
                      {worker.status}
                    </p>
                  </div>
                </div>

                {worker.description && (
                  <p className="text-sm text-gray-700">{worker.description}</p>
                )}
                {worker.experience && (
                  <p className="text-sm text-gray-600">🛠 {worker.experience}</p>
                )}

                {/* ✅ Send Request Button */}
                <button
                  onClick={() => handleSendRequest(worker)}
                  disabled={sendingRequest === worker.id}
                  className="mt-3 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
                >
                  {sendingRequest === worker.id ? "Sending..." : "Send Request"}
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

export default ServiceProviders;
