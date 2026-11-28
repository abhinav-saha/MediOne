import { NavLink } from "react-router-dom";
<<<<<<< Updated upstream
import {
  HeartPulse,
  LayoutDashboard,
  MessageCircle,
  CalendarDays,
  UserRound,
} from "lucide-react";

const navItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "AI Assistant", path: "/assistant", icon: MessageCircle },
  { name: "Schedule", path: "/schedule", icon: CalendarDays },
=======
import { HeartPulse, LayoutDashboard, MessageCircle, CalendarDays, UserRound, Clock } from "lucide-react";

const navItems = [
  { name: "Today", path: "/elder/today", icon: LayoutDashboard },
  { name: "Medicines", path: "/elder/medicines", icon: CalendarDays },
  { name: "History", path: "/elder/history", icon: Clock },
  { name: "AI Assistant", path: "/elder/assistant", icon: MessageCircle },
>>>>>>> Stashed changes
  { name: "Profile", path: "/profile", icon: UserRound },
];

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon"><HeartPulse size={23} /></div>
        <span>Medicine Companion</span>
      </div>
      <p className="nav-heading">MENU</p>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {navItems.map(({ name, path, icon: Icon }) => (
<<<<<<< Updated upstream
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
=======
          <NavLink key={path} to={path} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
>>>>>>> Stashed changes
            <Icon size={20} />
            <span>{name}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="sidebar-footer-icon"><HeartPulse size={18} /></div>
        <div>
          <strong>Your health matters</strong>
          <p>Stay consistent, stay healthy.</p>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
