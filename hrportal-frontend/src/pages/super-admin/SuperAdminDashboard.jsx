
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  UserCheck,
  UserX,
  Settings,
  LogOut,
  Bell,
  Menu,
  ShieldCheck,
  Clock,
  CheckCircle,
  Building2,
  RefreshCw,
} from "lucide-react";

import {
  getPendingHrApplications,
  getHrStatistics,
  approveHrApplication,
  rejectHrApplication,
} from "../../services/superAdminService";

import "./SuperAdminDashboard.css";

// Super Admin dashboard for managing HR accounts and portal activities.
function SuperAdminDashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [applications, setApplications] = useState([]);
  const [statistics, setStatistics] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statisticsError, setStatisticsError] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // Fetches pending HR applications from the backend.
  const loadPendingApplications = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getPendingHrApplications();
      setApplications(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to load pending HR applications."
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetches HR statistics from the backend.
  const loadHrStatistics = async () => {
    try {
      setStatisticsError("");

      const data = await getHrStatistics();
      setStatistics(data);
    } catch (err) {
      setStatisticsError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to load HR statistics."
      );
    }
  };

  // Loads dashboard data when the dashboard opens.
  useEffect(() => {
    loadPendingApplications();
    loadHrStatistics();
  }, []);

  // Approves an HR registration request.
  const handleApprove = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to approve this HR application?"
    );

    if (!confirmed) return;

    try {
      setActionLoadingId(id);
      setError("");

      await approveHrApplication(id);

      // Refreshes pending applications and HR statistics.
      await Promise.all([
        loadPendingApplications(),
        loadHrStatistics(),
      ]);

      alert("HR application approved successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to approve HR application."
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  // Rejects an HR registration request.
  const handleReject = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to reject this HR application?"
    );

    if (!confirmed) return;

    try {
      setActionLoadingId(id);
      setError("");

      await rejectHrApplication(id);

      // Refreshes pending applications and HR statistics.
      await Promise.all([
        loadPendingApplications(),
        loadHrStatistics(),
      ]);

      alert("HR application rejected successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to reject HR application."
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  // Formats date values received from the backend.
  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Refreshes both pending applications and dashboard statistics.
  const refreshDashboard = () => {
    loadPendingApplications();
    loadHrStatistics();
  };

  // Clears the authentication session and redirects to login.
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  return (
    <div className="sa-dashboard">

      {/* Sidebar */}
      <aside className="sa-sidebar">
        <div className="sa-brand">
          <div className="sa-brand-icon">
            <Users size={24} />
          </div>
          <span>HR Portal</span>
        </div>

        <div className="sa-sidebar-label">MAIN MENU</div>

        <nav className="sa-navigation">
          <a href="#overview" className="sa-nav-link active">
            <LayoutDashboard size={19} />
            <span>Overview</span>
          </a>

          <a href="#hr-management" className="sa-nav-link">
            <Users size={19} />
            <span>HR Management</span>
          </a>

          <a href="#approvals" className="sa-nav-link">
            <UserCheck size={19} />
            <span>HR Approvals</span>
          </a>

          <a href="#accounts" className="sa-nav-link">
            <Building2 size={19} />
            <span>Account Management</span>
          </a>

          <a href="#settings" className="sa-nav-link">
            <Settings size={19} />
            <span>Settings</span>
          </a>
        </nav>

        <div className="sa-sidebar-bottom">
          <div className="sa-security">
            <ShieldCheck size={18} />
            <div>
              <strong>Secure Portal</strong>
              <span>Admin Access</span>
            </div>
          </div>

          <button className="sa-logout" onClick={handleLogout}>
            <LogOut size={19} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="sa-main">

        {/* Header */}
        <header className="sa-header">
          <div className="sa-header-left">
            <button className="sa-mobile-menu" aria-label="Open menu">
              <Menu size={22} />
            </button>

            <div>
              <h1>Overview</h1>
              <p>Welcome to your administration workspace.</p>
            </div>
          </div>

          <div className="sa-header-right">
            <button className="sa-notification" aria-label="Notifications">
              <Bell size={20} />
              <span></span>
            </button>

            <div className="sa-admin-profile">
              <div className="sa-avatar">
                <ShieldCheck size={20} />
              </div>
              <div>
                <strong>{user.name || "Super Admin"}</strong>
                <span>Super Administrator</span>
              </div>
            </div>
          </div>
        </header>

        {/* Welcome Section */}
        <section className="sa-welcome">
          <div>
            <span className="sa-welcome-tag">ADMINISTRATION PANEL</span>
            <h2>Welcome back, {user.name || "Admin"}!</h2>
            <p>
              Manage HR registrations, monitor activities and
              maintain your organization's HR Portal.
            </p>
          </div>

          <div className="sa-welcome-icon">
            <Building2 size={58} />
          </div>
        </section>

        {/* Dashboard Statistics */}
        <section className="sa-section" id="overview">
          <div className="sa-section-heading">
            <div>
              <h2>Dashboard Overview</h2>
              <p>Summary of your HR Portal activities.</p>
            </div>
          </div>

          {statisticsError && (
            <div className="sa-api-error">
              {statisticsError}
            </div>
          )}

          <div className="sa-stat-grid">

            <div className="sa-stat-card">
              <div className="sa-stat-top">
                <span>Total HR Accounts</span>
                <div className="sa-stat-icon blue">
                  <Users size={21} />
                </div>
              </div>
              <h3>{statistics?.totalHr ?? "--"}</h3>
              <p>Registered HR accounts</p>
            </div>

            <div className="sa-stat-card">
              <div className="sa-stat-top">
                <span>Pending Approvals</span>
                <div className="sa-stat-icon orange">
                  <Clock size={21} />
                </div>
              </div>
              <h3>{statistics?.pendingHr ?? "--"}</h3>
              <p>Waiting for your review</p>
            </div>

            <div className="sa-stat-card">
              <div className="sa-stat-top">
                <span>Approved HRs</span>
                <div className="sa-stat-icon green">
                  <CheckCircle size={21} />
                </div>
              </div>
              <h3>{statistics?.approvedHr ?? "--"}</h3>
              <p>Approved HR accounts</p>
            </div>

            <div className="sa-stat-card">
              <div className="sa-stat-top">
                <span>Rejected HRs</span>
                <div className="sa-stat-icon red">
                  <UserX size={21} />
                </div>
              </div>
              <h3>{statistics?.rejectedHr ?? "--"}</h3>
              <p>Rejected registrations</p>
            </div>

          </div>
        </section>

        {/* HR Approval Section */}
        <section className="sa-section sa-approval-section" id="approvals">
          <div className="sa-section-heading">
            <div>
              <h2>HR Approval Requests</h2>
              <p>Review new HR registration requests.</p>
            </div>

            <button
              className="sa-refresh-button"
              onClick={refreshDashboard}
              disabled={loading}
            >
              <RefreshCw size={15} />
              Refresh
            </button>
          </div>

          {error && (
            <div className="sa-api-error">
              {error}
            </div>
          )}

          {loading ? (
            <div className="sa-empty-state">
              <RefreshCw size={25} className="sa-loading-icon" />
              <h3>Loading HR applications...</h3>
              <p>Please wait while we fetch the latest requests.</p>
            </div>
          ) : applications.length === 0 && !error ? (
            <div className="sa-empty-state">
              <div className="sa-empty-icon">
                <UserCheck size={28} />
              </div>
              <h3>No pending HR applications</h3>
              <p>
                There are currently no HR registration requests waiting for approval.
              </p>
            </div>
          ) : (
            <div className="sa-table-container">
              <table className="sa-hr-table">
                <thead>
                  <tr>
                    <th>HR Details</th>
                    <th>Phone</th>
                    <th>Date of Birth</th>
                    <th>Date of Joining</th>
                    <th>Applied On</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {applications.map((application) => (
                    <tr key={application.id}>
                      <td>
                        <strong>{application.name}</strong>
                        <span className="sa-table-email">
                          {application.email}
                        </span>
                      </td>

                      <td>{application.phone || "—"}</td>
                      <td>{formatDate(application.dateOfBirth)}</td>
                      <td>{formatDate(application.dateOfJoining)}</td>
                      <td>{formatDate(application.createdAt)}</td>

                      <td>
                        <span className="sa-pending-badge">
                          {application.status}
                        </span>
                      </td>

                      <td>
                        <div className="sa-action-buttons">
                          <button
                            className="sa-approve-button"
                            onClick={() => handleApprove(application.id)}
                            disabled={actionLoadingId !== null}
                          >
                            {actionLoadingId === application.id
                              ? "Please wait..."
                              : "Approve"}
                          </button>

                          <button
                            className="sa-reject-button"
                            onClick={() => handleReject(application.id)}
                            disabled={actionLoadingId !== null}
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* HR Management Section */}
        <section className="sa-section" id="hr-management">
          <div className="sa-section-heading">
            <div>
              <h2>HR Management</h2>
              <p>Manage registered HR accounts.</p>
            </div>
          </div>

          <div className="sa-empty-state">
            <div className="sa-empty-icon">
              <Users size={28} />
            </div>
            <h3>HR account management</h3>
            <p>
              HR account details and management actions
              will be available here.
            </p>
          </div>
        </section>

      </main>
    </div>
  );
}

export default SuperAdminDashboard;
