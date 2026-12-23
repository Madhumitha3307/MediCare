import { useState, useEffect } from "react";
import { Pill, CheckCircle, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import { getMedicines } from "../services/api";

import "../styles/History.css";

function History() {
  const navigate = useNavigate();

  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/");
        return;
      }

      const response = await getMedicines(token);

      if (response.medicines) {
        setMedicines(response.medicines);
      } else {
        setError(response.message || "Unable to load history.");
      }
    } catch (err) {
      console.error(err);
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const totalMedicines = medicines.length;

  const takenMedicines = medicines.filter(
    (medicine) => medicine.status === "Taken"
  ).length;

  const pendingMedicines = medicines.filter(
    (medicine) => medicine.status === "Pending"
  ).length;

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Navbar />

        <div className="history-content">

          <div className="history-header">
            <h1>Medicine History</h1>
            <p>Track your saved medicine records and their status.</p>
          </div>

          {/* Summary Cards */}
          <div className="history-summary">

            <div className="history-card">
              <h3>Total Medicines</h3>
              <h2>
                <Pill size={22} /> {totalMedicines}
              </h2>
            </div>

            <div className="history-card">
              <h3>Medicines Taken</h3>
              <h2>
                <CheckCircle size={22} /> {takenMedicines}
              </h2>
            </div>

            <div className="history-card">
              <h3>Pending Medicines</h3>
              <h2>
                <Clock size={22} /> {pendingMedicines}
              </h2>
            </div>

          </div>

          {/* History Table */}
          <div className="history-table-card">
            {loading ? (
              <p style={{ padding: "20px" }}>Loading history...</p>
            ) : error ? (
              <p style={{ padding: "20px", color: "red" }}>
                {error}
              </p>
            ) : (
              <table className="history-table">
                <thead>
                  <tr>
                    <th>Medicine Name</th>
                    <th>Dosage</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {medicines.length > 0 ? (
                    medicines.map((medicine) => (
                      <tr key={medicine._id}>
                        <td>{medicine.medicineName}</td>
                        <td>{medicine.dosage}</td>
                        <td>
                          {new Date(
                            medicine.date
                          ).toLocaleDateString("en-IN")}
                        </td>
                        <td>{medicine.time}</td>
                        <td>
                          <span
                            className={
                              medicine.status === "Taken"
                                ? "history-taken"
                                : "history-pending"
                            }
                          >
                            {medicine.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" style={{ textAlign: "center" }}>
                        No medicine records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}

export default History;