
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  LockKeyhole,
  ShieldCheck,
  Eye,
  EyeOff,
  KeyRound,
  CheckCircle2,
} from "lucide-react";

import "./ForgotPassword.css";

const API_URL = "http://localhost:8080/api";

function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [role, setRole] = useState("HR");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSendOtp = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Please enter your registered email address.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_URL}/password-reset/send-otp`,
        {
          email: email.trim(),
          role: role,
        }
      );

      setSuccess(
        response.data?.message ||
          "OTP has been sent to your registered email."
      );

      setStep(2);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to send OTP. Please check your details."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_URL}/password-reset/verify-otp`,
        {
          email: email.trim(),
          role: role,
          otp: otp,
        }
      );

      if (!response.data?.resetToken) {
        setError("Reset token was not received from the server.");
        return;
      }

      setResetToken(response.data.resetToken);
      setSuccess("OTP verified successfully.");
      setStep(3);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "OTP verification failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword.length < 8 || newPassword.length > 72) {
      setError("Password must contain between 8 and 72 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Password and confirm password do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_URL}/password-reset/reset-password`,
        {
          email: email.trim(),
          role: role,
          resetToken: resetToken,
          newPassword: newPassword,
        }
      );

      setSuccess(
        response.data?.message ||
          "Your password has been reset successfully."
      );

      setStep(4);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to reset password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = () => {
    if (step === 1) {
      return (
        <form onSubmit={handleSendOtp}>
          <div className="forgot-field">
            <label htmlFor="reset-role">Account type</label>

            <select
              id="reset-role"
              value={role}
              onChange={(event) => setRole(event.target.value)}
            >
              <option value="SUPER_ADMIN">Super Admin</option>
              <option value="HR">HR</option>
              <option value="EMPLOYEE">Employee</option>
              <option value="CANDIDATE">Candidate</option>
            </select>
          </div>

          <div className="forgot-field">
            <label htmlFor="reset-email">Registered email address</label>

            <div className="forgot-input-wrapper">
              <Mail size={19} />

              <input
                id="reset-email"
                type="email"
                placeholder="Enter your registered email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="forgot-submit-button"
            disabled={loading}
          >
            {loading ? "Sending OTP..." : "Send OTP"}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>
      );
    }

    if (step === 2) {
      return (
        <form onSubmit={handleVerifyOtp}>
          <div className="forgot-otp-info">
            <Mail size={20} />
            <span>
              Enter the 6-digit OTP sent to <strong>{email}</strong>.
            </span>
          </div>

          <div className="forgot-field">
            <label htmlFor="reset-otp">Verification OTP</label>

            <div className="forgot-input-wrapper">
              <ShieldCheck size={19} />

              <input
                id="reset-otp"
                type="text"
                inputMode="numeric"
                placeholder="Enter 6-digit OTP"
                value={otp}
                maxLength={6}
                onChange={(event) =>
                  setOtp(event.target.value.replace(/\D/g, ""))
                }
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="forgot-submit-button"
            disabled={loading}
          >
            {loading ? "Verifying..." : "Verify OTP"}
            {!loading && <ArrowRight size={18} />}
          </button>

          <button
            type="button"
            className="forgot-back-button"
            onClick={() => {
              setStep(1);
              setOtp("");
              setError("");
              setSuccess("");
            }}
          >
            <ArrowLeft size={16} />
            Change email or account type
          </button>
        </form>
      );
    }

    if (step === 3) {
      return (
        <form onSubmit={handleResetPassword}>
          <div className="forgot-field">
            <label htmlFor="new-password">New password</label>

            <div className="forgot-input-wrapper">
              <LockKeyhole size={19} />

              <input
                id="new-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter new password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                required
              />

              <button
                type="button"
                className="forgot-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <span className="forgot-hint">
              Password must be between 8 and 72 characters.
            </span>
          </div>

          <div className="forgot-field">
            <label htmlFor="confirm-password">Confirm new password</label>

            <div className="forgot-input-wrapper">
              <LockKeyhole size={19} />

              <input
                id="confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                required
              />

              <button
                type="button"
                className="forgot-password-toggle"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
              >
                {showConfirmPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="forgot-submit-button"
            disabled={loading}
          >
            {loading ? "Resetting password..." : "Reset Password"}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>
      );
    }

    return (
      <div className="forgot-complete">
        <div className="forgot-complete-icon">
          <CheckCircle2 size={42} />
        </div>

        <h3>Password Reset Successful!</h3>

        <p>
          Your password has been updated. You can now sign in using your
          new password.
        </p>

        <button
          type="button"
          className="forgot-submit-button"
          onClick={() => navigate("/login")}
        >
          Go to Login
          <ArrowRight size={18} />
        </button>
      </div>
    );
  };

  const stepTitles = {
    1: "Find your account",
    2: "Verify your email",
    3: "Create new password",
    4: "Password updated",
  };

  const stepDescriptions = {
    1: "Enter your account details to receive a verification OTP.",
    2: "We have sent a verification code to your registered email.",
    3: "Choose a new password for your HR Portal account.",
    4: "Your account is ready to use again.",
  };

  return (
    <div className="forgot-page">
      <div className="forgot-container">

        <div className="forgot-brand-panel">
          <div className="forgot-brand-logo">
            <KeyRound size={27} />
          </div>

          <h1>HR Portal</h1>

          <p>
            Securely recover access to your account and get back to work.
          </p>

          <div className="forgot-brand-note">
            <ShieldCheck size={19} />
            <span>Your account security matters to us.</span>
          </div>
        </div>

        <div className="forgot-form-panel">
          <div className="forgot-form-wrapper">

            <Link to="/login" className="forgot-login-link">
              <ArrowLeft size={16} />
              Back to Login
            </Link>

            <div className="forgot-heading">
              <span className="forgot-eyebrow">
                ACCOUNT RECOVERY
              </span>

              <h2>{stepTitles[step]}</h2>

              <p>{stepDescriptions[step]}</p>
            </div>

            {step !== 4 && (
              <div className="forgot-progress">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className={`forgot-progress-step ${
                      step >= item ? "active" : ""
                    }`}
                  />
                ))}
              </div>
            )}

            {error && (
              <div className="forgot-error" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="forgot-success" role="status">
                {success}
              </div>
            )}

            {renderStepContent()}

          </div>
        </div>

      </div>
    </div>
  );
}

export default ForgotPassword;
