
const mongoose = require("mongoose");

const prescriptionSchema = new mongoose.Schema(
  {
    medicineName: {
      type: String,
      required: true,
      trim: true
    },

    dosage: {
      type: String,
      default: ""
    },

    frequency: {
      type: String,
      default: ""
    },

    duration: {
      type: String,
      default: ""
    },

    instructions: {
      type: String,
      default: ""
    }
  },
  { _id: false }
);

const visitSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true
    },

    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true
    },

    symptoms: {
      type: String,
      required: true,
      trim: true
    },

    diagnosis: {
      type: String,
      required: true,
      trim: true
    },

    treatment: {
      type: String,
      default: ""
    },

    prescription: [prescriptionSchema],

    notes: {
      type: String,
      default: ""
    },

    visitDate: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

visitSchema.index({ patient: 1, visitDate: -1 });

const Visit = mongoose.model("Visit", visitSchema);

module.exports = Visit;
