
import { useState, useEffect } from "react";
import {
  Pill,
  CheckCircle,
  Clock,
  AlertCircle,
  Bell,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

import { getMedicines } from "../services/api";

import "../styles/Dashboard.css";
import "../styles/Navbar.css";

function Dashboard() {
  const navigate = useNavigate();

  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentTime, setCurrentTime] = useState(new Date());

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");

  // Get today's date in local time
  const getTodayDate = () => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // Convert medicine date and time into a Date object
  const getScheduledTime = (medicine) => {
    if (!medicine.date || !medicine.time) return null;

    const [year, month, day] = medicine.date
      .slice(0, 10)
      .split("-")
      .map(Number);

    const [hours, minutes] = medicine.time
      .split(":")
      .map(Number);

    return new Date(
      year,
      month - 1,
      day,
      hours,
      minutes
    );
  };

  // Get medicine status
  const getMedicineStatus = (medicine) => {
    if (medicine.status === "Taken") {
      return "Taken";
    }

    const scheduledTime = getScheduledTime(medicine);

    if (!scheduledTime) return "Pending";

    const difference =
      currentTime.getTime() - scheduledTime.getTime();

    if (difference > 30 * 60 * 1000) {
      return "Missed";
    }

    if (difference >= -30 * 60 * 1000) {
      return "Due Now";
    }

    return "Upcoming";
  };

  // Fetch medicines
  const fetchMedicines = async () => {
    try {
      if (!token) {
        navigate("/");
        return;
      }

      setLoading(true);
      setError("");

      const response = await getMedicines(token);

      if (response.medicines) {
        setMedicines(response.medicines);
      } else {
        setError(
          response.message || "Unable to load medicines."
        );
      }
    } catch (err) {
      console.error("Dashboard error:", err);
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicines();

    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 30000);

    return () => clearInterval(timer);
  }, []);

  // Filter today's medicines
  const todayMedicines = medicines.filter((medicine) => {
    return (
      medicine.date &&
      medicine.date.slice(0, 10) === getTodayDate()
    );
  });

  // Calculate statistics
  const takenCount = todayMedicines.filter(
    (medicine) => medicine.status === "Taken"
  ).length;

  const missedCount = todayMedicines.filter(
    (medicine) =>
      getMedicineStatus(medicine) === "Missed"
  ).length;

  const upcomingCount = todayMedicines.filter(
    (medicine) =>
      medicine.status !== "Taken" &&
      getMedicineStatus(medicine) !== "Missed"
  ).length;

  // Find next upcoming medicine
  const nextReminder = todayMedicines
    .filter((medicine) => {
      const scheduledTime = getScheduledTime(medicine);

      return (
        medicine.status !== "Taken" &&
        scheduledTime &&
        scheduledTime > currentTime
      );
    })
    .sort((a, b) => {
      return (
        getScheduledTime(a) - getScheduledTime(b)
      );
    })[0];

  // Format time
  const formatTime = (time) => {
    if (!time) return "-";

    const [hours, minutes] = time.split(":").map(Number);

    const date = new Date();
    date.setHours(hours, minutes, 0, 0);

    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Greeting
  const hour = currentTime.getHours();

  const greeting =
    hour < 12
      ? "Good Morning"
      : hour < 17
      ? "Good Afternoon"
      : "Good Evening";

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Navbar />

        <div className="page-content">

          {/* Welcome */}
          <h1>
            {greeting}, {user.name || "User"}! 👋
          </h1>

          <p>
            Here is your medicine schedule for today.
          </p>

          {loading ? (
            <p style={{ marginTop: "30px" }}>
              Loading your medicines...
            </p>
          ) : error ? (
            <p style={{ color: "red", marginTop: "30px" }}>
              {error}
            </p>
          ) : (
            <>

              {/* Statistics */}
              <div className="stats-grid">

                <div className="stat-card">
                  <Pill />
                  <h3>Total Medicines</h3>
                  <h2>{todayMedicines.length}</h2>
                </div>

                <div className="stat-card">
                  <CheckCircle />
                  <h3>Taken Today</h3>
                  <h2>{takenCount}</h2>
                </div>

                <div className="stat-card">
                  <Clock />
                  <h3>Upcoming</h3>
                  <h2>{upcomingCount}</h2>
                </div>

                <div className="stat-card">
                  <AlertCircle />
                  <h3>Missed</h3>
                  <h2>{missedCount}</h2>
                </div>

              </div>

              {/* Next Reminder */}
              <div
                className="medicine-section"
                style={{ marginBottom: "25px" }}
              >
                <h2>
                  <Bell
                    size={20}
                    style={{
                      verticalAlign: "middle",
                      marginRight: "8px",
                    }}
                  />
                  Next Reminder
                </h2>

                {nextReminder ? (
                  <div
                    className="medicine-card"
                    style={{
                      borderLeft: "4px solid #0D9488",
                    }}
                  >
                    <div>
                      <h3>
                        {nextReminder.medicineName}
                      </h3>

                      <p>{nextReminder.dosage}</p>

                      <small>
                        Scheduled at{" "}
                        {formatTime(nextReminder.time)}
                      </small>
                    </div>

                    <span className="status upcoming">
                      Upcoming
                    </span>
                  </div>
                ) : (
                  <p
                    style={{
                      color: "#64748B",
                      padding: "15px 0",
                    }}
                  >
                    No upcoming medicines for today.
                  </p>
                )}
              </div>

              {/* Today's Schedule */}
              <div className="medicine-section">
                <h2>Today's Medicine Schedule</h2>

                {todayMedicines.length > 0 ? (
                  todayMedicines
                    .slice()
                    .sort((a, b) => {
                      return (
                        getScheduledTime(a) -
                        getScheduledTime(b)
                      );
                    })
                    .map((medicine) => {
                      const status =
                        getMedicineStatus(medicine);

                      return (
                        <div
                          className="medicine-card"
                          key={medicine._id}
                        >
                          <div>
                            <h3>
                              {medicine.medicineName}
                            </h3>

                            <p>{medicine.dosage}</p>

                            <small>
                              {formatTime(medicine.time)}
                            </small>
                          </div>

                          <span
                            className={`status ${
                              status === "Taken"
                                ? "taken"
                                : status === "Missed"
                                ? "missed"
                                : "upcoming"
                            }`}
                          >
                            {status}
                          </span>
                        </div>
                      );
                    })
                ) : (
                  <div style={{ padding: "20px 0" }}>
                    <p style={{ color: "#64748B" }}>
                      No medicines scheduled for today.
                    </p>

                    <button
                      onClick={() =>
                        navigate("/add-medicine")
                      }
                      style={{
                        marginTop: "15px",
                        padding: "10px 18px",
                        background: "#0D9488",
                        color: "white",
                        border: "none",
                        borderRadius: "8px",
                        cursor: "pointer",
                      }}
                    >
                      Add Your First Medicine
                    </button>
                  </div>
                )}

              </div>

            </>
          )}

        </div>
      </main>
    </div>
  );
}

export default Dashboard;
