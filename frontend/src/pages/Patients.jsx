
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  UserPlus,
  Users,
  Eye,
  RefreshCw
} from "lucide-react";

import API from "../services/api";

const Patients = () => {
  const navigate = useNavigate();

  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPatients = async (searchValue = "") => {
    try {
      setLoading(true);
      setError("");

      const query = searchValue.trim();

      const response = query
        ? await API.get("/patients/search", {
            params: { q: query }
          })
        : await API.get("/patients");

      setPatients(
        response.data.patients ||
        response.data.data ||
        []
      );

    } catch (err) {
      setPatients([]);

      setError(
        err.response?.data?.message ||
        "Unable to load patients."
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPatients(search);
  };

  const handleRefresh = () => {
    setSearch("");
    fetchPatients("");
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <div className="patients-page">

      <div className="page-title-row">
        <div>
          <p className="dashboard-eyebrow">
            PATIENT MANAGEMENT
          </p>

          <h1>All Patients</h1>

          <p className="page-description">
            View, search and manage your registered patients.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => navigate("/patients/add")}
        >
          <UserPlus size={18} />
          Add New Patient
        </button>
      </div>

      <div className="patients-summary">
        <div className="patients-summary-icon">
          <Users size={23} />
        </div>

        <div>
          <span>
            {search.trim()
              ? "Matching Patients"
              : "Total Registered Patients"}
          </span>

          <h2>{patients.length}</h2>
        </div>
      </div>

      <div className="patients-table-card">

        <form
          className="patient-search"
          onSubmit={handleSearch}
        >
          <Search size={19} />

          <input
            type="text"
            placeholder="Search by patient name or mobile number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <button type="submit">
            Search
          </button>

          <button
            type="button"
            className="refresh-button"
            onClick={handleRefresh}
            title="Show all patients"
          >
            <RefreshCw size={17} />
          </button>
        </form>

        {error && (
          <div className="page-error">
            {error}
          </div>
        )}

        {loading ? (
          <div className="table-message">
            Loading patients...
          </div>
        ) : patients.length === 0 ? (
          <div className="table-message">
            <Users size={35} />

            <h3>No patients found</h3>

            <p>
              Try another search or register a new patient.
            </p>
          </div>
        ) : (
          <div className="table-scroll">

            <table className="patients-table">

              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Mobile Number</th>
                  <th>Gender</th>
                  <th>Registered On</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {patients.map((patient) => (
                  <tr key={patient._id}>

                    <td>
                      <div className="patient-table-name">

                        <div className="patient-avatar">
                          {patient.name?.charAt(0).toUpperCase()}
                        </div>

                        <strong>{patient.name}</strong>

                      </div>
                    </td>

                    <td>{patient.mobile}</td>

                    <td>{patient.gender || "—"}</td>

                    <td>{formatDate(patient.createdAt)}</td>

                    <td>
                      <button
                        className="view-patient-button"
                        onClick={() =>
                          navigate(`/patients/${patient._id}`)
                        }
                      >
                        <Eye size={16} />
                        View
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>

          </div>
        )}

        {!loading && patients.length > 0 && (
          <div className="table-footer">
            Showing {patients.length} patient(s)
          </div>
        )}

      </div>
    </div>
  );
};

export default Patients;

