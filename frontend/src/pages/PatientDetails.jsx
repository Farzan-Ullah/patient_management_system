
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  Phone,
  CalendarDays,
  MapPin,
  Plus,
  ClipboardList,
  Activity,
  FileText,
  Pencil,
  Save,
  X
} from "lucide-react";

import API from "../services/api";

const PatientDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [patient, setPatient] = useState(null);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [editError, setEditError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    dateOfBirth: "",
    gender: "",
    address: ""
  });

  const fetchPatientDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const [patientRes, visitsRes] = await Promise.all([
        API.get(`/patients/${id}`),
        API.get(`/visits/patient/${id}`)
      ]);

      const patientData =
        patientRes.data.patient || patientRes.data.data;

      setPatient(patientData);
      setVisits(visitsRes.data.visits || []);

      setFormData({
        name: patientData.name || "",
        mobile: patientData.mobile || "",
        dateOfBirth: patientData.dateOfBirth
          ? new Date(patientData.dateOfBirth)
              .toISOString()
              .slice(0, 10)
          : "",
        gender: patientData.gender || "",
        address: patientData.address || ""
      });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load patient details."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatientDetails();
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleEdit = () => {
    setEditError("");

    setFormData({
      name: patient.name || "",
      mobile: patient.mobile || "",
      dateOfBirth: patient.dateOfBirth
        ? new Date(patient.dateOfBirth).toISOString().slice(0, 10)
        : "",
      gender: patient.gender || "",
      address: patient.address || ""
    });

    setEditMode(true);
  };

  const handleCancelEdit = () => {
    setEditMode(false);
    setEditError("");
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setEditError("");

    if (!formData.name.trim() || !formData.mobile.trim()) {
      setEditError("Patient name and mobile number are required.");
      return;
    }

    try {
      setSaving(true);

      const response = await API.put(`/patients/${id}`, {
        name: formData.name.trim(),
        mobile: formData.mobile.trim(),
        dateOfBirth: formData.dateOfBirth || null,
        gender: formData.gender || null,
        address: formData.address.trim()
      });

      const updatedPatient =
        response.data.patient || response.data.data;

      if (updatedPatient) {
        setPatient(updatedPatient);
      } else {
        await fetchPatientDetails();
      }

      setEditMode(false);
      setEditError("");

    } catch (err) {
      setEditError(
        err.response?.data?.message ||
        "Unable to update patient details."
      );
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric"
    });
  };

  const formatDateTime = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  if (loading) {
    return (
      <div className="loading-screen">
        Loading patient record...
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div className="patient-details-error">
        <p>{error || "Patient not found."}</p>

        <button
          className="back-button"
          onClick={() => navigate("/patients")}
        >
          <ArrowLeft size={17} />
          Back to Patients
        </button>
      </div>
    );
  }

  return (
    <div className="patient-details-page">

      <div className="page-title-row">
        <div>
          <p className="dashboard-eyebrow">PATIENT RECORD</p>
          <h1>Patient Profile</h1>
          <p className="page-description">
            View personal information and medical history.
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

      <section className="patient-profile-card">

        <div className="profile-main">
          <div className="profile-avatar">
            {patient.name?.charAt(0).toUpperCase()}
          </div>

          <div>
            <h2>{patient.name}</h2>
            <p>Patient ID: {patient._id}</p>
          </div>
        </div>

        <div className="profile-actions">
          <button
            className="edit-patient-button"
            onClick={handleEdit}
          >
            <Pencil size={17} />
            Edit Patient
          </button>

          <button
            className="primary-button"
            onClick={() => navigate(`/patients/${id}/add-visit`)}
          >
            <Plus size={18} />
            Add New Visit
          </button>
        </div>

      </section>

      {editMode && (
        <section className="edit-patient-card">

          <div className="section-heading">
            <Pencil size={21} />
            <h2>Edit Patient Information</h2>
          </div>

          {editError && (
            <div className="form-error">
              {editError}
            </div>
          )}

          <form onSubmit={handleUpdate}>

            <div className="form-grid">

              <div className="form-group">
                <label>Patient Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Mobile Number *</label>
                <input
                  type="tel"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Date of Birth</label>
                <input
                  type="date"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Gender</label>
                <select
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
                <label>Address</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Enter patient address"
                />
              </div>

            </div>

            <div className="edit-form-actions">

              <button
                type="button"
                className="cancel-button"
                onClick={handleCancelEdit}
                disabled={saving}
              >
                <X size={17} />
                Cancel
              </button>

              <button
                type="submit"
                className="primary-button"
                disabled={saving}
              >
                <Save size={17} />
                {saving ? "Updating..." : "Save Changes"}
              </button>

            </div>

          </form>
        </section>
      )}

      <section className="patient-information-card">

        <div className="section-heading">
          <UserRound size={21} />
          <h2>Personal Information</h2>
        </div>

        <div className="patient-information-grid">

          <div className="information-item">
            <Phone size={19} />
            <div>
              <span>Mobile Number</span>
              <strong>{patient.mobile}</strong>
            </div>
          </div>

          <div className="information-item">
            <UserRound size={19} />
            <div>
              <span>Gender</span>
              <strong>{patient.gender || "Not provided"}</strong>
            </div>
          </div>

          <div className="information-item">
            <CalendarDays size={19} />
            <div>
              <span>Date of Birth</span>
              <strong>{formatDate(patient.dateOfBirth)}</strong>
            </div>
          </div>

          <div className="information-item">
            <CalendarDays size={19} />
            <div>
              <span>Registration Date</span>
              <strong>{formatDateTime(patient.createdAt)}</strong>
            </div>
          </div>

          <div className="information-item address-information">
            <MapPin size={19} />
            <div>
              <span>Address</span>
              <strong>{patient.address || "Not provided"}</strong>
            </div>
          </div>

        </div>
      </section>

      <section className="visit-history-section">

        <div className="section-heading history-heading">
          <div>
            <h2>Medical Visit History</h2>
            <p>All consultations recorded for this patient.</p>
          </div>

          <div className="visit-count">
            {visits.length} {visits.length === 1 ? "Visit" : "Visits"}
          </div>
        </div>

        {visits.length === 0 ? (
          <div className="no-visits">
            <ClipboardList size={38} />
            <h3>No visit history yet</h3>
            <p>Add the first consultation for this patient.</p>

            <button
              className="primary-button"
              onClick={() => navigate(`/patients/${id}/add-visit`)}
            >
              <Plus size={17} />
              Add First Visit
            </button>
          </div>
        ) : (
          <div className="visit-history-list">

            {visits.map((visit, index) => (
              <article
  className="visit-history-card visit-history-clickable"
  key={visit._id}
  onClick={() => navigate(`/visits/${visit._id}`)}
>

                <div className="visit-card-top">
                  <div className="visit-number">
                    <Activity size={18} />
                    <strong>Visit {visits.length - index}</strong>
                  </div>

                  <span className="visit-date">
                    <CalendarDays size={15} />
                    {formatDateTime(visit.visitDate)}
                  </span>
                </div>

                <div className="visit-details-grid">

                  <div className="visit-detail">
                    <span>Symptoms</span>
                    <p>{visit.symptoms || "—"}</p>
                  </div>

                  <div className="visit-detail">
                    <span>Diagnosis</span>
                    <p>{visit.diagnosis || "—"}</p>
                  </div>

                  <div className="visit-detail">
                    <span>Treatment</span>
                    <p>{visit.treatment || "—"}</p>
                  </div>

                  <div className="visit-detail">
                    <span>Doctor's Notes</span>
                    <p>{visit.notes || "—"}</p>
                  </div>

                </div>

                {visit.prescription?.length > 0 && (
                  <div className="prescription-section">

                    <div className="prescription-title">
                      <FileText size={18} />
                      <h3>Prescription</h3>
                    </div>

                    <div className="prescription-list">

                      {visit.prescription.map((medicine, medicineIndex) => (
                        <div
                          className="medicine-item"
                          key={medicineIndex}
                        >
                          <strong>{medicine.medicineName}</strong>
                          <span>{medicine.dosage || "—"}</span>
                          <span>{medicine.frequency || "—"}</span>
                          <span>{medicine.duration || "—"}</span>

                          {medicine.instructions && (
                            <p>{medicine.instructions}</p>
                          )}
                        </div>
                      ))}

                    </div>
                  </div>
                )}

              </article>
            ))}

          </div>
        )}

      </section>
    </div>
  );
};

export default PatientDetails;
