
import { Menu, Bell, UserCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Header = ({ onMenuClick }) => {
  const { doctor } = useAuth();
  const navigate = useNavigate();

  const doctorName = (doctor?.name || "Doctor")
  .replace(/^(dr\.?\s*)+/i, "")
  .trim()
  .replace(/^./, char => char.toUpperCase());

  return (
    <header className="app-header">
      <button className="menu-button" onClick={onMenuClick}>
        <Menu size={23} />
      </button>

      <div className="header-right">
        <div className="header-notification">
          <Bell size={20} />
        </div>

        <button
          className="header-doctor profile-button"
          onClick={() => navigate("/profile")}
          title="Manage Doctor Profile"
        >
          <UserCircle size={34} />

          <div>
            <strong>Dr. {doctorName}</strong>
            <span>Administrator</span>
          </div>
        </button>
      </div>
    </header>
  );
};

export default Header;
