// components/dashboard/Profile.jsx
import React, { useState, useEffect } from "react";
import PublicHeader from "../common/PublicHeader";
import Footer from "../common/Footer";
import { auth, db } from "../../firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

const Profile = () => {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [skillsInput, setSkillsInput] = useState("");
  const navigate = useNavigate();

  // Fetch User Data
  const fetchUserData = async () => {
    if (!auth.currentUser) return;
    try {
      const docRef = doc(db, "users", auth.currentUser.uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setUserData(data);
        setSkillsInput(
          Array.isArray(data.skills) ? data.skills.join(", ") : data.skills || ""
        );
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  // Handle input fields
  const handleChange = (e) => {
    const { name, value } = e.target;
    setUserData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle skills
  const handleSkillsChange = (e) => {
    const value = e.target.value;
    setSkillsInput(value);
    const skillsArray = value
      .split(",")
      .map((skill) => skill.trim())
      .filter((skill) => skill !== "");
    setUserData((prev) => ({ ...prev, skills: skillsArray }));
  };

  // Save updated data
const handleSave = async () => {
  if (!auth.currentUser) return;

  try {
    const updatedData = {
      ...userData,
      skills: Array.isArray(userData.skills)
        ? userData.skills
        : skillsInput.split(",").map((s) => s.trim()).filter((s) => s),
    };

    await updateDoc(doc(db, "users", auth.currentUser.uid), updatedData);

    alert("Profile updated successfully!");

    // ✅ Redirect based on role
    if (userData.role === "professional") {
      navigate("/worker-dashboard");
    } else if (userData.role === "customer") {
      navigate("/employer-dashboard");
    } else {
      navigate("/dashboard"); // fallback (optional)
    }
  } catch (error) {
    console.error("Error updating profile:", error);
    alert("Error updating profile");
  }
};


  if (loading) return <div>Loading...</div>;
  if (!userData) return <div>No user data found</div>;

  const isWorker = userData.role === "professional";

  return (
    <>
      <PublicHeader />

      <div className="min-h-screen bg-gray-100 flex justify-center py-10 px-4">
        <div className="bg-white shadow-md rounded-lg p-6 w-full max-w-2xl space-y-6">
          <h1 className="text-2xl font-bold text-center">
            {isWorker ? "Worker Profile" : "Employer Profile"}
          </h1>

          {/* Profile Form */}
          <div className="space-y-4">
            {/* Common Fields */}
            <div>
              <label className="block font-medium mb-1">Full Name</label>
              <input
                name="fullName"
                value={userData.fullName || ""}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
              />
            </div>

            <div>
              <label className="block font-medium mb-1">Contact</label>
              <input
                name="contact"
                value={userData.contact || ""}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
              />
            </div>

            <div>
              <label className="block font-medium mb-1">Street</label>
              <input
                name="street"
                value={userData.street || ""}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
              />
            </div>

            {/* Worker Specific Fields */}
            {isWorker ? (
              <>
                <div>
                  <label className="block font-medium mb-1">Location</label>
                  <input
                    name="location"
                    value={userData.location || ""}
                    onChange={handleChange}
                    className="w-full border px-3 py-2 rounded"
                  />
                </div>

                <div>
                  <label className="block font-medium mb-1">Description</label>
                  <textarea
                    name="description"
                    value={userData.description || ""}
                    onChange={handleChange}
                    className="w-full border px-3 py-2 rounded"
                  />
                </div>

                <div>
                  <label className="block font-medium mb-1">
                    Skills (comma separated)
                  </label>
                  <input
                    name="skills"
                    value={skillsInput}
                    onChange={handleSkillsChange}
                    className="w-full border px-3 py-2 rounded"
                  />
                </div>

                <div>
                  <label className="block font-medium mb-1">Experience</label>
                  <input
                    name="experience"
                    value={userData.experience || ""}
                    onChange={handleChange}
                    className="w-full border px-3 py-2 rounded"
                  />
                </div>
              </>
            ) : (
              <div>
                <label className="block font-medium mb-1">Address</label>
                <input
                  name="address"
                  value={userData.address || ""}
                  onChange={handleChange}
                  className="w-full border px-3 py-2 rounded"
                />
              </div>
            )}
          </div>

          {/* Save Button */}
          <div className="text-center">
            <button
              onClick={handleSave}
              className="bg-black text-white px-6 py-2 rounded hover:bg-gray-800 transition"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
};

export default Profile;
