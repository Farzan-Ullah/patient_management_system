
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const connectDB = require("../config/db");
const Doctor = require("../models/Doctor");

const createDoctor = async () => {
    try {
        await connectDB();

        const { DOCTOR_NAME, DOCTOR_EMAIL, DOCTOR_PASSWORD } = process.env;

        if (!DOCTOR_NAME || !DOCTOR_EMAIL || !DOCTOR_PASSWORD) {
            throw new Error("Doctor environment variables are missing");
        }

        const existingDoctor = await Doctor.findOne({
            email: DOCTOR_EMAIL.toLowerCase()
        });

        if (existingDoctor) {
            console.log("Doctor account already exists");
            return;
        }

        const hashedPassword = await bcrypt.hash(DOCTOR_PASSWORD, 12);

        await Doctor.create({
            name: DOCTOR_NAME,
            email: DOCTOR_EMAIL,
            password: hashedPassword
        });

        console.log("Doctor account created successfully");

    } catch (error) {
        console.log("Doctor creation failed:", error.message);

    } finally {
        await mongoose.connection.close();
    }
};

createDoctor();
