import { useState, useEffect, useRef } from "react";
import {
  Bell,
  Search,
  UserCircle,
  X,
  Volume2,
  VolumeX,
  Monitor,
} from "lucide-react";
import { Link } from "react-router-dom";
import { getMedicines } from "../services/api";

function Navbar() {
  const [showNotifications, setShowNotifications] = useState(false);
  const [medicines, setMedicines] = useState([]);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const [notificationEnabled, setNotificationEnabled] = useState(
    "Notification" in window &&
      Notification.permission === "granted"
  );

  const alertedMedicines = useRef(new Set());
  const audioContext = useRef(null);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // Two-tone bell sound for 15 seconds
  const playSound = async () => {
    try {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

      if (!audioContext.current) {
        audioContext.current = new AudioContextClass();
      }

      const ctx = audioContext.current;

      if (ctx.state === "suspended") {
        await ctx.resume();
      }

      const startTime = ctx.currentTime;
      const endTime = startTime + 15;

      const frequencies = [880, 660];

      let noteIndex = 0;
      let noteTime = startTime;

      while (noteTime < endTime) {
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();

        const duration = Math.min(0.3, endTime - noteTime);

        oscillator.type = "sine";
        oscillator.frequency.value =
          frequencies[noteIndex % 2];

        oscillator.connect(gain);
        gain.connect(ctx.destination);

        gain.gain.setValueAtTime(0, noteTime);
        gain.gain.linearRampToValueAtTime(
          0.2,
          noteTime + 0.04
        );

        gain.gain.exponentialRampToValueAtTime(
          0.001,
          noteTime + duration
        );

        oscillator.start(noteTime);
        oscillator.stop(noteTime + duration);

        noteTime += 0.48;
        noteIndex++;
      }
    } catch (error) {
      console.error("Sound error:", error);
    }
  };

  // Enable sound
  const enableSound = async () => {
    try {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

      if (!audioContext.current) {
        audioContext.current = new AudioContextClass();
      }

      await audioContext.current.resume();

      setSoundEnabled(true);

      alert("Medicine reminder sound enabled!");
    } catch (error) {
      alert("Unable to enable sound.");
    }
  };

  // Enable browser notifications
  const enableNotifications = async () => {
    if (!("Notification" in window)) {
      alert("Your browser does not support notifications.");
      return;
    }

    const permission = await Notification.requestPermission();

    if (permission === "granted") {
      setNotificationEnabled(true);
      alert("Browser notifications enabled!");
    } else {
      alert("Please allow notifications in your browser settings.");
    }
  };

  // Get medicine reminder status
  const getReminderStatus = (medicine) => {
    if (medicine.status === "Taken") return "Taken";

    const [year, month, day] = medicine.date
      .slice(0, 10)
      .split("-")
      .map(Number);

    const [hours, minutes] = medicine.time
      .split(":")
      .map(Number);

    const scheduledTime = new Date(
      year,
      month - 1,
      day,
      hours,
      minutes
    );

    const difference =
      scheduledTime.getTime() - new Date().getTime();

    if (difference < -30 * 60 * 1000) {
      return "Missed";
    }

    if (difference <= 30 * 60 * 1000) {
      return "Due Now";
    }

    return "Upcoming";
  };

  // Fetch medicines and check reminders
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) return;

        const response = await getMedicines(token);

        if (!response.medicines) return;

        setMedicines(response.medicines);

        const now = new Date();

        response.medicines.forEach((medicine) => {
          if (medicine.status === "Taken") return;

          const [year, month, day] = medicine.date
            .slice(0, 10)
            .split("-")
            .map(Number);

          const [hours, minutes] = medicine.time
            .split(":")
            .map(Number);

          const scheduledTime = new Date(
            year,
            month - 1,
            day,
            hours,
            minutes
          );

          const difference =
            now.getTime() - scheduledTime.getTime();

          const reminderKey =
            `${medicine._id}-${year}-${month}-${day}`;

          // Alert once within one minute after scheduled time
          if (
            difference >= 0 &&
            difference <= 60000 &&
            !alertedMedicines.current.has(reminderKey)
          ) {
            alertedMedicines.current.add(reminderKey);

            if (soundEnabled) {
              playSound();
            }

            if (
              notificationEnabled &&
              "Notification" in window &&
              Notification.permission === "granted"
            ) {
              new Notification("MediCare Reminder", {
                body: `Time to take ${medicine.medicineName} - ${medicine.dosage}`,
                tag: reminderKey,
              });
            }
          }
        });
      } catch (error) {
        console.error("Notification error:", error);
      }
    };

    fetchNotifications();

    const interval = setInterval(
      fetchNotifications,
      30000
    );

    return () => clearInterval(interval);
  }, [soundEnabled, notificationEnabled]);

  const pendingMedicines = medicines.filter(
    (medicine) => medicine.status !== "Taken"
  );

  return (
    <header className="navbar">

      {/* Search */}
      <div className="navbar-search">
        <Search size={20} />
        <input
          type="text"
          placeholder="Search medicines..."
        />
      </div>

      <div className="navbar-actions">

        {/* Notification Section */}
        <div style={{ position: "relative" }}>

          <button
            className="notification-button"
            onClick={() =>
              setShowNotifications(!showNotifications)
            }
          >
            <Bell size={22} />

            {pendingMedicines.length > 0 && (
              <span className="notification-dot"></span>
            )}
          </button>

          {showNotifications && (
            <div
              style={{
                position: "absolute",
                top: "50px",
                right: "0",
                width: "330px",
                maxHeight: "450px",
                overflowY: "auto",
                background: "white",
                border: "1px solid #E2E8F0",
                borderRadius: "12px",
                padding: "18px",
                boxShadow: "0 5px 20px rgba(0,0,0,0.12)",
                zIndex: 1000,
              }}
            >

              {/* Header */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "15px",
                }}
              >
                <h3 style={{ color: "#142B45" }}>
                  Notifications
                </h3>

                <button
                  onClick={() =>
                    setShowNotifications(false)
                  }
                  style={{
                    border: "none",
                    background: "none",
                  }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Browser Notification Button */}
              <button
                onClick={enableNotifications}
                style={{
                  width: "100%",
                  padding: "10px",
                  marginBottom: "8px",
                  border: "1px solid #E2E8F0",
                  borderRadius: "8px",
                  background: "white",
                  color: "#142B45",
                }}
              >
                <Monitor size={16} />{" "}
                {notificationEnabled
                  ? "Browser Notifications Enabled"
                  : "Enable Browser Notifications"}
              </button>

              {/* Sound Button */}
              <button
                onClick={enableSound}
                style={{
                  width: "100%",
                  padding: "10px",
                  marginBottom: "15px",
                  border: "1px solid #E2E8F0",
                  borderRadius: "8px",
                  background: "white",
                  color: "#142B45",
                }}
              >
                {soundEnabled ? (
                  <Volume2 size={16} />
                ) : (
                  <VolumeX size={16} />
                )}{" "}
                {soundEnabled
                  ? "Sound Enabled"
                  : "Enable Sound"}
              </button>

              {/* Medicine Notifications */}
              {pendingMedicines.length > 0 ? (
                pendingMedicines.map((medicine) => {
                  const status =
                    getReminderStatus(medicine);

                  const color =
                    status === "Due Now"
                      ? "#EA580C"
                      : status === "Missed"
                      ? "#EF4444"
                      : "#0D9488";

                  return (
                    <div
                      key={medicine._id}
                      style={{
                        padding: "12px 0",
                        borderBottom: "1px solid #E2E8F0",
                      }}
                    >
                      <strong style={{ color: "#142B45" }}>
                        {medicine.medicineName}
                      </strong>

                      <p style={{ fontSize: "13px", marginTop: "5px" }}>
                        Dosage: {medicine.dosage}
                      </p>

                      <p style={{ fontSize: "13px", marginTop: "4px" }}>
                        Time: {medicine.time}
                      </p>

                      <span
                        style={{
                          display: "inline-block",
                          marginTop: "7px",
                          padding: "5px 10px",
                          borderRadius: "15px",
                          background: `${color}15`,
                          color: color,
                          fontSize: "12px",
                          fontWeight: "600",
                        }}
                      >
                        {status}
                      </span>
                    </div>
                  );
                })
              ) : (
                <p
                  style={{
                    color: "#64748B",
                    fontSize: "14px",
                  }}
                >
                  No medicine reminders.
                </p>
              )}

            </div>
          )}
        </div>

        {/* Profile Link */}
        <Link
          to="/profile"
          className="navbar-user"
          style={{
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <UserCircle size={32} />
          <span>{user.name || "My Profile"}</span>
        </Link>

      </div>
    </header>
  );
}

export default Navbar;