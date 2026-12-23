import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { addMedicine } from "../services/api";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import "../styles/AddMedicine.css";

function AddMedicine() {
  const navigate = useNavigate();

  const [medicineName, setMedicineName] = useState("");
  const [dosage, setDosage] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login first!");
      navigate("/");
      return;
    }

    try {
      const response = await addMedicine(
        {
          medicineName,
          dosage,
          date,
          time,
          notes,
        },
        token
      );

      if (response.message === "Medicine added successfully") {
        alert("Medicine added successfully!");

        setMedicineName("");
        setDosage("");
        setDate("");
        setTime("");
        setNotes("");

        navigate("/medicines");
      } else {
        alert(response.message || "Unable to add medicine.");
      }
    } catch (error) {
      console.error(error);
      alert("Unable to connect to the server.");
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Navbar />

        <div className="add-medicine-content">
          <h1>Add New Medicine</h1>
          <p>Enter your medicine details below.</p>

          <div className="medicine-form-card">
            <form className="medicine-form" onSubmit={handleSubmit}>
              <label>Medicine Name</label>
              <input
                type="text"
                placeholder="Enter medicine name"
                value={medicineName}
                onChange={(e) => setMedicineName(e.target.value)}
                required
              />

              <label>Dosage</label>
              <input
                type="text"
                placeholder="Example: 1 tablet"
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                required
              />

              <label>Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />

              <label>Time</label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
              />

              <label>Notes</label>
              <textarea
                placeholder="Optional notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />

              <button type="submit" className="save-medicine-btn">
                Save Medicine
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

export default AddMedicine;