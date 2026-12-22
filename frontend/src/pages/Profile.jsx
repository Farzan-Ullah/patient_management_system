
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserCircle, Lock, Save } from "lucide-react";

import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const Profile = () => {
  const { doctor, updateDoctor } = useAuth();

  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    name: "",
    phone: "",
    specialization: "",
    clinicName: "",
    clinicAddress: ""
  });

  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");

  const [profileError, setProfileError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Load doctor details
  useEffect(() => {
    if (doctor) {
      setProfile({
        name: doctor.name || "",
        phone: doctor.phone || "",
        specialization: doctor.specialization || "",
        clinicName: doctor.clinicName || "",
        clinicAddress: doctor.clinicAddress || ""
      });
    }
  }, [doctor]);

  // Handle profile input changes
  const handleProfileChange = (e) => {
    const { name, value } = e.target;

    setProfile({
      ...profile,
      [name]: value
    });
  };

  // Save profile
  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    setProfileLoading(true);
    setProfileMessage("");
    setProfileError("");

    try {
      const response = await API.put("/auth/profile", profile);
updateDoctor(response.data.doctor);

setProfileMessage("Profile updated successfully!");

// Go to dashboard after successful update
setTimeout(() => {
  navigate("/dashboard");
}, 1000);
    } catch (error) {
      setProfileError(
        error.response?.data?.message || "Failed to update profile"
      );
    } finally {
      setProfileLoading(false);
    }
  };

  // Handle password input changes
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPassword({
      ...password,
      [name]: value
    });
  };

  // Change password
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (password.newPassword !== password.confirmPassword) {
      setPasswordError("New passwords do not match");
      return;
    }

    if (password.newPassword.length < 8) {
      setPasswordError("New password must contain at least 8 characters");
      return;
    }

    setPasswordLoading(true);

    try {
      const response = await API.put("/auth/change-password", {
        currentPassword: password.currentPassword,
        newPassword: password.newPassword
      });

      setPasswordMessage(response.data.message);

      setPassword({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });

    } catch (error) {
      setPasswordError(
        error.response?.data?.message || "Failed to change password"
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="profile-page">

      <div className="page-header">
        <div>
          <h1>Doctor Profile</h1>
          <p>Manage your personal and clinic information</p>
        </div>
      </div>

      {/* PERSONAL INFORMATION */}
      <div className="profile-card">

        <div className="profile-card-header">
          <UserCircle size={23} />
          <div>
            <h2>Personal & Clinic Information</h2>
            <p>Update your professional details</p>
          </div>
        </div>

        <form onSubmit={handleProfileSubmit}>

          <div className="profile-form-grid">

            <div className="form-group">
              <label>Doctor Name</label>
              <input
                type="text"
                name="name"
                value={profile.name}
                onChange={handleProfileChange}
                placeholder="Enter doctor name"
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                value={doctor?.email || ""}
                readOnly
                disabled
              />
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={profile.phone}
                onChange={handleProfileChange}
                placeholder="Enter phone number"
              />
            </div>

            <div className="form-group">
              <label>Specialization</label>
              <input
                type="text"
                name="specialization"
                value={profile.specialization}
                onChange={handleProfileChange}
                placeholder="e.g. General Physician"
              />
            </div>

            <div className="form-group">
              <label>Clinic Name</label>
              <input
                type="text"
                name="clinicName"
                value={profile.clinicName}
                onChange={handleProfileChange}
                placeholder="Enter clinic name"
              />
            </div>

            <div className="form-group full-width">
              <label>Clinic Address</label>
              <textarea
                name="clinicAddress"
                value={profile.clinicAddress}
                onChange={handleProfileChange}
                placeholder="Enter complete clinic address"
                rows="3"
              />
            </div>

          </div>

          {profileMessage && (
            <p className="success-message">{profileMessage}</p>
          )}

          {profileError && (
            <p className="error-message">{profileError}</p>
          )}

          <button
            type="submit"
            className="primary-button"
            disabled={profileLoading}
          >
            <Save size={18} />
            {profileLoading ? "Saving..." : "Save Profile"}
          </button>

        </form>
      </div>

      {/* CHANGE PASSWORD */}
      <div className="profile-card">

        <div className="profile-card-header">
          <Lock size={23} />
          <div>
            <h2>Change Password</h2>
            <p>Keep your account secure</p>
          </div>
        </div>

        <form onSubmit={handlePasswordSubmit}>

          <div className="profile-form-grid">

            <div className="form-group full-width">
              <label>Current Password</label>
              <input
                type="password"
                name="currentPassword"
                value={password.currentPassword}
                onChange={handlePasswordChange}
                placeholder="Enter current password"
                required
              />
            </div>

            <div className="form-group">
              <label>New Password</label>
              <input
                type="password"
                name="newPassword"
                value={password.newPassword}
                onChange={handlePasswordChange}
                placeholder="Minimum 8 characters"
                minLength="8"
                required
              />
            </div>

            <div className="form-group">
              <label>Confirm New Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={password.confirmPassword}
                onChange={handlePasswordChange}
                placeholder="Confirm new password"
                required
              />
            </div>

          </div>

          {passwordMessage && (
            <p className="success-message">{passwordMessage}</p>
          )}

          {passwordError && (
            <p className="error-message">{passwordError}</p>
          )}

          <button
            type="submit"
            className="primary-button"
            disabled={passwordLoading}
          >
            <Lock size={18} />
            {passwordLoading ? "Updating..." : "Change Password"}
          </button>

        </form>
      </div>

    </div>
  );
};

export default Profile;
