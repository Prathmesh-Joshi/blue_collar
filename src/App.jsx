// src/App.js
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// User dashboard & auth
import EmployerDashboard from "./components/dashboard/EmployerDashboard";
import WorkerDashboard from "./components/dashboard/WorkerDashboard";
import LoginForm from "./components/auth/LoginForm";
import RegisterForm from "./components/auth/RegisterForm";
import ServiceProviders from "./components/dashboard/ServiceProviders";
import EditProfile from "./components/dashboard/Profile";
import PostJob from "./components/dashboard/PostJob";
import MyJobs from "./components/dashboard/MyJobs";
import WorkerJobs from "./components/dashboard/AcceptedJobs";
import JobReq from "./components/dashboard/WorkReq";
import Earnings from "./components/dashboard/Earnings";

// Admin pages
import AdminLogin from "./components/admin/AdminLogin";
import AdminLayout from "./components/admin/AdminLayout";
import AdminDashboard from "./components/admin/AdminDashboard";
import Users from "./components/admin/Users";
import Jobs from "./components/admin/Jobs";
import Reviews from "./components/admin/Reviews";
import AdminEarnings from "./components/admin/Earnings";

// Protected routes
import ProtectedRoute from "./context/ProtectedRoute";
import AdminProtectedRoute from "./context/AdminProtectedRoute";

import "./App.css";

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<LoginForm />} />
      <Route path="/register" element={<RegisterForm />} />

      {/* User Protected Routes */}
      <Route
        path="/employer-dashboard"
        element={
          <ProtectedRoute allowedRoles={["customer"]}>
            <EmployerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/worker-dashboard"
        element={
          <ProtectedRoute allowedRoles={["professional"]}>
            <WorkerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/edit-profile"
        element={
          <ProtectedRoute allowedRoles={["customer", "professional"]}>
            <EditProfile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/post-job"
        element={
          <ProtectedRoute allowedRoles={["customer"]}>
            <PostJob />
          </ProtectedRoute>
        }
      />
      <Route
        path="/category/:type"
        element={
          <ProtectedRoute allowedRoles={["customer", "professional"]}>
            <ServiceProviders />
          </ProtectedRoute>
        }
      />
      <Route
        path="/search/:query"
        element={
          <ProtectedRoute allowedRoles={["customer", "professional"]}>
            <ServiceProviders />
          </ProtectedRoute>
        }
      />
      <Route
        path="/employer/my-jobs"
        element={
          <ProtectedRoute allowedRoles={["customer"]}>
            <MyJobs />
          </ProtectedRoute>
        }
      />
      <Route
        path="/worker/my-jobs"
        element={
          <ProtectedRoute allowedRoles={["professional"]}>
            <WorkerJobs />
          </ProtectedRoute>
        }
      />
      <Route
        path="/job-request"
        element={
          <ProtectedRoute allowedRoles={["professional"]}>
            <JobReq />
          </ProtectedRoute>
        }
      />
      <Route
        path="/my-earnings"
        element={
          <ProtectedRoute allowedRoles={["professional"]}>
            <Earnings />
          </ProtectedRoute>
        }
      />

      {/* Admin Routes */}
      <Route path="/admin-login" element={<AdminLogin />} />
      <Route
        path="/admin"
        element={
          <AdminProtectedRoute>
            <AdminLayout />
          </AdminProtectedRoute>
        }
      >
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users" element={<Users />} />
        <Route path="jobs" element={<Jobs />} />
        <Route path="reviews" element={<Reviews />} />
        <Route path="earnings" element={<AdminEarnings />} />
      </Route>

      {/* Redirect unknown routes */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
