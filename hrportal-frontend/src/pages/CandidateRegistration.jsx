
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  ArrowRight,
  UserRound,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  BriefcaseBusiness,
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

import "./CandidateRegistration.css";

const API_URL = "http://localhost:8080/api";

function CandidateRegistration() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    address: "",
    city: "",
    highestQualification: "",
    collegeName: "",
    passingYear: "",
    skills: "",
    experienceLevel: "",
    password: "",
    confirmPassword: "",
  });

  const [otp, setOtp] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Step 1: Register candidate and send OTP.
  const handleRegister = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (formData.password !== formData.confirmPassword) {
      setError("Password and confirm password do not match.");
      return;
    }

    if (formData.password.length < 8 || formData.password.length > 72) {
      setError("Password must contain between 8 and 72 characters.");
      return;
    }

    if (!/^\d{10}$/.test(formData.phone)) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    if (
      !formData.passingYear ||
      Number(formData.passingYear) < 1950 ||
      Number(formData.passingYear) > 2100
    ) {
      setError("Please enter a valid passing year.");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        ...formData,
        passingYear: Number(formData.passingYear),
      };

      await axios.post(
        `${API_URL}/candidates/register`,
        payload
      );

      setSuccess(
        "Registration successful. Please check your email for OTP verification."
      );

      setStep(2);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Registration failed. Please check your details and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify candidate email using OTP.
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
        `${API_URL}/candidates/verify-otp`,
        {
          email: formData.email.trim(),
          otp: otp,
        }
      );

      setSuccess(
        typeof response.data === "string"
          ? response.data
          : "Email verified successfully. You can now log in."
      );

      setStep(3);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "OTP verification failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const updateError = (message) => {
    setError(message);
    setSuccess("");
  };

  return (
    <div className="candidate-registration-page">
      <div className="candidate-registration-container">

        {/* Left branding section */}
        <section className="candidate-registration-brand">
          <div className="candidate-registration-brand-content">
            <div className="candidate-registration-brand-icon">
              <BriefcaseBusiness size={27} />
            </div>

            <h1>HR Portal</h1>

            <p>
              Create your candidate account and take the next
              step towards your career opportunities.
            </p>

            <div className="candidate-registration-feature">
              <GraduationCap size={21} />
              <span>Showcase your education and skills</span>
            </div>

            <div className="candidate-registration-feature">
              <BriefcaseBusiness size={21} />
              <span>Explore career opportunities</span>
            </div>

            <div className="candidate-registration-feature">
              <ShieldCheck size={21} />
              <span>Secure email verification</span>
            </div>
          </div>

          <div className="candidate-registration-brand-footer">
            Your career journey starts here.
          </div>
        </section>

        {/* Right form section */}
        <section className="candidate-registration-form-panel">
          <div className="candidate-registration-form-wrapper">

            <Link
              to="/login"
              className="candidate-registration-back-link"
            >
              <ArrowLeft size={16} />
              Back to Login
            </Link>

            <div className="candidate-registration-heading">
              <span className="candidate-registration-eyebrow">
                CANDIDATE REGISTRATION
              </span>

              <h2>
                {step === 1
                  ? "Create your account"
                  : step === 2
                  ? "Verify your email"
                  : "Registration completed"}
              </h2>

              <p>
                {step === 1
                  ? "Enter your personal, educational and professional details."
                  : step === 2
                  ? `Enter the OTP sent to ${formData.email}.`
                  : "Your email has been verified successfully."}
              </p>
            </div>

            {step !== 3 && (
              <div className="candidate-registration-progress">
                <div
                  className={`candidate-registration-progress-step ${
                    step >= 1 ? "active" : ""
                  }`}
                />
                <div
                  className={`candidate-registration-progress-step ${
                    step >= 2 ? "active" : ""
                  }`}
                />
              </div>
            )}

            {error && (
              <div className="candidate-registration-error" role="alert">
                {typeof error === "string"
                  ? error
                  : "Something went wrong. Please try again."}
              </div>
            )}

            {success && (
              <div className="candidate-registration-success" role="status">
                {success}
              </div>
            )}

            {/* Registration form */}
            {step === 1 && (
              <form onSubmit={handleRegister}>

                <div className="candidate-registration-section-title">
                  <UserRound size={17} />
                  Personal Information
                </div>

                <div className="candidate-registration-grid">
                  <div className="candidate-registration-field">
                    <label>Full Name *</label>
                    <div className="candidate-registration-input">
                      <UserRound size={17} />
                      <input
                        type="text"
                        name="fullName"
                        placeholder="Enter full name"
                        value={formData.fullName}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="candidate-registration-field">
                    <label>Email Address *</label>
                    <div className="candidate-registration-input">
                      <Mail size={17} />
                      <input
                        type="email"
                        name="email"
                        placeholder="Enter email address"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="candidate-registration-field">
                    <label>Phone Number *</label>
                    <div className="candidate-registration-input">
                      <Phone size={17} />
                      <input
                        type="tel"
                        name="phone"
                        placeholder="10-digit phone number"
                        value={formData.phone}
                        onChange={(event) =>
                          handleChange({
                            target: {
                              name: "phone",
                              value: event.target.value.replace(/\D/g, "").slice(0, 10),
                            },
                          })
                        }
                        required
                      />
                    </div>
                  </div>

                  <div className="candidate-registration-field">
                    <label>Date of Birth *</label>
                    <div className="candidate-registration-input">
                      <input
                        type="date"
                        name="dateOfBirth"
                        value={formData.dateOfBirth}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="candidate-registration-field">
                    <label>City *</label>
                    <div className="candidate-registration-input">
                      <MapPin size={17} />
                      <input
                        type="text"
                        name="city"
                        placeholder="Enter your city"
                        value={formData.city}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="candidate-registration-field">
                    <label>Address *</label>
                    <div className="candidate-registration-input">
                      <MapPin size={17} />
                      <input
                        type="text"
                        name="address"
                        placeholder="Enter your address"
                        value={formData.address}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="candidate-registration-section-title">
                  <GraduationCap size={17} />
                  Educational Information
                </div>

                <div className="candidate-registration-grid">
                  <div className="candidate-registration-field">
                    <label>Highest Qualification *</label>
                    <div className="candidate-registration-input">
                      <GraduationCap size={17} />
                      <select
                        name="highestQualification"
                        value={formData.highestQualification}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select qualification</option>
                        <option value="10th">10th</option>
                        <option value="12th">12th</option>
                        <option value="Diploma">Diploma</option>
                        <option value="Bachelor's Degree">
                          Bachelor's Degree
                        </option>
                        <option value="Master's Degree">
                          Master's Degree
                        </option>
                        <option value="PhD">PhD</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="candidate-registration-field">
                    <label>College / University Name *</label>
                    <div className="candidate-registration-input">
                      <GraduationCap size={17} />
                      <input
                        type="text"
                        name="collegeName"
                        placeholder="Enter college name"
                        value={formData.collegeName}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="candidate-registration-field">
                    <label>Passing Year *</label>
                    <div className="candidate-registration-input">
                      <input
                        type="number"
                        name="passingYear"
                        placeholder="e.g. 2026"
                        min="1950"
                        max="2100"
                        value={formData.passingYear}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="candidate-registration-section-title">
                  <BriefcaseBusiness size={17} />
                  Professional Information
                </div>

                <div className="candidate-registration-grid">
                  <div className="candidate-registration-field">
                    <label>Skills *</label>
                    <div className="candidate-registration-input">
                      <BriefcaseBusiness size={17} />
                      <input
                        type="text"
                        name="skills"
                        placeholder="e.g. Java, React, SQL"
                        value={formData.skills}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="candidate-registration-field">
                    <label>Experience Level *</label>
                    <div className="candidate-registration-input">
                      <BriefcaseBusiness size={17} />
                      <select
                        name="experienceLevel"
                        value={formData.experienceLevel}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select experience level</option>
                        <option value="Fresher">Fresher</option>
                        <option value="Internship">Internship</option>
                        <option value="0-1 Years">0-1 Years</option>
                        <option value="1-3 Years">1-3 Years</option>
                        <option value="3-5 Years">3-5 Years</option>
                        <option value="5+ Years">5+ Years</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="candidate-registration-section-title">
                  <LockKeyhole size={17} />
                  Account Security
                </div>

                <div className="candidate-registration-grid">
                  <div className="candidate-registration-field">
                    <label>Password *</label>
                    <div className="candidate-registration-input">
                      <LockKeyhole size={17} />
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        placeholder="Create password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                      />
                      <button
                        type="button"
                        className="candidate-registration-eye"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                  </div>

                  <div className="candidate-registration-field">
                    <label>Confirm Password *</label>
                    <div className="candidate-registration-input">
                      <LockKeyhole size={17} />
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        placeholder="Confirm password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                      />
                      <button
                        type="button"
                        className="candidate-registration-eye"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={17} />
                        ) : (
                          <Eye size={17} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <p className="candidate-registration-password-hint">
                  Password must contain between 8 and 72 characters.
                </p>

                <button
                  type="submit"
                  className="candidate-registration-submit"
                  disabled={loading}
                >
                  {loading ? "Creating Account..." : "Register & Send OTP"}
                  {!loading && <ArrowRight size={18} />}
                </button>
              </form>
            )}

            {/* OTP verification */}
            {step === 2 && (
              <form onSubmit={handleVerifyOtp}>
                <div className="candidate-registration-otp-info">
                  <Mail size={24} />
                  <p>
                    A verification OTP has been sent to
                    <strong> {formData.email}</strong>.
                    Please check your inbox.
                  </p>
                </div>

                <div className="candidate-registration-field">
                  <label>Enter 6-digit OTP *</label>
                  <div className="candidate-registration-input">
                    <ShieldCheck size={18} />
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="Enter OTP"
                      value={otp}
                      onChange={(event) =>
                        setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                      }
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="candidate-registration-submit"
                  disabled={loading}
                >
                  {loading ? "Verifying OTP..." : "Verify Email"}
                  {!loading && <ArrowRight size={18} />}
                </button>

                <button
                  type="button"
                  className="candidate-registration-secondary"
                  onClick={() => {
                    setStep(1);
                    setOtp("");
                    updateError("");
                  }}
                >
                  <ArrowLeft size={16} />
                  Back to Registration
                </button>
              </form>
            )}

            {/* Completed */}
            {step === 3 && (
              <div className="candidate-registration-complete">
                <div className="candidate-registration-complete-icon">
                  <CheckCircle2 size={45} />
                </div>

                <h3>Email Verified!</h3>

                <p>
                  Your candidate account has been registered successfully.
                  You can now log in using your email and password.
                </p>

                <button
                  type="button"
                  className="candidate-registration-submit"
                  onClick={() => navigate("/login")}
                >
                  Go to Login
                  <ArrowRight size={18} />
                </button>
              </div>
            )}

          </div>
        </section>
      </div>
    </div>
  );
}

export default CandidateRegistration;
