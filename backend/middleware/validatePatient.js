
const validatePatient = (req, res, next) => {
  const { name, mobile, dateOfBirth, gender, address } = req.body;

  // Registration requires name and mobile.
  if (req.method === "POST") {
    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof mobile !== "string" ||
      !mobile.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Patient name and mobile number are required"
      });
    }
  }

  // Validate name.
  if (name !== undefined) {
    if (typeof name !== "string" || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Name must contain at least 2 characters"
      });
    }
  }

  // Validate mobile.
  if (mobile !== undefined) {
    if (
      typeof mobile !== "string" ||
      !/^\+?[0-9\s-]+$/.test(mobile.trim()) ||
      mobile.replace(/\D/g, "").length < 7 ||
      mobile.replace(/\D/g, "").length > 15
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid mobile number"
      });
    }
  }

  // Validate date of birth.
  if (dateOfBirth !== undefined && dateOfBirth !== null && dateOfBirth !== "") {
    const date = new Date(dateOfBirth);

    if (Number.isNaN(date.getTime()) || date > new Date()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid date of birth"
      });
    }
  }

  // Validate gender.
  if (gender !== undefined && gender !== null && gender !== "") {
    if (
      typeof gender !== "string" ||
      !["Male", "Female", "Other"].includes(gender)
    ) {
      return res.status(400).json({
        success: false,
        message: "Gender must be Male, Female, or Other"
      });
    }
  }

  // Validate address.
  if (address !== undefined && typeof address !== "string") {
    return res.status(400).json({
      success: false,
      message: "Address must be a string"
    });
  }

  next();
};

module.exports = validatePatient;
