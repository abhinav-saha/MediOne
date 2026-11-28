import { NavLink } from "react-router-dom";
<<<<<<< Updated upstream
import {
  LayoutDashboard,
  MessageCircle,
  CalendarDays,
  UserRound,
} from "lucide-react";

const navItems = [
  { name: "Home", path: "/", icon: LayoutDashboard },
  { name: "Assistant", path: "/assistant", icon: MessageCircle },
  { name: "Schedule", path: "/schedule", icon: CalendarDays },
=======
import { LayoutDashboard, MessageCircle, CalendarDays, UserRound } from "lucide-react";

const navItems = [
  { name: "Today", path: "/elder/today", icon: LayoutDashboard },
  { name: "Medicines", path: "/elder/medicines", icon: CalendarDays },
  { name: "Assistant", path: "/elder/assistant", icon: MessageCircle },
>>>>>>> Stashed changes
  { name: "Profile", path: "/profile", icon: UserRound },
];

function MobileNav() {
  return (
    <nav className="mobile-nav" aria-label="Main navigation">
      {navItems.map(({ name, path, icon: Icon }) => (
<<<<<<< Updated upstream
        <NavLink
          key={path}
          to={path}
          end={path === "/"}
          className={({ isActive }) =>
            `mobile-nav-link ${isActive ? "active" : ""}`
          }
        >
=======
        <NavLink key={path} to={path} className={({ isActive }) => `mobile-nav-link ${isActive ? "active" : ""}`}>
>>>>>>> Stashed changes
          <Icon size={21} />
          <span>{name}</span>
        </NavLink>
      ))}
    </nav>
  );
}

export default MobileNav;
