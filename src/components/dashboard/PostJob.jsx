import React, { useState } from "react";
import PublicHeader from "../common/PublicHeader";
import Footer from "../common/Footer";
import { db, auth } from "../../firebase";
import { collection, addDoc, serverTimestamp, Timestamp } from "firebase/firestore";

const PostJob = () => {
  const [jobData, setJobData] = useState({
    title: "",
    category: "",
    description: "",
    skills: "",
    budget: "",
    location: "",
    city: "",
    date: "",
    duration: "1", // default 1 hour
  });

  const handleChange = (e) => {
    setJobData({ ...jobData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!auth.currentUser) return alert("You must be logged in to post a job.");

    try {
      // calculate expiry time
      const durationInHours = parseInt(jobData.duration, 10);
      const expiresAt = Timestamp.fromDate(
        new Date(Date.now() + durationInHours * 60 * 60 * 1000)
      );

      await addDoc(collection(db, "jobs"), {
        ...jobData,
        employerId: auth.currentUser.uid,
        createdAt: serverTimestamp(),
        expiresAt: expiresAt,
        status: "open", // can change to 'accepted' later
      });

      alert("Job posted successfully!");
      setJobData({
        title: "",
        category: "",
        description: "",
        skills: "",
        budget: "",
        location: "",
        city: "",
        date: "",
        duration: "1",
      });
    } catch (error) {
      console.error("Error posting job:", error);
      alert("Failed to post job. Try again.");
    }
  };

  return (
    <>
      <PublicHeader />
      <main className="min-h-screen bg-gray-100 flex items-center justify-center p-4 pt-20 pb-12">
        <div className="bg-white rounded-lg shadow-lg w-full max-w-3xl p-6">
          <h2 className="text-2xl font-semibold mb-6 text-gray-800">
            Post a New Job
          </h2>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {/* Job Title */}
            <div className="col-span-2">
              <label className="block mb-1 text-gray-700">Job Title</label>
              <input
                type="text"
                name="title"
                value={jobData.title}
                onChange={handleChange}
                placeholder="e.g. House Cleaning Service"
                className="w-full border border-gray-300 rounded-lg p-2"
                required
              />
            </div>

            {/* Category */}
            <div>
              <label className="block mb-1 text-gray-700">Category</label>
              <select
                name="category"
                value={jobData.category}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-2"
                required
              >
                <option value="">Select Category</option>
                <option value="cleaning">Cleaning</option>
                <option value="salon">Salon</option>
                <option value="plumbing">Plumbing</option>
                <option value="electrician">Electrician</option>
                <option value="carpentry">Carpentry</option>
                <option value="paintng">Painting</option>

              </select>
            </div>

            {/* Budget */}
            <div>
              <label className="block mb-1 text-gray-700">Budget / Pay Rate</label>
              <input
                type="number"
                name="budget"
                value={jobData.budget}
                onChange={handleChange}
                placeholder="Enter amount"
                className="w-full border border-gray-300 rounded-lg p-2"
                required
              />
            </div>

            {/* Skills */}
            <div className="col-span-2">
              <label className="block mb-1 text-gray-700">Skills Required</label>
              <input
                type="text"
                name="skills"
                value={jobData.skills}
                onChange={handleChange}
                placeholder="e.g. Sweeping, Dusting"
                className="w-full border border-gray-300 rounded-lg p-2"
              />
            </div>

            {/* Description */}
            <div className="col-span-2">
              <label className="block mb-1 text-gray-700">Description</label>
              <textarea
                name="description"
                value={jobData.description}
                onChange={handleChange}
                placeholder="Write job details here..."
                className="w-full border border-gray-300 rounded-lg p-2"
                rows="4"
              ></textarea>
            </div>

            {/* Location & City */}
            <div>
              <label className="block mb-1 text-gray-700">Work Location</label>
              <input
                type="text"
                name="location"
                value={jobData.location}
                onChange={handleChange}
                placeholder="Enter location"
                className="w-full border border-gray-300 rounded-lg p-2"
              />
            </div>

            <div>
              <label className="block mb-1 text-gray-700">City</label>
              <input
                type="text"
                name="city"
                value={jobData.city}
                onChange={handleChange}
                placeholder="Enter city"
                className="w-full border border-gray-300 rounded-lg p-2"
              />
            </div>

            {/* Date */}
            <div className="col-span-2">
              <label className="block mb-1 text-gray-700">Date & Time</label>
              <input
                type="datetime-local"
                name="date"
                value={jobData.date}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-2"
              />
            </div>

            {/* Duration */}
            <div className="col-span-2">
              <label className="block mb-1 text-gray-700">Job Duration (expiry)</label>
              <select
                name="duration"
                value={jobData.duration}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg p-2"
              >
                <option value="1">1 hour</option>
                <option value="2">2 hours</option>
                <option value="6">6 hours</option>
                <option value="12">12 hours</option>
                <option value="24">24 hours</option>
              </select>
            </div>

            {/* Buttons */}
            <div className="col-span-2 flex justify-end gap-3 mt-4">
              <button
                type="button"
                className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Submit Job
              </button>
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default PostJob;

