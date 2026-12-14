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
        setError("Login response did not contain an authentication token.");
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

  const getRoleDescription = () => {
    const descriptions = {
      SUPER_ADMIN: "Access the administration portal.",
      HR: "Manage employees and company operations.",
      EMPLOYEE: "Access your employee workspace.",
      CANDIDATE: "Explore jobs and track your applications.",
    };

    return descriptions[role];
  };

  return (
    <div className="login-page">
      <div className="login-container">

        {/* Left branding section */}
        <section className="login-brand-panel">
          <div className="brand-content">
            <div className="brand-logo">
              <Users size={27} />
            </div>

            <h1>HR Portal</h1>

            <p className="brand-tagline">
              A smarter way to manage people, work and opportunities.
            </p>

            <div className="brand-features">
              <div className="brand-feature">
                <ShieldCheck size={20} />
                <span>Secure role-based access</span>
              </div>

              <div className="brand-feature">
                <BriefcaseBusiness size={20} />
                <span>One platform for your workplace</span>
              </div>

              <div className="brand-feature">
                <CalendarCheck size={20} />
                <span>Simplified work management</span>
              </div>
            </div>
          </div>

          <div className="brand-footer">
            Your workplace, connected.
          </div>
        </section>

        {/* Right login form */}
        <section className="login-form-panel">
          <div className="login-form-wrapper">

            <div className="login-heading">
              <span className="login-eyebrow">WELCOME BACK</span>
              <h2>Sign in to your account</h2>
              <p>Enter your credentials to continue to HR Portal.</p>
            </div>

            <form onSubmit={handleLogin}>

              <div className="form-group">
                <label htmlFor="login-role">Sign in as</label>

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

                <span className="field-hint">
                  {getRoleDescription()}
                </span>
              </div>

              <div className="form-group">
                <label htmlFor="login-email">Email address</label>

                <div className="input-wrapper">
                  <Mail size={19} />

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

              <div className="form-group">
                <div className="password-label-row">
                  <label htmlFor="login-password">Password</label>

                  <Link to="/forgot-password">
                    Forgot password?
                  </Link>
                </div>

                <div className="input-wrapper">
                  <LockKeyhole size={19} />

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

              {error && (
                <div className="login-error" role="alert">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="login-submit-button"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign In"}
                {!loading && <ArrowRight size={19} />}
              </button>
            </form>

            {role !== "SUPER_ADMIN" && (
              <div className="login-register-link">
                Don't have an account?{" "}
                <Link to={registrationRoutes[role]}>
                  Create Account
                </Link>
              </div>
            )}

            <div className="login-bottom-note">
              Secure access to your HR Portal account.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Login;