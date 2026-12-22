
const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Patient name is required"],
      trim: true
    },

    mobile: {
      type: String,
      required: [true, "Patient mobile number is required"],
      trim: true
    },

    dateOfBirth: {
      type: Date,
      default: null
    },

    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
      default: null
    },

    address: {
      type: String,
      trim: true,
      default: ""
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate patient records with the same mobile number.
patientSchema.index({ mobile: 1 }, { unique: true });

const Patient = mongoose.model("Patient", patientSchema);

module.exports = Patient;
