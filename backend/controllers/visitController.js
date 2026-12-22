
const mongoose = require("mongoose");

const Patient = require("../models/Patient");
const Visit = require("../models/Visit");

// ADD A NEW VISIT
const addVisit = async (req, res) => {
  try {
    const {
      patientId,
      symptoms,
      diagnosis,
      treatment,
      prescription,
      notes,
      visitDate
    } = req.body;

    // Validate required fields
    if (
      typeof patientId !== "string" ||
      !patientId.trim() ||
      typeof symptoms !== "string" ||
      !symptoms.trim() ||
      typeof diagnosis !== "string" ||
      !diagnosis.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Patient ID, symptoms and diagnosis are required"
      });
    }

    // Validate patient ID
    if (!mongoose.isValidObjectId(patientId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid patient ID"
      });
    }

    // Validate optional text fields
    if (
      (treatment !== undefined && typeof treatment !== "string") ||
      (notes !== undefined && typeof notes !== "string")
    ) {
      return res.status(400).json({
        success: false,
        message: "Treatment and notes must be strings"
      });
    }

    // Validate prescription
    if (prescription !== undefined) {
      if (!Array.isArray(prescription)) {
        return res.status(400).json({
          success: false,
          message: "Prescription must be an array"
        });
      }

      for (const medicine of prescription) {
        if (
          !medicine ||
          typeof medicine !== "object" ||
          Array.isArray(medicine) ||
          typeof medicine.medicineName !== "string" ||
          !medicine.medicineName.trim()
        ) {
          return res.status(400).json({
            success: false,
            message: "Every prescription must have a valid medicine name"
          });
        }

        const optionalFields = [
          "dosage",
          "frequency",
          "duration",
          "instructions"
        ];

        for (const field of optionalFields) {
          if (
            medicine[field] !== undefined &&
            typeof medicine[field] !== "string"
          ) {
            return res.status(400).json({
              success: false,
              message: `${field} must be a string`
            });
          }
        }
      }
    }

    // Validate visit date
    if (visitDate !== undefined) {
      const date = new Date(visitDate);

      if (
        !visitDate ||
        Number.isNaN(date.getTime()) ||
        date > new Date()
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid visit date"
        });
      }
    }

    // Confirm patient belongs to logged-in doctor
    const patient = await Patient.findOne({
      _id: patientId,
      createdBy: req.doctor._id
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found"
      });
    }

    // Create a separate visit record
    const visit = await Visit.create({
      patient: patient._id,
      doctor: req.doctor._id,
      symptoms: symptoms.trim(),
      diagnosis: diagnosis.trim(),
      treatment: treatment?.trim() || "",
      prescription: prescription || [],
      notes: notes?.trim() || "",
      ...(visitDate ? { visitDate } : {})
    });

    return res.status(201).json({
      success: true,
      message: "Patient visit added successfully",
      visit
    });

  } catch (error) {
    console.error("Add Visit Error:", error);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid visit information"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to add patient visit"
    });
  }
};


// GET ALL VISITS OF A PATIENT
const getPatientVisits = async (req, res) => {
  try {
    const { patientId } = req.params;

    if (!mongoose.isValidObjectId(patientId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid patient ID"
      });
    }

    const patient = await Patient.findOne({
      _id: patientId,
      createdBy: req.doctor._id
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found"
      });
    }

    const visits = await Visit.find({
      patient: patientId,
      doctor: req.doctor._id
    }).sort({ visitDate: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      patient: {
        id: patient._id,
        name: patient.name,
        mobile: patient.mobile
      },
      totalVisits: visits.length,
      visits
    });

  } catch (error) {
    console.error("Get Patient Visits Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch patient visits"
    });
  }
};


// GET A SINGLE VISIT
const getVisitById = async (req, res) => {
  try {
    const { visitId } = req.params;

    if (!mongoose.isValidObjectId(visitId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid visit ID"
      });
    }

    const visit = await Visit.findOne({
      _id: visitId,
      doctor: req.doctor._id
    }).populate("patient", "name mobile");

    if (!visit) {
      return res.status(404).json({
        success: false,
        message: "Visit not found"
      });
    }

    return res.status(200).json({
      success: true,
      visit
    });

  } catch (error) {
    console.error("Get Visit Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch visit"
    });
  }
};


module.exports = {
  addVisit,
  getPatientVisits,
  getVisitById
};

