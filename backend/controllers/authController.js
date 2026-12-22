
const Doctor = require("../models/Doctor");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const generateToken = require("../utils/generateToken");

// Helper: Return safe doctor details
const getDoctorDetails = (doctor) => ({
    id: doctor._id,
    name: doctor.name,
    email: doctor.email,
    phone: doctor.phone || "",
    specialization: doctor.specialization || "",
    clinicName: doctor.clinicName || "",
    clinicAddress: doctor.clinicAddress || ""
});

// DOCTOR LOGIN
const loginDoctor = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid email and password are required"
            });
        }

        const doctor = await Doctor.findOne({
            email: email.toLowerCase().trim()
        }).select("+password");

        if (!doctor) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            password,
            doctor.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = generateToken(doctor._id);

        res.status(200).json({
            success: true,
            message: "Doctor login successful",
            token,
            doctor: getDoctorDetails(doctor)
        });

    } catch (error) {
        console.error("Login Error:", error);

        res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
};

// GET DOCTOR PROFILE
const getProfile = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.doctor._id);

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor profile not found"
            });
        }

        res.status(200).json({
            success: true,
            doctor: getDoctorDetails(doctor)
        });

    } catch (error) {
        console.error("Get Profile Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch doctor profile"
        });
    }
};

// UPDATE DOCTOR PROFILE
const updateProfile = async (req, res) => {
    try {
        const {
            name,
            phone,
            specialization,
            clinicName,
            clinicAddress
        } = req.body;

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Doctor name is required"
            });
        }

        const doctor = await Doctor.findById(req.doctor._id);

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor profile not found"
            });
        }

        const fields = {
            phone,
            specialization,
            clinicName,
            clinicAddress
        };

        for (const [field, value] of Object.entries(fields)) {
            if (value !== undefined && typeof value !== "string") {
                return res.status(400).json({
                    success: false,
                    message: `Invalid ${field}`
                });
            }
        }

        doctor.name = name.trim();

        if (phone !== undefined) doctor.phone = phone.trim();
        if (specialization !== undefined) doctor.specialization = specialization.trim();
        if (clinicName !== undefined) doctor.clinicName = clinicName.trim();
        if (clinicAddress !== undefined) doctor.clinicAddress = clinicAddress.trim();

        await doctor.save();

        res.status(200).json({
            success: true,
            message: "Doctor profile updated successfully",
            doctor: getDoctorDetails(doctor)
        });

    } catch (error) {
        console.error("Update Profile Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update doctor profile"
        });
    }
};

// CHANGE DOCTOR PASSWORD
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (
            typeof currentPassword !== "string" ||
            typeof newPassword !== "string" ||
            !currentPassword ||
            !newPassword
        ) {
            return res.status(400).json({
                success: false,
                message: "Current and new passwords are required"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "New password must contain at least 8 characters"
            });
        }

        const doctor = await Doctor.findById(req.doctor._id)
            .select("+password");

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor account not found"
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            currentPassword,
            doctor.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Current password is incorrect"
            });
        }

        doctor.password = await bcrypt.hash(newPassword, 12);

        await doctor.save();

        res.status(200).json({
            success: true,
            message: "Password changed successfully"
        });

    } catch (error) {
        console.error("Change Password Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to change password"
        });
    }
};

// FORGOT PASSWORD
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (typeof email !== "string" || !email.trim()) {
            return res.status(400).json({
                success: false,
                message: "Valid email address is required"
            });
        }

        const doctor = await Doctor.findOne({
            email: email.toLowerCase().trim()
        });

        // Do not reveal whether the email exists.
        if (doctor) {
            // Generate a secure random token.
            const resetToken = crypto.randomBytes(32).toString("hex");

            // Store only the hashed token.
            doctor.resetPasswordToken = crypto
                .createHash("sha256")
                .update(resetToken)
                .digest("hex");

            // Token expires after 15 minutes.
            doctor.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

            await doctor.save();

            // Email delivery will be connected later.
            // Never return the raw reset token in the API response.
        }

        return res.status(200).json({
            success: true,
            message: "If an account exists, reset instructions will be sent once email delivery is configured."
        });

    } catch (error) {
        console.error("Forgot Password Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to process password reset request"
        });
    }
};

// RESET PASSWORD
const resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;

        if (
            typeof token !== "string" ||
            !token.trim() ||
            typeof newPassword !== "string" ||
            !newPassword
        ) {
            return res.status(400).json({
                success: false,
                message: "Reset token and new password are required"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "New password must contain at least 8 characters"
            });
        }

        // Hash the received token to compare with the database.
        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Find a matching token that has not expired.
        const doctor = await Doctor.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: Date.now() }
        }).select("+password +resetPasswordToken +resetPasswordExpires");

        if (!doctor) {
            return res.status(400).json({
                success: false,
                message: "Reset token is invalid or has expired"
            });
        }

        // Update password.
        doctor.password = await bcrypt.hash(newPassword, 12);

        // Make the reset token one-time use.
        doctor.resetPasswordToken = undefined;
        doctor.resetPasswordExpires = undefined;

        await doctor.save();

        res.status(200).json({
            success: true,
            message: "Password reset successfully. Please log in with your new password."
        });

    } catch (error) {
        console.error("Reset Password Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to reset password"
        });
    }
};

module.exports = {
    loginDoctor,
    getProfile,
    updateProfile,
    changePassword,
    forgotPassword,
    resetPassword
};
