// src/components/admin/Users.jsx
import React, { useEffect, useState } from "react";
import { collection, getDocs, updateDoc, doc } from "firebase/firestore";
import { db } from "../../firebase";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [selectedUser, setSelectedUser] = useState(null); // for modal

  const fetchUsers = async () => {
    const usersSnap = await getDocs(collection(db, "users"));
    const data = usersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    // exclude admins
    setUsers(data.filter(u => u.role !== "admin"));
  };

  useEffect(() => { fetchUsers(); }, []);

  // Toggle ban/unban
  const handleBanToggle = async (id, currentStatus) => {
    await updateDoc(doc(db, "users", id), {
      status: currentStatus === "active" ? "banned" : "active",
    });
    setUsers(prev =>
      prev.map(u =>
        u.id === id ? { ...u, status: currentStatus === "active" ? "banned" : "active" } : u
      )
    );
  };

  // Filtered users
  const filteredUsers = users.filter(u => {
    const matchSearch =
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase());

    const matchRole = filterRole === "all" || u.role === filterRole;

    return matchSearch && matchRole;
  });

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h2 className="text-2xl font-bold mb-6">Manage Users</h2>

      {/* Search + Filter */}
      <div className="flex flex-col md:flex-row items-center gap-4 mb-6">
        <input
          type="text"
          placeholder="Search by name or email"
          className="border px-4 py-2 rounded w-full md:w-1/2"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="border px-4 py-2 rounded"
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
        >
          <option value="all">All</option>
          <option value="professional">Workers</option>
          <option value="customer">Employers</option>
        </select>
      </div>

      {/* Users Table */}
      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="w-full table-auto border-collapse">
          <thead>
            <tr className="bg-gray-200 text-left">
              <th className="px-4 py-2 border">#</th>
              <th className="px-4 py-2 border">Name</th>
              <th className="px-4 py-2 border">Role</th>
              <th className="px-4 py-2 border">Email</th>
              <th className="px-4 py-2 border">Status</th>
              <th className="px-4 py-2 border text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length > 0 ? (
              filteredUsers.map((u, index) => (
                <tr
                  key={u.id}
                  className="hover:bg-gray-50 transition duration-150"
                >
                  <td className="border px-4 py-2">{index + 1}</td>
                  <td
                    className="border px-4 py-2 font-medium cursor-pointer text-blue-600"
                    onClick={() => setSelectedUser(u)}
                  >
                    {u.name || u.fullName || "N/A"}
                  </td>
                  <td className="border px-4 py-2">
                    {u.role === "professional" ? (
                      <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-semibold">
                        Worker
                      </span>
                    ) : (
                      <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-semibold">
                        Employer
                      </span>
                    )}
                  </td>
                  <td className="border px-4 py-2">{u.email || "N/A"}</td>
                  <td className="border px-4 py-2">
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded ${
                        u.status === "banned"
                          ? "bg-red-100 text-red-700"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {u.status || "active"}
                    </span>
                  </td>
                  <td className="border px-4 py-2 text-center space-x-2">
                    <button
                      className={`px-3 py-1 rounded text-white ${
                        u.status === "banned"
                          ? "bg-green-600 hover:bg-green-700"
                          : "bg-red-600 hover:bg-red-700"
                      }`}
                      onClick={() => handleBanToggle(u.id, u.status || "active")}
                    >
                      {u.status === "banned" ? "Unban" : "Ban"}
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="text-center py-4 text-gray-500">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* User Profile Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg w-96 p-6 relative">
            <button
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
              onClick={() => setSelectedUser(null)}
            >
              ✖
            </button>
            <h3 className="text-xl font-semibold mb-4">User Profile</h3>
            <p><strong>Name:</strong> {selectedUser.name || selectedUser.fullName || "N/A"}</p>
            <p><strong>Email:</strong> {selectedUser.email || "N/A"}</p>
            <p><strong>Role:</strong> {selectedUser.role}</p>
            <p><strong>Status:</strong> {selectedUser.status || "active"}</p>
            {selectedUser.phone && <p><strong>Phone:</strong> {selectedUser.phone}</p>}
            {selectedUser.address && <p><strong>Address:</strong> {selectedUser.address}</p>}
            {selectedUser.createdAt && (
              <p>
                <strong>Joined:</strong>{" "}
                {new Date(selectedUser.createdAt.seconds * 1000).toLocaleDateString()}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
