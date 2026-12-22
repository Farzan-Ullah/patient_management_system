
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Activity,
  FileText,
  Pill,
  UserRound,
  Stethoscope
} from "lucide-react";

import API from "../services/api";

const VisitDetails = () => {
  const { visitId } = useParams();
  const navigate = useNavigate();

  const [visit, setVisit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchVisit = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get(`/visits/${visitId}`);

        const visitData =
          response.data.visit || response.data.data;

        setVisit(visitData);

      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load visit details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchVisit();
  }, [visitId]);

  const formatDateTime = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  if (loading) {
    return (
      <div className="loading-screen">
        Loading visit record...
      </div>
    );
  }

  if (error || !visit) {
    return (
      <div className="patient-details-error">
        <p>{error || "Visit not found."}</p>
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

  const patientId =
    visit.patient?._id || visit.patient;

  const patientName =
    visit.patient?.name || "Patient";

  return (
    <div className="visit-details-page">

      <div className="page-title-row">
        <div>
          <p className="dashboard-eyebrow">MEDICAL RECORD</p>
          <h1>Visit Details</h1>
          <p className="page-description">
            Complete consultation and prescription information.
          </p>
        </div>

        <button
          className="back-button"
          onClick={() => navigate(`/patients/${patientId}`)}
        >
          <ArrowLeft size={17} />
          Back to Patient
        </button>
      </div>

      <section className="visit-detail-banner">
        <div className="visit-detail-banner-icon">
          <Stethoscope size={27} />
        </div>

        <div>
          <h2>{patientName}</h2>
          <p>Patient consultation record</p>
        </div>

        <div className="visit-detail-date">
          <CalendarDays size={18} />
          {formatDateTime(visit.visitDate)}
        </div>
      </section>

      <section className="visit-detail-information">

        <div className="section-heading">
          <Activity size={21} />
          <h2>Consultation Information</h2>
        </div>

        <div className="visit-detail-information-grid">

          <div className="visit-detail-box">
            <span>Symptoms</span>
            <p>{visit.symptoms || "—"}</p>
          </div>

          <div className="visit-detail-box">
            <span>Diagnosis</span>
            <p>{visit.diagnosis || "—"}</p>
          </div>

          <div className="visit-detail-box">
            <span>Treatment</span>
            <p>{visit.treatment || "—"}</p>
          </div>

          <div className="visit-detail-box">
            <span>Doctor's Notes</span>
            <p>{visit.notes || "—"}</p>
          </div>

        </div>
      </section>

      <section className="visit-detail-information">

        <div className="section-heading">
          <Pill size={21} />
          <h2>Prescription</h2>
        </div>

        {visit.prescription?.length > 0 ? (
          <div className="visit-prescription-list">

            {visit.prescription.map((medicine, index) => (
              <div className="visit-prescription-card" key={index}>

                <div className="medicine-number">
                  <Pill size={19} />
                  Medicine {index + 1}
                </div>

                <h3>{medicine.medicineName}</h3>

                <div className="medicine-information-grid">

                  <div>
                    <span>Dosage</span>
                    <strong>{medicine.dosage || "—"}</strong>
                  </div>

                  <div>
                    <span>Frequency</span>
                    <strong>{medicine.frequency || "—"}</strong>
                  </div>

                  <div>
                    <span>Duration</span>
                    <strong>{medicine.duration || "—"}</strong>
                  </div>

                  <div>
                    <span>Instructions</span>
                    <strong>{medicine.instructions || "—"}</strong>
                  </div>

                </div>

              </div>
            ))}

          </div>
        ) : (
          <div className="no-prescription">
            <FileText size={30} />
            <p>No prescription was added for this visit.</p>
          </div>
        )}

      </section>

      <div className="visit-detail-footer">
        <UserRound size={17} />
        <span>Patient: {patientName}</span>
      </div>

    </div>
  );
};

export default VisitDetails;
