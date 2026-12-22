
const Patient = require("../models/Patient");
const Visit = require("../models/Visit");

// GET DASHBOARD STATISTICS
const getDashboardStats = async (req, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const doctorId = req.doctor._id;

    const [
      totalPatients,
      totalVisits,
      patientsToday,
      visitsToday
    ] = await Promise.all([
      Patient.countDocuments({ createdBy: doctorId }),

      Visit.countDocuments({ doctor: doctorId }),

      Patient.countDocuments({
        createdBy: doctorId,
        createdAt: {
          $gte: startOfDay,
          $lte: endOfDay
        }
      }),

      Visit.countDocuments({
        doctor: doctorId,
        visitDate: {
          $gte: startOfDay,
          $lte: endOfDay
        }
      })
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalPatients,
        totalVisits,
        patientsToday,
        visitsToday
      }
    });

  } catch (error) {
    console.error("Dashboard Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics"
    });
  }
};


// GET RECENT PATIENTS
const getRecentPatients = async (req, res) => {
  try {
    const patients = await Patient.find({
      createdBy: req.doctor._id
    })
      .sort({ createdAt: -1 })
      .limit(5)
      .select("name mobile createdAt");

    return res.status(200).json({
      success: true,
      count: patients.length,
      patients
    });

  } catch (error) {
    console.error("Recent Patients Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch recent patients"
    });
  }
};


// GET RECENT VISITS
const getRecentVisits = async (req, res) => {
  try {
    const visits = await Visit.find({
      doctor: req.doctor._id
    })
      .populate("patient", "name mobile")
      .sort({ visitDate: -1, createdAt: -1 })
      .limit(5);

    return res.status(200).json({
      success: true,
      count: visits.length,
      visits
    });

  } catch (error) {
    console.error("Recent Visits Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch recent visits"
    });
  }
};


module.exports = {
  getDashboardStats,
  getRecentPatients,
  getRecentVisits
};
