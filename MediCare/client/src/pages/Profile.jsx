import { useNavigate } from "react-router-dom";
import { UserRound } from "lucide-react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import "../styles/Profile.css";

function Profile() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Navbar />

        <div className="profile-content">
          <div className="profile-header">
            <h1>My Profile</h1>
            <p>View your personal account information.</p>
          </div>

          <div className="profile-card">
            <div className="profile-avatar">
              <UserRound size={42} />
            </div>

            <h2>{user.name || "MediCare User"}</h2>
            <p>Registered MediCare Member</p>

            <div className="profile-details">
              <div className="profile-detail">
                <span>Full Name</span>
                <span>{user.name || "Not available"}</span>
              </div>

              <div className="profile-detail">
                <span>Email Address</span>
                <span>{user.email || "Not available"}</span>
              </div>
            </div>

            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Profile;