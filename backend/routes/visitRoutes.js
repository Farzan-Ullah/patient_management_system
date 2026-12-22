const express = require("express");
const router = express.Router();

const {
  addVisit,
  getPatientVisits,
  getVisitById
} = require("../controllers/visitController");

const protect = require("../middleware/authMiddleware");

router.post("/", protect, addVisit);

router.get("/patient/:patientId", protect, getPatientVisits);

router.get("/:visitId", protect, getVisitById);

module.exports = router;