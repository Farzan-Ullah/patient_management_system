
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
    HeartPulse,
    Lock,
    Eye,
    EyeOff,
    ArrowLeft,
    CheckCircle
} from "lucide-react";

import API from "../services/api";

const ResetPassword = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const token = searchParams.get("token");

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!token) {
            setError("Invalid or missing password reset link.");
            return;
        }

        if (password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            const response = await API.post("/auth/reset-password", {
                token,
                newPassword: password
            });

            setSuccess(response.data.message);

            setTimeout(() => {
                navigate("/login");
            }, 2000);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to reset password. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">

            <div className="login-decoration">

                <div className="brand-logo">
                    <HeartPulse size={34} />
                    <span>MediCare</span>
                </div>

                <div className="login-welcome">
                    <span className="welcome-tag">
                        ACCOUNT SECURITY
                    </span>

                    <h1>
                        A fresh start.<br />
                        Secure access.
                    </h1>

                    <p>
                        Create a new password to regain secure access
                        to your MediCare doctor account.
                    </p>
                </div>

                <div className="login-footer">
                    © 2026 MediCare. All rights reserved.
                </div>

            </div>

            <div className="login-form-section">

                <div className="login-form-container">

                    <div className="mobile-brand">
                        <HeartPulse size={30} />
                        <span>MediCare</span>
                    </div>

                    <div className="login-heading">
                        <span>RESET PASSWORD</span>

                        <h2>Create new password</h2>

                        <p>
                            Enter and confirm your new password below.
                        </p>
                    </div>

                    {!token ? (
                        <div className="login-error">
                            Invalid or missing password reset link.
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit}>

                            <div className="form-group">
                                <label htmlFor="password">
                                    New Password
                                </label>

                                <div className="input-wrapper">
                                    <Lock size={19} />

                                    <input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Enter new password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        minLength={8}
                                    />

                                    <button
                                        type="button"
                                        className="password-toggle"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? (
                                            <EyeOff size={19} />
                                        ) : (
                                            <Eye size={19} />
                                        )}
                                    </button>
                                </div>
                            </div>

                            <div className="form-group">
                                <label htmlFor="confirmPassword">
                                    Confirm New Password
                                </label>

                                <div className="input-wrapper">
                                    <Lock size={19} />

                                    <input
                                        id="confirmPassword"
                                        type={showConfirmPassword ? "text" : "password"}
                                        placeholder="Confirm new password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        required
                                        minLength={8}
                                    />

                                    <button
                                        type="button"
                                        className="password-toggle"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    >
                                        {showConfirmPassword ? (
                                            <EyeOff size={19} />
                                        ) : (
                                            <Eye size={19} />
                                        )}
                                    </button>
                                </div>
                            </div>

                            {error && (
                                <div className="login-error">
                                    {error}
                                </div>
                            )}

                            {success && (
                                <div className="login-success">
                                    <CheckCircle size={17} />
                                    {success}
                                </div>
                            )}

                            <button
                                type="submit"
                                className="login-button"
                                disabled={loading || Boolean(success)}
                            >
                                {loading ? "Updating Password..." : "Reset Password"}
                            </button>

                        </form>
                    )}

                    <div className="login-security">
                        <Lock size={15} />
                        <span>Your password is securely encrypted.</span>
                    </div>

                    <Link to="/login" className="back-to-login">
                        <ArrowLeft size={17} />
                        Back to Login
                    </Link>

                </div>

            </div>

        </div>
    );
};

export default ResetPassword;
