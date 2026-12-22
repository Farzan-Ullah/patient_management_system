
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { HeartPulse, Eye, EyeOff, Lock, Mail } from "lucide-react";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await login(email.trim(), password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to login. Please try again."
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
          <span className="welcome-tag">DOCTOR PORTAL</span>

          <h1>
            Better care.
            <br />
            Better health.
          </h1>

          <p>
            Your complete patient management workspace.
            Manage patient records, visits and medical history
            securely in one place.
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
            <span>WELCOME BACK</span>
            <h2>Doctor Login</h2>
            <p>Enter your credentials to access your dashboard.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email Address</label>

              <div className="input-wrapper">
                <Mail size={19} />

                <input
                  id="email"
                  type="email"
                  placeholder="doctor@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="username"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>

              <div className="input-wrapper">
                <Lock size={19} />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>

              <div className="forgot-password-link">
                <Link to="/forgot-password">
                  Forgot Password?
                </Link>
              </div>
            </div>

            {error && (
              <div className="login-error">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In to Dashboard"}
            </button>
          </form>

          <div className="login-security">
            <Lock size={15} />
            <span>Secure access for authorized doctor only</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
