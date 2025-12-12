// src/components/BottomNav.jsx
import { NavLink } from "react-router-dom";

import HomeIcon from "../assets/House.png";
import NotesIcon from "../assets/Notes.png";
import ReflectIcon from "../assets/Reflect.png";
import InsightsIcon from "../assets/Insights.png";
import AccountIcon from "../assets/Account.png";

export default function BottomNav() {
  return (
    <nav className="bottom-nav">
      <NavLink to="/" end className="nav-item">
        <img src={HomeIcon} alt="Home" className="nav-icon" />
        <span className="nav-label">Home</span>
      </NavLink>

      <NavLink to="/notes" className="nav-item">
        <img src={NotesIcon} alt="Notes" className="nav-icon" />
        <span className="nav-label">Notes</span>
      </NavLink>

      <NavLink to="/reflect" className="nav-item">
        <img src={ReflectIcon} alt="Reflect" className="nav-icon" />
        <span className="nav-label">Reflect</span>
      </NavLink>

      <NavLink to="/insights" className="nav-item">
        <img src={InsightsIcon} alt="Insights" className="nav-icon" />
        <span className="nav-label">Insights</span>
      </NavLink>

      <NavLink to="/account" className="nav-item">
        <img src={AccountIcon} alt="Account" className="nav-icon" />
        <span className="nav-label">Account</span>
      </NavLink>
    </nav>
  );
}
