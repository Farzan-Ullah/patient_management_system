
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  FileText,
  Pill
} from "lucide-react";

import API from "../services/api";

const getCurrentDateTime = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;

  return new Date(now.getTime() - offset)
    .toISOString()
    .slice(0, 16);
};

const AddVisit = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    symptoms: "",
    diagnosis: "",
    treatment: "",
    notes: "",
    visitDate: getCurrentDateTime()
  });

  const [prescription, setPrescription] = useState([
    {
      medicineName: "",
      dosage: "",
      frequency: "",
      duration: "",
      instructions: ""
    }
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleMedicineChange = (index, e) => {
    const { name, value } = e.target;

    setPrescription((previous) =>
      previous.map((medicine, i) =>
        i === index
          ? { ...medicine, [name]: value }
          : medicine
      )
    );
  };

  const addMedicine = () => {
    setPrescription((previous) => [
      ...previous,
      {
        medicineName: "",
        dosage: "",
        frequency: "",
        duration: "",
        instructions: ""
      }
    ]);
  };

  const removeMedicine = (index) => {
    setPrescription((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!formData.symptoms.trim() || !formData.diagnosis.trim()) {
      setError("Symptoms and diagnosis are required.");
      return;
    }

    const medicines = prescription.filter(
      (medicine) => medicine.medicineName.trim()
    );

    const incompleteMedicine = medicines.some(
      (medicine) => !medicine.medicineName.trim()
    );

    if (incompleteMedicine) {
      setError("Please enter a medicine name.");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post("/visits", {
        patientId: id,
        symptoms: formData.symptoms,
        diagnosis: formData.diagnosis,
        treatment: formData.treatment,
        notes: formData.notes,
        visitDate: new Date(formData.visitDate).toISOString(),
        prescription: medicines
      });

      if (response.data.success) {
        navigate(`/patients/${id}`);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save this visit. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-visit-page">

      <div className="page-title-row">
        <div>
          <p className="dashboard-eyebrow">MEDICAL RECORD</p>
          <h1>Add New Visit</h1>
          <p className="page-description">
            Record consultation details and prescription.
          </p>
        </div>

        <button
          type="button"
          className="back-button"
          onClick={() => navigate(`/patients/${id}`)}
        >
          <ArrowLeft size={17} />
          Back to Profile
        </button>
      </div>

      <form className="visit-form" onSubmit={handleSubmit}>

        {error && (
          <div className="form-error">
            {error}
          </div>
        )}

        <section className="form-section">
          <div className="section-heading">
            <FileText size={21} />
            <h2>Consultation Details</h2>
          </div>

          <div className="form-grid">

            <div className="form-group full-width">
              <label>Visit Date and Time *</label>
              <input
                type="datetime-local"
                name="visitDate"
                value={formData.visitDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group full-width">
              <label>Symptoms *</label>
              <textarea
                name="symptoms"
                value={formData.symptoms}
                onChange={handleChange}
                placeholder="Describe the patient's symptoms..."
                rows="4"
                required
              />
            </div>

            <div className="form-group full-width">
              <label>Diagnosis *</label>
              <textarea
                name="diagnosis"
                value={formData.diagnosis}
                onChange={handleChange}
                placeholder="Enter diagnosis..."
                rows="3"
                required
              />
            </div>

            <div className="form-group full-width">
              <label>Treatment</label>
              <textarea
                name="treatment"
                value={formData.treatment}
                onChange={handleChange}
                placeholder="Describe treatment or procedure..."
                rows="3"
              />
            </div>

            <div className="form-group full-width">
              <label>Doctor's Notes</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Additional clinical observations..."
                rows="3"
              />
            </div>

          </div>
        </section>

        <section className="form-section prescription-form-section">
          <div className="prescription-header">
            <div className="section-heading">
              <Pill size={21} />
              <h2>Prescription</h2>
            </div>

            <button
              type="button"
              className="add-medicine-button"
              onClick={addMedicine}
            >
              <Plus size={16} />
              Add Medicine
            </button>
          </div>

          {prescription.map((medicine, index) => (
            <div className="medicine-form-card" key={index}>

              <div className="medicine-form-heading">
                <h3>Medicine {index + 1}</h3>

                {prescription.length > 1 && (
                  <button
                    type="button"
                    className="remove-medicine-button"
                    onClick={() => removeMedicine(index)}
                    aria-label={`Remove medicine ${index + 1}`}
                  >
                    <Trash2 size={17} />
                    Remove
                  </button>
                )}
              </div>

              <div className="form-grid">

                <div className="form-group">
                  <label>Medicine Name</label>
                  <input
                    name="medicineName"
                    value={medicine.medicineName}
                    onChange={(e) => handleMedicineChange(index, e)}
                    placeholder="Medicine name"
                  />
                </div>

                <div className="form-group">
                  <label>Dosage</label>
                  <input
                    name="dosage"
                    value={medicine.dosage}
                    onChange={(e) => handleMedicineChange(index, e)}
                    placeholder="e.g. 500 mg"
                  />
                </div>

                <div className="form-group">
                  <label>Frequency</label>
                  <input
                    name="frequency"
                    value={medicine.frequency}
                    onChange={(e) => handleMedicineChange(index, e)}
                    placeholder="e.g. Twice daily"
                  />
                </div>

                <div className="form-group">
                  <label>Duration</label>
                  <input
                    name="duration"
                    value={medicine.duration}
                    onChange={(e) => handleMedicineChange(index, e)}
                    placeholder="e.g. 5 days"
                  />
                </div>

                <div className="form-group full-width">
                  <label>Instructions</label>
                  <input
                    name="instructions"
                    value={medicine.instructions}
                    onChange={(e) => handleMedicineChange(index, e)}
                    placeholder="e.g. Take after meals"
                  />
                </div>

              </div>
            </div>
          ))}
        </section>

        <div className="visit-form-actions">
          <button
            type="button"
            className="cancel-button"
            onClick={() => navigate(`/patients/${id}`)}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="primary-button"
            disabled={loading}
          >
            <Save size={17} />
            {loading ? "Saving Visit..." : "Save Visit"}
          </button>
        </div>

      </form>
    </div>
  );
};

export default AddVisit;
