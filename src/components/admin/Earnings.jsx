import React, { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../../firebase";

const Earnings = () => {
  const [earnings, setEarnings] = useState([]);

  const fetchEarnings = async () => {
    const usersSnap = await getDocs(collection(db, "users"));
    const jobsSnap = await getDocs(collection(db, "jobs"));

    const users = usersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    const jobs = jobsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    const workerEarnings = users
      .filter(u => u.role === "worker")
      .map(worker => {
        const completedJobs = jobs.filter(
          j => j.status === "completed" && j.acceptedBy === worker.id
        );
        const total = completedJobs.reduce((sum, j) => sum + Number(j.budget), 0);
        return { ...worker, completedJobs: completedJobs.length, totalEarnings: total };
      });

    setEarnings(workerEarnings);
  };

  useEffect(() => { fetchEarnings(); }, []);

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Worker Earnings</h2>
      <table className="w-full border text-left">
        <thead>
          <tr>
            <th className="border px-2 py-1">Worker</th>
            <th className="border px-2 py-1">Completed Jobs</th>
            <th className="border px-2 py-1">Total Earnings (₹)</th>
          </tr>
        </thead>
        <tbody>
          {earnings.map(e => (
            <tr key={e.id}>
              <td className="border px-2 py-1">{e.name}</td>
              <td className="border px-2 py-1">{e.completedJobs}</td>
              <td className="border px-2 py-1">{e.totalEarnings}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Earnings;
