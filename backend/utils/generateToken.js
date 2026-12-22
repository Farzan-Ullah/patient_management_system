
const jwt = require("jsonwebtoken");

const generateToken = (doctorId) => {

    return jwt.sign(
        {
            id: doctorId,
            role: "doctor"
        },

        process.env.JWT_SECRET,

        {
            expiresIn: "1d",
            algorithm: "HS256"
        }
    );

};

module.exports = generateToken;
