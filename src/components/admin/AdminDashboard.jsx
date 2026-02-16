// src/components/admin/AdminDashboard.jsx
import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../firebase";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";

const COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#ff8042", "#8dd1e1", "#a4de6c"];

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    users: 0,
    workers: 0,
    employers: 0,
    jobs: 0,
    completedJobs: 0,
    pendingJobs: 0,
    ongoingJobs: 0,
  });

  const [recentUsers, setRecentUsers] = useState([]);
  const [recentJobs, setRecentJobs] = useState([]);
  const [jobsByCategory, setJobsByCategory] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Users
        const usersSnap = await getDocs(collection(db, "users"));
        const usersData = usersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        const normalUsers = usersData.filter(u => u.role !== "admin");

        // Jobs
        const jobsSnap = await getDocs(collection(db, "jobs"));
        const jobsData = jobsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        // Stats
        setStats({
          users: normalUsers.length,
          workers: normalUsers.filter(u => u.role === "professional").length,
          employers: normalUsers.filter(u => u.role === "customer").length,
          jobs: jobsData.length,
          completedJobs: jobsData.filter(j => j.status === "completed").length,
          pendingJobs: jobsData.filter(j => j.status === "pending").length,
          ongoingJobs: jobsData.filter(j => j.status === "ongoing").length,
        });

        // Recent activity
        setRecentUsers(
          normalUsers
            .sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds)
            .slice(0, 5)
        );
        setRecentJobs(
          jobsData
            .sort((a, b) => b.createdAt?.seconds - a.createdAt?.seconds)
            .slice(0, 5)
        );

        // Jobs by category
        const categoryCounts = {};
        jobsData.forEach(job => {
          const cat = job.category || "Other";
          categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
        });
        const jobsByCategoryData = Object.entries(categoryCounts).map(([category, count]) => ({
          category,
          count,
        }));
        setJobsByCategory(jobsByCategoryData);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, []);

  const userChartData = [
    { name: "Workers", value: stats.workers },
    { name: "Employers", value: stats.employers },
  ];

  const jobChartData = [
    { status: "Pending", count: stats.pendingJobs },
    { status: "Ongoing", count: stats.ongoingJobs },
    { status: "Completed", count: stats.completedJobs },
  ];

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h2 className="text-3xl font-bold mb-8 text-gray-800">📊 Admin Dashboard</h2>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-8">
        {[
          { title: "Total Users", value: stats.users },
          { title: "Workers", value: stats.workers },
          { title: "Employers", value: stats.employers },
          { title: "Jobs Posted", value: stats.jobs },
          { title: "Completed Jobs", value: stats.completedJobs },
          { title: "Pending Jobs", value: stats.pendingJobs },
        ].map((item, i) => (
          <div key={i} className="bg-white p-4 rounded-xl shadow text-center hover:shadow-md transition">
            <div className="text-gray-500 text-sm">{item.title}</div>
            <div className="text-2xl font-semibold text-gray-800">{item.value}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        {/* Users Pie Chart */}
        <div className="bg-white p-6 rounded-xl shadow hover:shadow-md transition flex flex-col items-center">
          <h3 className="text-lg font-semibold mb-3 text-gray-700">Users Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={userChartData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                label
              >
                {userChartData.map((entry, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Jobs Status Bar Chart */}
        <div className="bg-white p-6 rounded-xl shadow hover:shadow-md transition">
          <h3 className="text-lg font-semibold mb-3 text-gray-700">Jobs by Status</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={jobChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="status" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#82ca9d" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Jobs by Category */}
        <div className="bg-white p-6 rounded-xl shadow hover:shadow-md transition">
          <h3 className="text-lg font-semibold mb-3 text-gray-700">Jobs by Category</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={jobsByCategory}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#ffc658" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Users */}
        <div className="bg-white p-6 rounded-xl shadow hover:shadow-md transition">
          <h3 className="text-lg font-semibold mb-3 text-gray-700">Recent Users</h3>
          <ul className="divide-y divide-gray-200">
            {recentUsers.map(user => (
              <li key={user.id} className="py-3 flex justify-between items-center">
                <span className="font-medium text-gray-800">{user.fullName || user.email}</span>
                <span className="text-sm text-gray-500 capitalize">{user.role}</span>
              </li>
            ))}
            {recentUsers.length === 0 && <li className="py-2 text-gray-500">No recent users.</li>}
          </ul>
        </div>

        {/* Recent Jobs */}
        <div className="bg-white p-6 rounded-xl shadow hover:shadow-md transition">
          <h3 className="text-lg font-semibold mb-3 text-gray-700">Recent Jobs</h3>
          <ul className="divide-y divide-gray-200">
            {recentJobs.map(job => (
              <li key={job.id} className="py-3 flex justify-between items-center">
                <span className="font-medium text-gray-800">{job.title}</span>
                <span
                  className={`text-sm font-semibold ${
                    job.status === "completed"
                      ? "text-green-600"
                      : job.status === "pending"
                      ? "text-yellow-500"
                      : "text-blue-500"
                  }`}
                >
                  {job.status}
                </span>
              </li>
            ))}
            {recentJobs.length === 0 && <li className="py-2 text-gray-500">No recent jobs.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
