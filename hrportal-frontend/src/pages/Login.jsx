
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LockKeyhole,
  Mail,
  Eye,
  EyeOff,
  Users,
  ShieldCheck,
  BriefcaseBusiness,
  CalendarCheck,
  ArrowRight,
  Sparkles,
} from "lucide-react";

import api from "../services/api";
import "./Login.css";

// Handles login for all four user roles.
function Login() {
  const navigate = useNavigate();

  const [role, setRole] = useState("SUPER_ADMIN");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loginEndpoints = {
    SUPER_ADMIN: "/auth/super-admin/login",
    HR: "/auth/hr/login",
    EMPLOYEE: "/employee-auth/login",
    CANDIDATE: "/candidates/login",
  };

  const dashboardRoutes = {
    SUPER_ADMIN: "/super-admin/dashboard",
    HR: "/hr/dashboard",
    EMPLOYEE: "/employee/dashboard",
    CANDIDATE: "/candidate/dashboard",
  };

  const registrationRoutes = {
    HR: "/register/hr",
    EMPLOYEE: "/employee/activate",
    CANDIDATE: "/register/candidate",
  };

  const roleDescriptions = {
    SUPER_ADMIN: "Access the administration portal.",
    HR: "Manage employees and company operations.",
    EMPLOYEE: "Access your employee workspace.",
    CANDIDATE: "Explore jobs and track your applications.",
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post(loginEndpoints[role], {
        email: email.trim(),
        password,
      });

      const data = response.data;
      const token = data.token;
      const loggedInRole = (data.role || role).toUpperCase();

      if (!token) {
        setError(
          "Login response did not contain an authentication token."
        );
        return;
      }

      const user = {
        id: data.id || data.employeeId || data.candidateId || null,
        name: data.name || data.fullName || "",
        email: data.email || email.trim(),
        role: loggedInRole,
        employeeCode: data.employeeCode || null,
        status: data.status || null,
      };

      localStorage.setItem("token", token);
      localStorage.setItem("userRole", loggedInRole);
      localStorage.setItem("user", JSON.stringify(user));

      navigate(dashboardRoutes[loggedInRole] || "/login", {
        replace: true,
      });
    } catch (err) {
      const responseMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        (typeof err.response?.data === "string"
          ? err.response.data
          : "");

      setError(
        responseMessage ||
          "Login failed. Please check your credentials and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <div className="login-background-shape login-shape-one"></div>
      <div className="login-background-shape login-shape-two"></div>

      <div className="login-container">

        {/* LEFT BRANDING PANEL */}
        <section className="login-brand-panel">
          <div className="brand-content">

            <Link to="/login" className="brand-logo-area">
              <div className="brand-logo">
                <Users size={27} strokeWidth={2.2} />
              </div>

              <span className="brand-name">HR Portal</span>
            </Link>

            <div className="brand-main-content">
              <span className="brand-welcome-label">
                <Sparkles size={15} />
                YOUR WORKPLACE, SIMPLIFIED
              </span>

              <h1>
                Everything your
                <br />
                workplace needs.
              </h1>

              <p className="brand-tagline">
                A smarter way to manage people, work and opportunities.
                Bring your entire workplace together in one connected
                platform.
              </p>

              <div className="brand-features">
                <div className="brand-feature">
                  <div className="brand-feature-icon">
                    <ShieldCheck size={20} />
                  </div>
                  <div>
                    <strong>Secure access</strong>
                    <span>Role-based account protection</span>
                  </div>
                </div>

                <div className="brand-feature">
                  <div className="brand-feature-icon">
                    <BriefcaseBusiness size={20} />
                  </div>
                  <div>
                    <strong>Workplace management</strong>
                    <span>Everything organized in one place</span>
                  </div>
                </div>

                <div className="brand-feature">
                  <div className="brand-feature-icon">
                    <CalendarCheck size={20} />
                  </div>
                  <div>
                    <strong>Simplified operations</strong>
                    <span>Manage everyday work effortlessly</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="brand-footer">
            <span>© {new Date().getFullYear()} HR Portal</span>
            <span>People. Productivity. Progress.</span>
          </div>
        </section>

        {/* RIGHT LOGIN PANEL */}
        <section className="login-form-panel">
          <div className="login-form-wrapper">

            <div className="login-heading">
              <span className="login-eyebrow">WELCOME BACK</span>

              <h2>Sign in to your account</h2>

              <p>
                Enter your details below to access your workspace.
              </p>
            </div>

            <form onSubmit={handleLogin}>

              {/* ROLE SELECTION */}
              <div className="form-group">
                <label htmlFor="login-role">
                  Account type
                </label>

                <div className="role-select-wrapper">
                  <select
                    id="login-role"
                    value={role}
                    onChange={(event) => {
                      setRole(event.target.value);
                      setError("");
                    }}
                  >
                    <option value="SUPER_ADMIN">Super Admin</option>
                    <option value="HR">HR</option>
                    <option value="EMPLOYEE">Employee</option>
                    <option value="CANDIDATE">Candidate</option>
                  </select>
                </div>

                <span className="field-hint">
                  {roleDescriptions[role]}
                </span>
              </div>

              {/* EMAIL */}
              <div className="form-group">
                <label htmlFor="login-email">
                  Email address
                </label>

                <div className="input-wrapper">
                  <Mail size={19} className="input-icon" />

                  <input
                    id="login-email"
                    type="email"
                    placeholder="Enter your registered email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="username"
                    required
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div className="form-group">
                <div className="password-label-row">
                  <label htmlFor="login-password">
                    Password
                  </label>

                  <Link to="/forgot-password">
                    Forgot password?
                  </Link>
                </div>

                <div className="input-wrapper">
                  <LockKeyhole size={19} className="input-icon" />

                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              {/* ERROR MESSAGE */}
              {error && (
                <div className="login-error" role="alert">
                  <span className="login-error-indicator">!</span>
                  <span>{error}</span>
                </div>
              )}

              {/* SUBMIT BUTTON */}
              <button
                type="submit"
                className="login-submit-button"
                disabled={loading}
              >
                <span>
                  {loading ? "Signing in..." : "Sign In"}
                </span>

                {!loading && <ArrowRight size={19} />}
              </button>
            </form>

            {/* REGISTRATION LINK */}
            {role !== "SUPER_ADMIN" && (
              <div className="login-register-link">
                Don't have an account?{" "}
                <Link to={registrationRoutes[role]}>
                  Create Account
                </Link>
              </div>
            )}

            <div className="login-bottom-note">
              <ShieldCheck size={16} />
              <span>
                Your information is protected with secure access.
              </span>
            </div>

          </div>
        </section>
      </div>
    </main>
  );
}

export default Login;
