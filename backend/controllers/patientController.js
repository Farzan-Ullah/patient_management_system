
const Patient = require("../models/Patient");
const mongoose = require("mongoose");

// ==========================================
// REGISTER NEW PATIENT
// POST /api/patients/register
// ==========================================

const registerPatient = async (req, res) => {
  try {
    const { name, mobile, dateOfBirth, gender, address } = req.body;

    if (!name || !mobile || !name.trim() || !mobile.trim()) {
      return res.status(400).json({
        success: false,
        message: "Patient name and mobile number are required"
      });
    }

    const existingPatient = await Patient.findOne({
      mobile: mobile.trim()
    });

    if (existingPatient) {
      return res.status(409).json({
        success: false,
        message: "Patient is already registered. Open the existing patient record.",
        patient: existingPatient
      });
    }

    const patient = await Patient.create({
      name: name.trim(),
      mobile: mobile.trim(),
      dateOfBirth: dateOfBirth || null,
      gender: gender || null,
      address: address || "",
      createdBy: req.doctor._id
    });

    res.status(201).json({
      success: true,
      message: "Patient registered successfully",
      patient
    });

  } catch (error) {
    console.error("Patient Registration Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Patient with this mobile number already exists"
      });
    }

    res.status(500).json({
      success: false,
      message: "Patient registration failed"
    });
  }
};


// ==========================================
// GET ALL PATIENTS
// GET /api/patients
// ==========================================

const getAllPatients = async (req, res) => {
  try {
    const patients = await Patient.find({
      createdBy: req.doctor._id
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      totalPatients: patients.length,
      patients
    });

  } catch (error) {
    console.error("Get Patients Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch patients"
    });
  }
};


// ==========================================
// SEARCH PATIENTS
// GET /api/patients/search?q=Rahul
// ==========================================

const searchPatients = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || !q.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a patient name or mobile number"
      });
    }

    const searchTerm = q.trim();

    const safeSearchTerm = searchTerm.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const patients = await Patient.find({
      createdBy: req.doctor._id,
      $or: [
        { name: { $regex: safeSearchTerm, $options: "i" } },
        { mobile: { $regex: safeSearchTerm } }
      ]
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      totalPatients: patients.length,
      patients
    });

  } catch (error) {
    console.error("Search Patients Error:", error);

    res.status(500).json({
      success: false,
      message: "Patient search failed"
    });
  }
};


// ==========================================
// GET SINGLE PATIENT
// GET /api/patients/:id
// ==========================================

const getPatientById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid patient ID"
      });
    }

    const patient = await Patient.findOne({
      _id: id,
      createdBy: req.doctor._id
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Patient profile fetched successfully",
      patient
    });

  } catch (error) {
    console.error("Get Patient Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch patient profile"
    });
  }
};


// ==========================================
// UPDATE PATIENT
// PUT /api/patients/:id
// ==========================================

const updatePatient = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid patient ID"
      });
    }

    const patient = await Patient.findOne({
      _id: id,
      createdBy: req.doctor._id
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found"
      });
    }

    const { name, mobile, dateOfBirth, gender, address } = req.body;

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Patient name cannot be empty"
        });
      }
      patient.name = name.trim();
    }

    if (mobile !== undefined) {
      if (typeof mobile !== "string" || !mobile.trim()) {
        return res.status(400).json({
          success: false,
          message: "Mobile number cannot be empty"
        });
      }

      const duplicate = await Patient.findOne({
        mobile: mobile.trim(),
        _id: { $ne: id }
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "Another patient already uses this mobile number"
        });
      }

      patient.mobile = mobile.trim();
    }

    if (dateOfBirth !== undefined) {
      patient.dateOfBirth = dateOfBirth || null;
    }

    if (gender !== undefined) {
      patient.gender = gender || null;
    }

    if (address !== undefined) {
      patient.address = address;
    }

    await patient.save();

    res.status(200).json({
      success: true,
      message: "Patient details updated successfully",
      patient
    });

  } catch (error) {
    console.error("Update Patient Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Mobile number already belongs to another patient"
      });
    }

    res.status(500).json({
      success: false,
      message: "Patient update failed"
    });
  }
};


// ==========================================
// EXPORT
// ==========================================

module.exports = {
  registerPatient,
  getAllPatients,
  searchPatients,
  getPatientById,
  updatePatient
};
