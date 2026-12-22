

const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const Doctor = require("../models/Doctor");

const protect = async (req, res, next) => {
  try {
    // Check JWT configuration
    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is missing");

      return res.status(500).json({
        success: false,
        message: "Authentication configuration error"
      });
    }

    // Check Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Please login."
      });
    }

    // Extract token
    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is missing"
      });
    }

    // Verify token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      { algorithms: ["HS256"] }
    );

    // Verify doctor role and ID
    if (decoded.role !== "doctor" || !decoded.id) {
      return res.status(403).json({
        success: false,
        message: "Doctor access only"
      });
    }

    // Validate doctor ID
    if (!mongoose.isValidObjectId(decoded.id)) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token"
      });
    }

    // Check whether doctor exists
    const doctor = await Doctor.findById(decoded.id);

    if (!doctor) {
      return res.status(401).json({
        success: false,
        message: "Doctor account no longer exists"
      });
    }

    // Attach doctor to request
    req.doctor = doctor;

    return next();

  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Session expired. Please login again."
      });
    }

    if (
      error.name === "JsonWebTokenError" ||
      error.name === "NotBeforeError"
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token"
      });
    }

    console.error("Authentication Middleware Error:", error);

    return res.status(500).json({
      success: false,
      message: "Authentication failed"
    });
  }
};

module.exports = protect;
