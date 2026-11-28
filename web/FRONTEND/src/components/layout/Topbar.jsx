import { useLocation } from "react-router-dom";
import { Bell, UserRound } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
<<<<<<< Updated upstream

const pageTitles = {
  "/": "Dashboard",
  "/assistant": "AI Assistant",
  "/schedule": "Medication Schedule",
=======
import { useMedicationContext } from "../../context/MedicationContext";

const pageTitles = {
  "/": "Dashboard",
  "/elder/today": "Dashboard",
  "/elder/medicines": "Medicines",
  "/elder/medicines/new": "Add Medicine",
  "/elder/history": "Dose History",
  "/elder/assistant": "AI Assistant",
>>>>>>> Stashed changes
  "/profile": "Your Profile",
};

function Topbar() {
  const { pathname } = useLocation();
<<<<<<< Updated upstream
=======
  const { profile } = useMedicationContext();
>>>>>>> Stashed changes
  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
<<<<<<< Updated upstream
=======
  const initials = profile.name
    ? profile.name.trim().split(/\s+/).map((part) => part[0]).join("").toUpperCase().slice(0, 2)
    : "";
>>>>>>> Stashed changes

  return (
    <header className="topbar">
      <div className="topbar-heading">
        <h2>{pageTitles[pathname] || "Medicine Companion"}</h2>
        <p>{today}</p>
      </div>
      <div className="topbar-actions">
        <ThemeToggle />
        <button className="notification-button" type="button" aria-label="Notifications are not enabled yet" title="Notifications are not enabled yet">
          <Bell size={19} />
        </button>
<<<<<<< Updated upstream

        <div className="user-avatar">AS</div>
=======
        <div className="user-avatar" aria-label={profile.name || "Your profile"}>
          {initials || <UserRound size={17} />}
        </div>
>>>>>>> Stashed changes
      </div>
    </header>
  );
}

export default Topbar;