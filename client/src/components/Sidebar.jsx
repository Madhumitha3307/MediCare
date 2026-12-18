import {
  LayoutDashboard,
  PlusCircle,
  Pill,
  History,
  User,
  LogOut,
  HeartPulse
} from "lucide-react";

function Sidebar() {
  return (
    <aside className="sidebar">

      <div className="sidebar-logo">
        <HeartPulse size={30} />
        <h2>MediCare</h2>
      </div>

      <p className="sidebar-subtitle">Smart Medicine Reminder</p>

      <nav>
        <a href="/dashboard">
          <LayoutDashboard size={20} /> Dashboard
        </a>

        <a href="/add-medicine">
          <PlusCircle size={20} /> Add Medicine
        </a>

        <a href="/medicines">
          <Pill size={20} /> My Medicines
        </a>

        <a href="/history">
          <History size={20} /> History
        </a>

        <a href="/profile">
          <User size={20} /> Profile
        </a>
      </nav>

      <div className="sidebar-logout">
        <a href="/">
          <LogOut size={20} /> Logout
        </a>
      </div>

    </aside>
  );
}

export default Sidebar;