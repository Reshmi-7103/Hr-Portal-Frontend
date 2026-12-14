
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  LockKeyhole,
  UserRound,
  ShieldCheck,
  Eye,
  EyeOff,
  CheckCircle2,
  Hash,
} from "lucide-react";

import "./EmployeeActivation.css";

const API_URL = "http://localhost:8080/api";

function EmployeeActivation() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);

  const [employeeCode, setEmployeeCode] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [activationToken, setActivationToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Step 1: Validate employee details and send activation OTP.
  const handleSendOtp = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!employeeCode.trim() || !email.trim()) {
      setError("Please enter your employee code and official email.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_URL}/employee-auth/activate`,
        {
          employeeCode: employeeCode.trim(),
          email: email.trim(),
        }
      );

      setSuccess(
        response.data?.message ||
          "Activation OTP has been sent to your official email."
      );

      setStep(2);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to start account activation. Please check your details."
      );
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify the activation OTP.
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
        `${API_URL}/employee-auth/verify-otp`,
        {
          email: email.trim(),
          otp: otp,
        }
      );

      if (!response.data?.activationToken) {
        setError("Activation token was not received from the server.");
        return;
      }

      setActivationToken(response.data.activationToken);

      setSuccess(
        response.data.message || "OTP verified successfully."
      );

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

  // Step 3: Set the employee account password.
  const handleSetPassword = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (password.length < 8 || password.length > 72) {
      setError("Password must contain between 8 and 72 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Password and confirm password do not match.");
      return;
    }

    if (!activationToken) {
      setError("Please verify your email before setting a password.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_URL}/employee-auth/set-password`,
        {
          activationToken: activationToken,
          password: password,
          confirmPassword: confirmPassword,
        }
      );

      setSuccess(
        response.data?.message ||
          "Your employee account has been activated successfully."
      );

      setStep(4);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to set password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const stepTitles = {
    1: "Activate your account",
    2: "Verify your official email",
    3: "Set your password",
    4: "Account activated",
  };

  const stepDescriptions = {
    1: "Enter the employee code and official email provided by your HR.",
    2: "Enter the verification OTP sent to your registered email.",
    3: "Create a secure password for your employee account.",
    4: "Your employee account is ready. You can now sign in.",
  };

  const renderStep = () => {
    if (step === 1) {
      return (
        <form onSubmit={handleSendOtp}>
          <div className="employee-activation-field">
            <label htmlFor="employee-code">Employee code</label>

            <div className="employee-activation-input">
              <Hash size={19} />

              <input
                id="employee-code"
                type="text"
                placeholder="Enter your employee code"
                value={employeeCode}
                onChange={(event) =>
                  setEmployeeCode(event.target.value)
                }
                required
              />
            </div>
          </div>

          <div className="employee-activation-field">
            <label htmlFor="employee-email">Official email address</label>

            <div className="employee-activation-input">
              <Mail size={19} />

              <input
                id="employee-email"
                type="email"
                placeholder="Enter your registered official email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
          </div>

          <div className="employee-activation-info">
            <ShieldCheck size={19} />

            <p>
              Your HR must create your employee record before you
              can activate your account.
            </p>
          </div>

          <button
            type="submit"
            className="employee-activation-submit"
            disabled={loading}
          >
            {loading ? "Sending OTP..." : "Send Activation OTP"}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>
      );
    }

    if (step === 2) {
      return (
        <form onSubmit={handleVerifyOtp}>
          <div className="employee-activation-otp-info">
            <Mail size={22} />

            <p>
              Enter the 6-digit OTP sent to
              <strong> {email}</strong>.
            </p>
          </div>

          <div className="employee-activation-field">
            <label htmlFor="employee-otp">Verification OTP</label>

            <div className="employee-activation-input">
              <ShieldCheck size={19} />

              <input
                id="employee-otp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(event) =>
                  setOtp(event.target.value.replace(/\D/g, ""))
                }
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="employee-activation-submit"
            disabled={loading}
          >
            {loading ? "Verifying..." : "Verify OTP"}
            {!loading && <ArrowRight size={18} />}
          </button>

          <button
            type="button"
            className="employee-activation-back"
            onClick={() => {
              setStep(1);
              setOtp("");
              setError("");
              setSuccess("");
            }}
          >
            <ArrowLeft size={16} />
            Back to employee details
          </button>
        </form>
      );
    }

    if (step === 3) {
      return (
        <form onSubmit={handleSetPassword}>
          <div className="employee-activation-verified">
            <CheckCircle2 size={18} />
            Official email verified successfully.
          </div>

          <div className="employee-activation-field">
            <label htmlFor="employee-password">New password</label>

            <div className="employee-activation-input">
              <LockKeyhole size={19} />

              <input
                id="employee-password"
                type={showPassword ? "text" : "password"}
                placeholder="Create your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />

              <button
                type="button"
                className="employee-activation-eye"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <span className="employee-activation-hint">
              Password must contain between 8 and 72 characters.
            </span>
          </div>

          <div className="employee-activation-field">
            <label htmlFor="employee-confirm-password">
              Confirm password
            </label>

            <div className="employee-activation-input">
              <LockKeyhole size={19} />

              <input
                id="employee-confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                required
              />

              <button
                type="button"
                className="employee-activation-eye"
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
            className="employee-activation-submit"
            disabled={loading}
          >
            {loading ? "Activating account..." : "Activate Account"}
            {!loading && <ArrowRight size={18} />}
          </button>

          <button
            type="button"
            className="employee-activation-back"
            onClick={() => {
              setStep(2);
              setError("");
              setSuccess("");
            }}
          >
            <ArrowLeft size={16} />
            Back
          </button>
        </form>
      );
    }

    return (
      <div className="employee-activation-complete">
        <div className="employee-activation-complete-icon">
          <CheckCircle2 size={44} />
        </div>

        <h3>Account Activated!</h3>

        <p>
          Your employee account has been activated successfully.
          You can now log in using your official email and new password.
        </p>

        <button
          type="button"
          className="employee-activation-submit"
          onClick={() => navigate("/login")}
        >
          Go to Login
          <ArrowRight size={18} />
        </button>
      </div>
    );
  };

  return (
    <div className="employee-activation-page">
      <div className="employee-activation-container">

        <section className="employee-activation-brand">
          <div className="employee-activation-brand-content">
            <div className="employee-activation-brand-icon">
              <UserRound size={27} />
            </div>

            <h1>HR Portal</h1>

            <p>
              Activate your employee account and get access
              to your company workspace.
            </p>

            <div className="employee-activation-brand-feature">
              <ShieldCheck size={20} />
              <span>Secure employee account activation</span>
            </div>
          </div>

          <div className="employee-activation-brand-footer">
            Your workplace, connected.
          </div>
        </section>

        <section className="employee-activation-form-panel">
          <div className="employee-activation-form-wrapper">

            <Link
              to="/login"
              className="employee-activation-login-link"
            >
              <ArrowLeft size={16} />
              Back to Login
            </Link>

            <div className="employee-activation-heading">
              <span className="employee-activation-eyebrow">
                EMPLOYEE ACCOUNT ACTIVATION
              </span>

              <h2>{stepTitles[step]}</h2>

              <p>{stepDescriptions[step]}</p>
            </div>

            {step !== 4 && (
              <div className="employee-activation-progress">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className={`employee-activation-progress-step ${
                      step >= item ? "active" : ""
                    }`}
                  />
                ))}
              </div>
            )}

            {error && (
              <div className="employee-activation-error" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="employee-activation-success" role="status">
                {success}
              </div>
            )}

            {renderStep()}

          </div>
        </section>

      </div>
    </div>
  );
}

export default EmployeeActivation;
