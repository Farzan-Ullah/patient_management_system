
const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },

    password: {
      type: String,
      required: true,
      select: false
    },

    phone: {
      type: String,
      trim: true,
      default: ""
    },

    specialization: {
      type: String,
      trim: true,
      default: ""
    },

    clinicName: {
      type: String,
      trim: true,
      default: ""
    },

    clinicAddress: {
      type: String,
      trim: true,
      default: ""
    },

    // Password reset fields
    resetPasswordToken: {
      type: String,
      default: undefined,
      select: false
    },

    resetPasswordExpires: {
      type: Date,
      default: undefined,
      select: false
    }
  },
  {
    timestamps: true
  }
);

const Doctor = mongoose.model("Doctor", doctorSchema);

module.exports = Doctor;
