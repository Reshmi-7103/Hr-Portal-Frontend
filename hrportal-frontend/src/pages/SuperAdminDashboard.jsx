
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Clock,
  UserX,
  CheckCircle,
  XCircle,
  RefreshCw,
  Trash2,
  LogOut,
  Menu,
  X,
  Search,
  Mail,
  Phone,
  CalendarDays,
  ShieldCheck,
  AlertCircle,
  Building2,
} from "lucide-react";
import "./SuperAdminDashboard.css";

const API_URL = "http://localhost:8080/api";

function SuperAdminDashboard() {
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState("overview");
  const [statistics, setStatistics] = useState({
    total: 0,
    approved: 0,
    pending: 0,
    rejected: 0,
  });

  const [pendingApplications, setPendingApplications] = useState([]);
  const [hrAccounts, setHrAccounts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const token = localStorage.getItem("token");

  const getHeaders = () => ({
    Authorization: `Bearer ${token}`,
  });

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      await Promise.all([
        fetchStatistics(),
        fetchPendingApplications(),
        fetchHrAccounts(),
      ]);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load dashboard information."
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch HR statistics using the exact backend response keys.
  const fetchStatistics = async () => {
    const response = await axios.get(
      `${API_URL}/admin/hr-applications/statistics`,
      { headers: getHeaders() }
    );

    setStatistics({
      total: response.data.totalHr ?? 0,
      approved: response.data.approvedHr ?? 0,
      pending: response.data.pendingHr ?? 0,
      rejected: response.data.rejectedHr ?? 0,
    });
  };

  const fetchPendingApplications = async () => {
    const response = await axios.get(
      `${API_URL}/admin/hr-applications/pending`,
      { headers: getHeaders() }
    );

    setPendingApplications(response.data);
  };

  const fetchHrAccounts = async () => {
    const response = await axios.get(
      `${API_URL}/admin/hr-applications/all`,
      { headers: getHeaders() }
    );

    setHrAccounts(response.data);
  };

  const refreshDashboard = async () => {
    await loadDashboard();
  };

  const handleApprove = async (id) => {
    if (!window.confirm("Are you sure you want to approve this HR application?")) {
      return;
    }

    setActionLoading(id);
    setError("");

    try {
      await axios.patch(
        `${API_URL}/admin/hr-applications/${id}/approve`,
        {},
        { headers: getHeaders() }
      );

      await loadDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to approve HR application."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm("Are you sure you want to reject this HR application?")) {
      return;
    }

    setActionLoading(id);
    setError("");

    try {
      await axios.patch(
        `${API_URL}/admin/hr-applications/${id}/reject`,
        {},
        { headers: getHeaders() }
      );

      await loadDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to reject HR application."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this HR application?")) {
      return;
    }

    setActionLoading(id);
    setError("");

    try {
      await axios.delete(
        `${API_URL}/admin/hr-applications/${id}`,
        { headers: getHeaders() }
      );

      await loadDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete HR application."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleToggleStatus = async (hr) => {
    const action = hr.active ? "deactivate" : "reactivate";
    const message = hr.active
      ? "Are you sure you want to deactivate this HR account?"
      : "Are you sure you want to reactivate this HR account?";

    if (!window.confirm(message)) {
      return;
    }

    setActionLoading(hr.id);
    setError("");

    try {
      await axios.patch(
        `${API_URL}/admin/hr-applications/${hr.id}/${action}`,
        {},
        { headers: getHeaders() }
      );

      await loadDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Unable to ${action} HR account.`
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    localStorage.removeItem("role");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const filteredHrAccounts = hrAccounts.filter((hr) => {
    const search = searchTerm.toLowerCase();

    return (
      hr.name?.toLowerCase().includes(search) ||
      hr.email?.toLowerCase().includes(search) ||
      hr.phone?.toLowerCase().includes(search)
    );
  });

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const navigationItems = [
    {
      id: "overview",
      label: "Overview",
      icon: LayoutDashboard,
    },
    {
      id: "approvals",
      label: "HR Approvals",
      icon: Clock,
      count: pendingApplications.length,
    },
    {
      id: "management",
      label: "HR Management",
      icon: Users,
    },
  ];

  const pageTitle = {
    overview: "Dashboard Overview",
    approvals: "HR Applications",
    management: "HR Management",
  };

  return (
    <div className="super-admin-layout">
      {sidebarOpen && (
        <div
          className="admin-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`admin-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="admin-brand">
          <div className="admin-brand-icon">
            <Building2 size={23} />
          </div>

          <div>
            <h2>HR Portal</h2>
            <span>Administration</span>
          </div>

          <button
            className="sidebar-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="admin-profile">
          <div className="admin-avatar">
            <ShieldCheck size={25} />
          </div>

          <div>
            <h3>Super Admin</h3>
            <p>System Administrator</p>
          </div>
        </div>

        <div className="admin-nav-heading">MAIN MENU</div>

        <nav className="admin-navigation">
          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`admin-nav-item ${
                  activeSection === item.id ? "active" : ""
                }`}
                onClick={() => {
                  setActiveSection(item.id);
                  setSidebarOpen(false);
                  setSearchTerm("");
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>

                {item.count > 0 && (
                  <span className="nav-count">{item.count}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-divider" />

          <button className="admin-logout" onClick={handleLogout}>
            <LogOut size={19} />
            <span>Logout</span>
          </button>

          <p>HR Portal © 2026</p>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              className="mobile-menu-button"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={22} />
            </button>

            <div>
              <h1>{pageTitle[activeSection]}</h1>
              <p>Welcome back, Super Admin</p>
            </div>
          </div>

          <div className="admin-topbar-right">
            <button
              className="admin-refresh-button"
              onClick={refreshDashboard}
              disabled={loading}
              title="Refresh dashboard"
            >
              <RefreshCw size={17} />
              <span>Refresh</span>
            </button>

            <div className="topbar-admin-icon">
              <ShieldCheck size={21} />
            </div>
          </div>
        </header>

        <div className="admin-content">
          {error && (
            <div className="admin-error-message">
              <AlertCircle size={18} />
              <span>{error}</span>
              <button onClick={() => setError("")}>
                <X size={17} />
              </button>
            </div>
          )}

          {loading ? (
            <div className="admin-loading">
              <div className="admin-spinner" />
              <p>Loading dashboard...</p>
            </div>
          ) : (
            <>
              {activeSection === "overview" && (
                <>
                  <div className="admin-welcome-section">
                    <div>
                      <h2>Good to see you!</h2>
                      <p>
                        Here's an overview of HR registrations and accounts.
                      </p>
                    </div>

                    <div className="welcome-shield">
                      <ShieldCheck size={34} />
                    </div>
                  </div>

                  <div className="admin-stat-grid">
                    <div className="admin-stat-card">
                      <div className="stat-icon blue">
                        <Users size={22} />
                      </div>
                      <div className="stat-info">
                        <p>Total HRs</p>
                        <h2>{statistics.total}</h2>
                        <span>Registered HR accounts</span>
                      </div>
                    </div>

                    <div className="admin-stat-card">
                      <div className="stat-icon green">
                        <UserCheck size={22} />
                      </div>
                      <div className="stat-info">
                        <p>Approved HRs</p>
                        <h2>{statistics.approved}</h2>
                        <span>Approved applications</span>
                      </div>
                    </div>

                    <div className="admin-stat-card">
                      <div className="stat-icon orange">
                        <Clock size={22} />
                      </div>
                      <div className="stat-info">
                        <p>Pending HRs</p>
                        <h2>{statistics.pending}</h2>
                        <span>Awaiting approval</span>
                      </div>
                    </div>

                    <div className="admin-stat-card">
                      <div className="stat-icon red">
                        <UserX size={22} />
                      </div>
                      <div className="stat-info">
                        <p>Rejected HRs</p>
                        <h2>{statistics.rejected}</h2>
                        <span>Rejected applications</span>
                      </div>
                    </div>
                  </div>

                  <section className="admin-panel">
                    <div className="admin-panel-header">
                      <div>
                        <h2>Pending HR Applications</h2>
                        <p>Review and manage new HR registrations.</p>
                      </div>

                      <button
                        className="admin-text-button"
                        onClick={() => setActiveSection("approvals")}
                      >
                        View All
                      </button>
                    </div>

                    {pendingApplications.length === 0 ? (
                      <div className="admin-empty-state">
                        <CheckCircle size={34} />
                        <h3>All caught up!</h3>
                        <p>There are no pending HR applications.</p>
                      </div>
                    ) : (
                      <div className="admin-table-wrapper">
                        <table className="admin-table">
                          <thead>
                            <tr>
                              <th>HR Name</th>
                              <th>Email</th>
                              <th>Phone</th>
                              <th>Applied On</th>
                              <th>Status</th>
                            </tr>
                          </thead>

                          <tbody>
                            {pendingApplications.slice(0, 5).map((hr) => (
                              <tr key={hr.id}>
                                <td className="hr-name-cell">{hr.name}</td>
                                <td>{hr.email}</td>
                                <td>{hr.phone || "—"}</td>
                                <td>{formatDate(hr.createdAt)}</td>
                                <td>
                                  <span className="status-badge pending">
                                    {hr.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>
                </>
              )}

              {activeSection === "approvals" && (
                <section className="admin-panel">
                  <div className="admin-panel-header">
                    <div>
                      <h2>Pending HR Applications</h2>
                      <p>
                        Review applicant details before approving or rejecting.
                      </p>
                    </div>

                    <span className="application-total">
                      {pendingApplications.length} Pending
                    </span>
                  </div>

                  {pendingApplications.length === 0 ? (
                    <div className="admin-empty-state">
                      <CheckCircle size={36} />
                      <h3>No pending applications</h3>
                      <p>All HR applications have been reviewed.</p>
                    </div>
                  ) : (
                    <div className="hr-application-grid">
                      {pendingApplications.map((hr) => (
                        <div className="hr-application-card" key={hr.id}>
                          <div className="application-card-top">
                            <div className="application-avatar">
                              {hr.name?.charAt(0)?.toUpperCase() || "H"}
                            </div>

                            <span className="status-badge pending">
                              {hr.status}
                            </span>
                          </div>

                          <h3>{hr.name}</h3>
                          <p className="application-role">HR Applicant</p>

                          <div className="application-details">
                            <div>
                              <Mail size={16} />
                              <span>{hr.email}</span>
                            </div>

                            <div>
                              <Phone size={16} />
                              <span>{hr.phone || "—"}</span>
                            </div>

                            <div>
                              <CalendarDays size={16} />
                              <span>
                                Date of Birth: {formatDate(hr.dateOfBirth)}
                              </span>
                            </div>

                            <div>
                              <CalendarDays size={16} />
                              <span>
                                Joining Date: {formatDate(hr.dateOfJoining)}
                              </span>
                            </div>

                            <div>
                              <Clock size={16} />
                              <span>
                                Applied: {formatDate(hr.createdAt)}
                              </span>
                            </div>
                          </div>

                          <div className="application-actions">
                            <button
                              className="approve-button"
                              onClick={() => handleApprove(hr.id)}
                              disabled={actionLoading === hr.id}
                            >
                              <CheckCircle size={16} />
                              Approve
                            </button>

                            <button
                              className="reject-button"
                              onClick={() => handleReject(hr.id)}
                              disabled={actionLoading === hr.id}
                            >
                              <XCircle size={16} />
                              Reject
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {activeSection === "management" && (
                <section className="admin-panel">
                  <div className="admin-panel-header management-header">
                    <div>
                      <h2>All HR Accounts</h2>
                      <p>Manage approved and inactive HR accounts.</p>
                    </div>

                    <div className="management-total">
                      {hrAccounts.length} Accounts
                    </div>
                  </div>

                  <div className="hr-search-box">
                    <Search size={18} />
                    <input
                      type="text"
                      placeholder="Search by name, email or phone..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>

                  {filteredHrAccounts.length === 0 ? (
                    <div className="admin-empty-state">
                      <Users size={35} />
                      <h3>No HR accounts found</h3>
                      <p>Try changing your search.</p>
                    </div>
                  ) : (
                    <div className="admin-table-wrapper">
                      <table className="admin-table management-table">
                        <thead>
                          <tr>
                            <th>HR Details</th>
                            <th>Phone</th>
                            <th>Joining Date</th>
                            <th>Account Status</th>
                            <th>Approval Status</th>
                            <th>Actions</th>
                          </tr>
                        </thead>

                        <tbody>
                          {filteredHrAccounts.map((hr) => (
                            <tr key={hr.id}>
                              <td>
                                <div className="management-hr-details">
                                  <div className="small-hr-avatar">
                                    {hr.name?.charAt(0)?.toUpperCase() || "H"}
                                  </div>

                                  <div>
                                    <strong>{hr.name}</strong>
                                    <span>{hr.email}</span>
                                  </div>
                                </div>
                              </td>

                              <td>{hr.phone || "—"}</td>
                              <td>{formatDate(hr.dateOfJoining)}</td>

                              <td>
                                <span
                                  className={`status-badge ${
                                    hr.active ? "approved" : "inactive"
                                  }`}
                                >
                                  {hr.active ? "Active" : "Inactive"}
                                </span>
                              </td>

                              <td>
                                <span
                                  className={`status-badge ${
                                    hr.status?.toLowerCase() === "approved"
                                      ? "approved"
                                      : "pending"
                                  }`}
                                >
                                  {hr.status}
                                </span>
                              </td>

                              <td>
                                <div className="management-actions">
                                  <button
                                    className={
                                      hr.active
                                        ? "deactivate-button"
                                        : "reactivate-button"
                                    }
                                    onClick={() => handleToggleStatus(hr)}
                                    disabled={actionLoading === hr.id}
                                    title={
                                      hr.active ? "Deactivate" : "Reactivate"
                                    }
                                  >
                                    {hr.active ? (
                                      <UserX size={16} />
                                    ) : (
                                      <RefreshCw size={16} />
                                    )}
                                  </button>

                                  <button
                                    className="delete-button"
                                    onClick={() => handleDelete(hr.id)}
                                    disabled={actionLoading === hr.id}
                                    title="Delete HR application"
                                  >
                                    <Trash2 size={16} />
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
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default SuperAdminDashboard;
