
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Activity,
  CalendarDays,
  UserPlus,
  ArrowRight,
  RefreshCw,
  Eye,
  Clock
} from "lucide-react";

import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
  const { doctor } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [recentPatients, setRecentPatients] = useState([]);
  const [recentVisits, setRecentVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const [statsRes, patientsRes, visitsRes] = await Promise.all([
        API.get("/dashboard/stats"),
        API.get("/dashboard/recent-patients"),
        API.get("/dashboard/recent-visits")
      ]);

      setStats(statsRes.data.stats);
      setRecentPatients(patientsRes.data.patients || []);
      setRecentVisits(visitsRes.data.visits || []);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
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
        Loading dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-error">
        <p>{error}</p>

        <button
          className="primary-button"
          onClick={fetchDashboard}
        >
          <RefreshCw size={17} />
          Try Again
        </button>
      </div>
    );
  }

  const cards = [
    {
      title: "Total Patients",
      value: stats?.totalPatients ?? 0,
      icon: <Users size={23} />,
      description: "Registered patients"
    },
    {
      title: "Total Visits",
      value: stats?.totalVisits ?? 0,
      icon: <Activity size={23} />,
      description: "Recorded consultations"
    },
    {
      title: "Today's Visits",
      value: stats?.todayVisits ?? 0,
      icon: <CalendarDays size={23} />,
      description: "Consultations today"
    }
  ];

  return (
    <div className="dashboard-page">

      {/* WELCOME SECTION */}

      <div className="dashboard-welcome">
        <div>
          <p className="dashboard-eyebrow">CLINIC OVERVIEW</p>

          <h1>
         Good day, Dr. {(doctor?.name || "Doctor")
  .replace(/^(dr\.?\s*)+/i, "")
  .trim()
  .replace(/^./, char => char.toUpperCase())}!
          </h1>

          <p>
            Here's what's happening at your clinic today.
          </p>
        </div>

        <div className="dashboard-date">
          <CalendarDays size={18} />

          {new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric"
          })}
        </div>
      </div>

      {/* QUICK ACTIONS */}

      <div className="dashboard-quick-actions">

        <div>
          <h2>Quick Actions</h2>
          <p>Manage your clinic efficiently.</p>
        </div>

        <div className="quick-action-buttons">

          <button
            className="primary-button"
            onClick={() => navigate("/patients/add")}
          >
            <UserPlus size={18} />
            Register Patient
          </button>

          <button
            className="secondary-action-button"
            onClick={() => navigate("/patients")}
          >
            <Users size={18} />
            View All Patients
          </button>

        </div>
      </div>

      {/* STATISTICS */}

      <div className="stats-grid">

        {cards.map((card) => (
          <div className="stat-card" key={card.title}>

            <div className="stat-icon">
              {card.icon}
            </div>

            <div>
              <p>{card.title}</p>
              <h2>{card.value}</h2>
              <span className="stat-description">
                {card.description}
              </span>
            </div>

          </div>
        ))}

      </div>

      {/* RECENT RECORDS */}

      <div className="dashboard-columns">

        {/* RECENT PATIENTS */}

        <section className="dashboard-panel">

          <div className="panel-heading">
            <div>
              <h2>Recent Patients</h2>
              <p>Latest registered patients</p>
            </div>

            <Users size={21} />
          </div>

          {recentPatients.length === 0 ? (
            <div className="dashboard-empty">
              <Users size={32} />
              <h3>No patients yet</h3>
              <p>Register your first patient to get started.</p>

              <button
                className="text-action-button"
                onClick={() => navigate("/patients/add")}
              >
                Register Patient <ArrowRight size={15} />
              </button>
            </div>
          ) : (
            <div className="dashboard-list">

              {recentPatients.map((patient) => (
                <button
                  className="dashboard-list-item dashboard-clickable"
                  key={patient._id}
                  onClick={() =>
                    navigate(`/patients/${patient._id}`)
                  }
                >

                  <div className="patient-avatar">
                    {patient.name?.charAt(0).toUpperCase()}
                  </div>

                  <div className="dashboard-item-content">
                    <h3>{patient.name}</h3>
                    <p>{patient.mobile}</p>
                    <span>
                      Registered: {formatDate(patient.createdAt)}
                    </span>
                  </div>

                  <Eye size={17} className="dashboard-view-icon" />

                </button>
              ))}

            </div>
          )}

          <button
            className="panel-footer-button"
            onClick={() => navigate("/patients")}
          >
            View All Patients
            <ArrowRight size={16} />
          </button>

        </section>

        {/* RECENT VISITS */}

        <section className="dashboard-panel">

          <div className="panel-heading">
            <div>
              <h2>Recent Visits</h2>
              <p>Latest patient consultations</p>
            </div>

            <Activity size={21} />
          </div>

          {recentVisits.length === 0 ? (
            <div className="dashboard-empty">
              <Activity size={32} />
              <h3>No visits recorded yet</h3>
              <p>Patient consultations will appear here.</p>
            </div>
          ) : (
            <div className="dashboard-list">

              {recentVisits.map((visit) => (
                <button
                  className="dashboard-list-item dashboard-clickable"
                  key={visit._id}
                  onClick={() =>
                    navigate(`/visits/${visit._id}`)
                  }
                >

                  <div className="patient-avatar visit-avatar">
                    <Activity size={18} />
                  </div>

                  <div className="dashboard-item-content">
                    <h3>
                      {visit.patient?.name || "Patient"}
                    </h3>

                    <p>{visit.diagnosis}</p>

                    <span>
                      <Clock size={12} />
                      {formatDateTime(visit.visitDate)}
                    </span>
                  </div>

                  <Eye size={17} className="dashboard-view-icon" />

                </button>
              ))}

            </div>
          )}

          <button
            className="panel-footer-button"
            onClick={() => navigate("/patients")}
          >
            Browse Patient Records
            <ArrowRight size={16} />
          </button>

        </section>

      </div>

      {/* REFRESH */}

      <div className="dashboard-refresh">
        <button
          className="refresh-button"
          onClick={fetchDashboard}
        >
          <RefreshCw size={16} />
          Refresh Dashboard
        </button>
      </div>

    </div>
  );
};

export default Dashboard;
