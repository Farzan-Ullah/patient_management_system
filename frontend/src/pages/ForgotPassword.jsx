
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  HeartPulse,
  Mail,
  ArrowLeft,
  Lock
} from "lucide-react";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    try {
      // Backend connection will be added in the next steps.
      setMessage(
        "Forgot password page is ready. Backend connection is coming next!"
      );
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* LEFT BRANDING SECTION */}
      <div className="login-decoration">
        <div className="brand-logo">
          <HeartPulse size={34} />
          <span>MediCare</span>
        </div>

        <div className="login-welcome">
          <span className="welcome-tag">
            ACCOUNT RECOVERY
          </span>

          <h1>
            Secure access.
            <br />
            Peace of mind.
          </h1>

          <p>
            Recover access to your MediCare doctor account
            through a secure password reset process.
          </p>
        </div>

        <div className="login-footer">
          © 2026 MediCare. All rights reserved.
        </div>
      </div>

      {/* RIGHT FORM SECTION */}
      <div className="login-form-section">
        <div className="login-form-container">

          {/* MOBILE BRAND */}
          <div className="mobile-brand">
            <HeartPulse size={30} />
            <span>MediCare</span>
          </div>

          {/* PAGE HEADING */}
          <div className="login-heading">
            <span>FORGOT PASSWORD</span>

            <h2>Reset your password</h2>

            <p>
              Enter your registered email address to recover
              your account.
            </p>
          </div>

          {/* RECOVERY FORM */}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="forgot-email">
                Registered Email Address
              </label>

              <div className="input-wrapper">
                <Mail size={19} />

                <input
                  id="forgot-email"
                  type="email"
                  placeholder="doctor@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setMessage("");
                    setError("");
                  }}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {message && (
              <div className="login-success" role="status">
                {message}
              </div>
            )}

            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? "Processing..." : "Continue"}
            </button>
          </form>

          {/* SECURITY MESSAGE */}
          <div className="login-security">
            <Lock size={15} />
            <span>Secure doctor account recovery</span>
          </div>

          {/* BACK TO LOGIN */}
          <Link to="/login" className="back-to-login">
            <ArrowLeft size={17} />
            Back to Login
          </Link>

        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
