const express = require("express");
const router = express.Router();

const {
  getDashboardStats,
  getRecentPatients,
  getRecentVisits
} = require("../controllers/dashboardController");

const protect = require("../middleware/authMiddleware");

router.get("/stats", protect, getDashboardStats);
router.get("/recent-patients", protect, getRecentPatients);
router.get("/recent-visits", protect, getRecentVisits);
module.exports = router;