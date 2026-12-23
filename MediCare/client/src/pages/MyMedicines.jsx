
import { useState, useEffect } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  CheckCircle,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import {
  getMedicines,
  updateMedicine,
  deleteMedicine,
  markMedicineTaken,
} from "../services/api";

import "../styles/MyMedicines.css";

// Calculate medicine display status
function getDisplayStatus(medicine, currentTime) {
  if (medicine.status === "Taken") {
    return "Taken";
  }

  if (!medicine.date || !medicine.time) {
    return "Pending";
  }

  const datePart = medicine.date.slice(0, 10);

  const scheduledTime = new Date(
    `${datePart}T${medicine.time}:00`
  );

  if (Number.isNaN(scheduledTime.getTime())) {
    return "Pending";
  }

  const missedTime = new Date(
    scheduledTime.getTime() + 30 * 60 * 1000
  );

  if (currentTime > missedTime) {
    return "Missed";
  }

  return "Pending";
}

function MyMedicines() {
  const navigate = useNavigate();

  const [medicines, setMedicines] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentTime, setCurrentTime] = useState(new Date());

  const [editingId, setEditingId] = useState(null);

  const [editForm, setEditForm] = useState({
    medicineName: "",
    dosage: "",
    date: "",
    time: "",
    notes: "",
  });

  const token = localStorage.getItem("token");

  // Fetch medicines
  const fetchMedicines = async () => {
    try {
      setLoading(true);
      setError("");

      if (!token) {
        navigate("/");
        return;
      }

      const response = await getMedicines(token);

      if (response.medicines) {
        setMedicines(response.medicines);
      } else {
        setError(response.message || "Unable to load medicines.");
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch data and refresh status every 30 seconds
  useEffect(() => {
    fetchMedicines();

    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 30000);

    return () => clearInterval(timer);
  }, []);

  // Edit medicine
  const handleEdit = (medicine) => {
    setEditingId(medicine._id);

    setEditForm({
      medicineName: medicine.medicineName || "",
      dosage: medicine.dosage || "",
      date: medicine.date
        ? medicine.date.slice(0, 10)
        : "",
      time: medicine.time || "",
      notes: medicine.notes || "",
    });
  };

  // Update medicine
  const handleUpdate = async (e) => {
    e.preventDefault();

    try {
      const response = await updateMedicine(
        editingId,
        editForm,
        token
      );

      if (response.medicine || response.message === "Medicine updated successfully") {
        alert("Medicine updated successfully!");
        setEditingId(null);
        await fetchMedicines();
      } else {
        alert(response.message || "Unable to update medicine.");
      }
    } catch (err) {
      console.error("Update error:", err);
      alert("Unable to connect to the server.");
    }
  };

  // Delete medicine
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this medicine?"
    );

    if (!confirmDelete) return;

    try {
      const response = await deleteMedicine(id, token);

      if (
        response.message === "Medicine deleted successfully"
      ) {
        setMedicines((previous) =>
          previous.filter((medicine) => medicine._id !== id)
        );

        alert("Medicine deleted successfully!");
      } else {
        alert(response.message || "Unable to delete medicine.");
      }
    } catch (err) {
      console.error("Delete error:", err);
      alert("Unable to connect to the server.");
    }
  };

  // Mark medicine as Taken
  const handleTaken = async (id) => {
    try {
      const response = await markMedicineTaken(id, token);

      if (
        response.message === "Medicine marked as taken successfully" ||
        response.medicine
      ) {
        alert("Medicine marked as Taken!");
        await fetchMedicines();
      } else {
        alert(response.message || "Unable to update medicine.");
      }
    } catch (err) {
      console.error("Taken error:", err);
      alert("Unable to connect to the server.");
    }
  };

  // Search medicines
  const filteredMedicines = medicines.filter((medicine) =>
    (medicine.medicineName || "")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Navbar />

        <div className="medicines-content">

          {/* Header */}
          <div className="medicines-header">
            <div>
              <h1>My Medicines</h1>
              <p>Manage and track all your medicines.</p>
            </div>

            <button
              className="save-medicine-btn"
              onClick={() => navigate("/add-medicine")}
            >
              <Plus size={17} />
              Add Medicine
            </button>
          </div>

          {/* Search */}
          <input
            className="medicine-search"
            type="text"
            placeholder="Search medicines..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {/* Edit Form */}
          {editingId && (
            <div
              className="medicine-form-card"
              style={{ marginBottom: "25px" }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "20px",
                }}
              >
                <h2 style={{ color: "#142B45" }}>
                  Edit Medicine
                </h2>

                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  style={{
                    border: "none",
                    background: "none",
                    cursor: "pointer",
                  }}
                >
                  <X size={22} />
                </button>
              </div>

              <form
                className="medicine-form"
                onSubmit={handleUpdate}
              >
                <label>Medicine Name</label>
                <input
                  type="text"
                  value={editForm.medicineName}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      medicineName: e.target.value,
                    })
                  }
                  required
                />

                <label>Dosage</label>
                <input
                  type="text"
                  value={editForm.dosage}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      dosage: e.target.value,
                    })
                  }
                  required
                />

                <label>Date</label>
                <input
                  type="date"
                  value={editForm.date}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      date: e.target.value,
                    })
                  }
                  required
                />

                <label>Time</label>
                <input
                  type="time"
                  value={editForm.time}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      time: e.target.value,
                    })
                  }
                  required
                />

                <label>Notes</label>
                <textarea
                  value={editForm.notes}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      notes: e.target.value,
                    })
                  }
                />

                <button
                  type="submit"
                  className="save-medicine-btn"
                >
                  Update Medicine
                </button>

                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  style={{
                    padding: "12px",
                    border: "1px solid #CBD5E1",
                    borderRadius: "8px",
                    background: "white",
                  }}
                >
                  Cancel
                </button>
              </form>
            </div>
          )}

          {/* Medicines Table */}
          {loading ? (
            <p>Loading medicines...</p>
          ) : error ? (
            <p style={{ color: "red" }}>{error}</p>
          ) : (
            <div className="medicines-table-card">
              <table className="medicines-table">
                <thead>
                  <tr>
                    <th>Medicine Name</th>
                    <th>Dosage</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredMedicines.length > 0 ? (
                    filteredMedicines.map((medicine) => {
                      const displayStatus = getDisplayStatus(
                        medicine,
                        currentTime
                      );

                      return (
                        <tr key={medicine._id}>
                          <td>{medicine.medicineName}</td>

                          <td>{medicine.dosage}</td>

                          <td>
                            {medicine.date
                              ? new Date(
                                  medicine.date
                                ).toLocaleDateString("en-IN")
                              : "-"}
                          </td>

                          <td>{medicine.time}</td>

                          {/* Status */}
                          <td>
                            <span
                              className={`medicine-status ${
                                displayStatus === "Taken"
                                  ? "status-taken"
                                  : displayStatus === "Missed"
                                  ? "status-missed"
                                  : "status-pending"
                              }`}
                            >
                              {displayStatus}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="medicine-actions">
                            <button
                              className="edit-medicine"
                              title="Edit"
                              onClick={() =>
                                handleEdit(medicine)
                              }
                            >
                              <Pencil size={17} />
                            </button>

                            {medicine.status !== "Taken" && (
                              <button
                                className="edit-medicine"
                                title="Mark as Taken"
                                onClick={() =>
                                  handleTaken(medicine._id)
                                }
                              >
                                <CheckCircle size={17} />
                              </button>
                            )}

                            <button
                              className="delete-medicine"
                              title="Delete"
                              onClick={() =>
                                handleDelete(medicine._id)
                              }
                            >
                              <Trash2 size={17} />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan="6"
                        style={{ textAlign: "center" }}
                      >
                        No medicines found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

export default MyMedicines; 