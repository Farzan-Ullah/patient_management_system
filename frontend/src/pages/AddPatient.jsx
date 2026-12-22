
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserPlus, ArrowLeft, Save } from "lucide-react";
import API from "../services/api";

const AddPatient = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    dateOfBirth: "",
    gender: "",
    address: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await API.post("/patients/register", {
        ...formData,
        dateOfBirth: formData.dateOfBirth || null,
        gender: formData.gender || null
      });

      const patient = response.data.patient || response.data.data;

      if (patient?._id) {
        navigate(`/patients/${patient._id}`);
      } else {
        navigate("/patients");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to register patient. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-patient-page">
      <div className="page-title-row">
        <div>
          <p className="dashboard-eyebrow">PATIENT MANAGEMENT</p>
          <h1>Register New Patient</h1>
          <p className="page-description">
            Add a new patient to your clinic records.
          </p>
        </div>

        <button
          className="back-button"
          onClick={() => navigate("/patients")}
        >
          <ArrowLeft size={17} />
          Back to Patients
        </button>
      </div>

      <div className="patient-form-card">
        <div className="form-card-heading">
          <div className="form-heading-icon">
            <UserPlus size={23} />
          </div>

          <div>
            <h2>Patient Information</h2>
            <p>Enter the patient's personal details below.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="patient-form-grid">
            <div className="form-group">
              <label htmlFor="name">Patient Full Name *</label>
              <input
                className="standard-input"
                id="name"
                name="name"
                type="text"
                placeholder="Enter full name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="mobile">Mobile Number *</label>
              <input
                className="standard-input"
                id="mobile"
                name="mobile"
                type="tel"
                placeholder="Enter mobile number"
                value={formData.mobile}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="dateOfBirth">Date of Birth</label>
              <input
                className="standard-input"
                id="dateOfBirth"
                name="dateOfBirth"
                type="date"
                value={formData.dateOfBirth}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="gender">Gender</label>
              <select
                className="standard-input"
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group full-width">
              <label htmlFor="address">Address</label>
              <textarea
                className="standard-input address-input"
                id="address"
                name="address"
                placeholder="Enter complete address"
                value={formData.address}
                onChange={handleChange}
                rows="4"
              />
            </div>
          </div>

          {error && <div className="page-error">{error}</div>}

          <div className="patient-form-actions">
            <button
              type="button"
              className="cancel-button"
              onClick={() => navigate("/patients")}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="primary-button"
              disabled={loading}
            >
              <Save size={18} />
              {loading ? "Registering..." : "Register Patient"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddPatient;
