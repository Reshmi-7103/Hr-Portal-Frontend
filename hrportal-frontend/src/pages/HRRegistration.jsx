
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  ArrowRight,
  UserRound,
  Mail,
  LockKeyhole,
  Phone,
  CalendarDays,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

import "./HRRegistration.css";

const API_URL = "http://localhost:8080/api";

function HRRegistration() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    otp: "",
    verificationToken: "",
    phone: "",
    dateOfBirth: "",
    dateOfJoining: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const updateField = (field, value) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // Step 1: Start HR registration and send OTP.
  const handleStartRegistration = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (formData.password.length < 8 || formData.password.length > 72) {
      setError("Password must contain between 8 and 72 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Password and confirm password do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_URL}/hr/register`,
        {
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
          confirmPassword: formData.confirmPassword,
        }
      );

      setSuccess(
        response.data?.message ||
          "Registration started. OTP has been sent to your email."
      );

      setStep(2);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to start registration. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify the email OTP.
  const handleVerifyOtp = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!/^\d{6}$/.test(formData.otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_URL}/hr/verify-otp`,
        {
          email: formData.email.trim(),
          otp: formData.otp,
        }
      );

      const verificationToken = response.data?.verificationToken;

      if (!verificationToken) {
        setError("Email verification token was not received.");
        return;
      }

      updateField("verificationToken", verificationToken);

      setSuccess("Email verified successfully.");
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

  // Step 3: Submit additional HR registration details.
  const handleCompleteRegistration = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!/^\d{10}$/.test(formData.phone)) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    if (!formData.verificationToken) {
      setError("Email verification is required before continuing.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_URL}/hr/complete-registration`,
        {
          email: formData.email.trim(),
          phone: formData.phone,
          dateOfBirth: formData.dateOfBirth,
          dateOfJoining: formData.dateOfJoining,
          verificationToken: formData.verificationToken,
        }
      );

      setSuccess(
        response.data?.message ||
          "Registration completed. Your account is pending approval."
      );

      setStep(4);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Unable to complete registration. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const renderRegistrationStep = () => {
    if (step === 1) {
      return (
        <form onSubmit={handleStartRegistration}>
          <div className="hr-reg-grid">

            <div className="hr-reg-field hr-reg-full">
              <label htmlFor="hr-name">Full name</label>

              <div className="hr-reg-input">
                <UserRound size={19} />

                <input
                  id="hr-name"
                  type="text"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={(event) =>
                    updateField("name", event.target.value)
                  }
                  required
                />
              </div>
            </div>

            <div className="hr-reg-field hr-reg-full">
              <label htmlFor="hr-email">Email address</label>

              <div className="hr-reg-input">
                <Mail size={19} />

                <input
                  id="hr-email"
                  type="email"
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={(event) =>
                    updateField("email", event.target.value)
                  }
                  required
                />
              </div>
            </div>

            <div className="hr-reg-field">
              <label htmlFor="hr-password">Password</label>

              <div className="hr-reg-input">
                <LockKeyhole size={19} />

                <input
                  id="hr-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create password"
                  value={formData.password}
                  onChange={(event) =>
                    updateField("password", event.target.value)
                  }
                  required
                />

                <button
                  type="button"
                  className="hr-reg-eye"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            <div className="hr-reg-field">
              <label htmlFor="hr-confirm-password">
                Confirm password
              </label>

              <div className="hr-reg-input">
                <LockKeyhole size={19} />

                <input
                  id="hr-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm password"
                  value={formData.confirmPassword}
                  onChange={(event) =>
                    updateField("confirmPassword", event.target.value)
                  }
                  required
                />

                <button
                  type="button"
                  className="hr-reg-eye"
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

          </div>

          <p className="hr-reg-hint">
            Password must contain between 8 and 72 characters.
          </p>

          <button
            type="submit"
            className="hr-reg-submit"
            disabled={loading}
          >
            {loading ? "Sending OTP..." : "Continue"}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>
      );
    }

    if (step === 2) {
      return (
        <form onSubmit={handleVerifyOtp}>
          <div className="hr-reg-otp-info">
            <Mail size={22} />

            <p>
              A verification OTP has been sent to
              <strong> {formData.email}</strong>.
            </p>
          </div>

          <div className="hr-reg-field">
            <label htmlFor="hr-otp">Email verification OTP</label>

            <div className="hr-reg-input">
              <ShieldCheck size={19} />

              <input
                id="hr-otp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="Enter 6-digit OTP"
                value={formData.otp}
                onChange={(event) =>
                  updateField(
                    "otp",
                    event.target.value.replace(/\D/g, "")
                  )
                }
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="hr-reg-submit"
            disabled={loading}
          >
            {loading ? "Verifying..." : "Verify Email"}
            {!loading && <ArrowRight size={18} />}
          </button>

          <button
            type="button"
            className="hr-reg-back"
            onClick={() => {
              setStep(1);
              setError("");
              setSuccess("");
            }}
          >
            <ArrowLeft size={16} />
            Back to registration details
          </button>
        </form>
      );
    }

    if (step === 3) {
      return (
        <form onSubmit={handleCompleteRegistration}>
          <div className="hr-reg-grid">

            <div className="hr-reg-field hr-reg-full">
              <label htmlFor="hr-phone">Phone number</label>

              <div className="hr-reg-input">
                <Phone size={19} />

                <input
                  id="hr-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="Enter 10-digit phone number"
                  value={formData.phone}
                  onChange={(event) =>
                    updateField(
                      "phone",
                      event.target.value.replace(/\D/g, "")
                    )
                  }
                  required
                />
              </div>
            </div>

            <div className="hr-reg-field">
              <label htmlFor="hr-dob">Date of birth</label>

              <div className="hr-reg-input">
                <CalendarDays size={19} />

                <input
                  id="hr-dob"
                  type="date"
                  value={formData.dateOfBirth}
                  max={new Date().toISOString().split("T")[0]}
                  onChange={(event) =>
                    updateField("dateOfBirth", event.target.value)
                  }
                  required
                />
              </div>
            </div>

            <div className="hr-reg-field">
              <label htmlFor="hr-doj">Date of joining</label>

              <div className="hr-reg-input">
                <CalendarDays size={19} />

                <input
                  id="hr-doj"
                  type="date"
                  value={formData.dateOfJoining}
                  onChange={(event) =>
                    updateField("dateOfJoining", event.target.value)
                  }
                  required
                />
              </div>
            </div>

          </div>

          <div className="hr-reg-verified">
            <CheckCircle2 size={18} />
            Email verified: {formData.email}
          </div>

          <button
            type="submit"
            className="hr-reg-submit"
            disabled={loading}
          >
            {loading ? "Submitting..." : "Complete Registration"}
            {!loading && <ArrowRight size={18} />}
          </button>

          <button
            type="button"
            className="hr-reg-back"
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
      <div className="hr-reg-complete">
        <div className="hr-reg-complete-icon">
          <CheckCircle2 size={44} />
        </div>

        <h3>Registration Submitted!</h3>

        <p>
          Your HR registration has been submitted successfully.
          Your account is currently pending Super Admin approval.
          You will be able to log in after approval.
        </p>

        <button
          type="button"
          className="hr-reg-submit"
          onClick={() => navigate("/login")}
        >
          Go to Login
          <ArrowRight size={18} />
        </button>
      </div>
    );
  };

  const stepTitles = {
    1: "Create your HR account",
    2: "Verify your email",
    3: "Complete your profile",
    4: "Registration submitted",
  };

  const stepDescriptions = {
    1: "Enter your basic details to start your HR registration.",
    2: "Verify your email address using the OTP we sent you.",
    3: "Provide your additional information to complete registration.",
    4: "Your registration is waiting for Super Admin approval.",
  };

  return (
    <div className="hr-reg-page">
      <div className="hr-reg-container">

        <section className="hr-reg-brand">
          <div className="hr-reg-brand-content">
            <div className="hr-reg-brand-icon">
              <UserRound size={27} />
            </div>

            <h1>HR Portal</h1>

            <p>
              Join your company workspace and manage people,
              processes and workplace operations.
            </p>

            <div className="hr-reg-brand-feature">
              <ShieldCheck size={20} />
              <span>Verified HR account registration</span>
            </div>
          </div>

          <div className="hr-reg-brand-footer">
            Secure registration for HR professionals.
          </div>
        </section>

        <section className="hr-reg-form-panel">
          <div className="hr-reg-form-wrapper">

            <Link to="/login" className="hr-reg-login-link">
              <ArrowLeft size={16} />
              Back to Login
            </Link>

            <div className="hr-reg-heading">
              <span className="hr-reg-eyebrow">
                HR ACCOUNT REGISTRATION
              </span>

              <h2>{stepTitles[step]}</h2>

              <p>{stepDescriptions[step]}</p>
            </div>

            {step !== 4 && (
              <div className="hr-reg-progress">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className={`hr-reg-progress-step ${
                      step >= item ? "active" : ""
                    }`}
                  />
                ))}
              </div>
            )}

            {error && (
              <div className="hr-reg-error" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="hr-reg-success" role="status">
                {success}
              </div>
            )}

            {renderRegistrationStep()}

          </div>
        </section>

      </div>
    </div>
  );
}

export default HRRegistration;
