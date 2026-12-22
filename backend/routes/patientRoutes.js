const express = require("express");
const router = express.Router();

const {
  registerPatient,
  getAllPatients,
  searchPatients,
  getPatientById,
  updatePatient
} = require("../controllers/patientController");

const protect = require("../middleware/authMiddleware");
const validatePatient = require("../middleware/validatePatient");

router.post("/register", protect, validatePatient, registerPatient);

router.get("/search", protect, searchPatients);

router.get("/", protect, getAllPatients);

router.get("/:id", protect, getPatientById);

router.put("/:id", protect, validatePatient, updatePatient);

module.exports = router;