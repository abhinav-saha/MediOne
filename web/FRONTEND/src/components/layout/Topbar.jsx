import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  MessageCircle,
  CalendarDays,
  UserRound,
} from "lucide-react";

const navItems = [
  { name: "Today", path: "/elder/today", icon: LayoutDashboard },
  { name: "Medicines", path: "/elder/medicines", icon: CalendarDays },
  { name: "Assistant", path: "/elder/assistant", icon: MessageCircle },
  { name: "Profile", path: "/profile", icon: UserRound },
];

function MobileNav() {
  return (
    <nav className="mobile-nav" aria-label="Main navigation">
      {navItems.map(({ name, path, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
          className={({ isActive }) =>
            `mobile-nav-link ${isActive ? "active" : ""}`
          }
        >
          <Icon size={21} />
          <span>{name}</span>
        </NavLink>
      ))}
    </nav>
  );
}

export default MobileNav;