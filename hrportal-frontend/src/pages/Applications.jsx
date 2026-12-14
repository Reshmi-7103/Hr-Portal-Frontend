
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Users,
  BriefcaseBusiness,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  CalendarDays,
  MapPin,
  Mail,
  Phone,
  Filter,
  Star,
} from "lucide-react";

import api from "../services/api";
import "./Applications.css";

const STATUS_OPTIONS = {
  APPLIED: ["SHORTLISTED", "REJECTED"],
  SHORTLISTED: ["INTERVIEW", "REJECTED"],
  INTERVIEW: ["SELECTED", "REJECTED"],
  SELECTED: [],
  REJECTED: [],
};

const STATUS_LABELS = {
  APPLIED: "Applied",
  SHORTLISTED: "Shortlisted",
  INTERVIEW: "Interview",
  SELECTED: "Selected",
  REJECTED: "Rejected",
};

function getErrorMessage(error) {
  const data = error?.response?.data;

  if (typeof data === "string") return data;
  if (data?.message) return data.message;
  if (data?.error) return data.error;

  return error?.message || "Something went wrong. Please try again.";
}

function formatDate(value) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [jobFilter, setJobFilter] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadApplications = async () => {
    try {
      setLoading(true);
      setError("");

      const params = {};

      if (statusFilter !== "ALL") {
        params.status = statusFilter;
      }

      if (jobFilter !== "ALL") {
        params.jobId = Number(jobFilter);
      }

      if (search.trim()) {
        params.search = search.trim();
      }

      const response = await api.get("/hr/job-applications", {
        params,
      });

      setApplications(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const loadJobs = async () => {
    try {
      const response = await api.get("/jobs/my-jobs");
      setJobs(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Unable to load HR jobs:", err);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadApplications();
    }, 300);

    return () => clearTimeout(timer);
  }, [search, statusFilter, jobFilter]);

  const statistics = useMemo(() => {
    return {
      total: applications.length,
      applied: applications.filter(
        (item) => item.applicationStatus === "APPLIED"
      ).length,
      shortlisted: applications.filter(
        (item) => item.applicationStatus === "SHORTLISTED"
      ).length,
      selected: applications.filter(
        (item) => item.applicationStatus === "SELECTED"
      ).length,
    };
  }, [applications]);

  const updateStatus = async (applicationId, newStatus) => {
    const confirmed = window.confirm(
      `Are you sure you want to change this application status to ${STATUS_LABELS[newStatus]}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(applicationId);
      setError("");
      setSuccess("");

      await api.patch(
        `/hr/job-applications/${applicationId}/status`,
        null,
        {
          params: { status: newStatus },
        }
      );

      setSuccess("Application status updated successfully.");
      await loadApplications();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="applications-page">
      <div className="applications-header">
        <div>
          <h1>Job Applications</h1>
          <p>
            Review candidates who have applied for your job openings.
          </p>
        </div>

        <button
          className="applications-refresh-btn"
          onClick={loadApplications}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="applications-alert error">
          <XCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="applications-alert success">
          <CheckCircle size={18} />
          <span>{success}</span>
        </div>
      )}

      <div className="applications-stats">
        <div className="application-stat-card">
          <div className="application-stat-icon blue">
            <Users size={21} />
          </div>
          <div>
            <span>Total Applications</span>
            <h2>{statistics.total}</h2>
          </div>
        </div>

        <div className="application-stat-card">
          <div className="application-stat-icon orange">
            <Clock size={21} />
          </div>
          <div>
            <span>Applied</span>
            <h2>{statistics.applied}</h2>
          </div>
        </div>

        <div className="application-stat-card">
          <div className="application-stat-icon purple">
            <Star size={21} />
          </div>
          <div>
            <span>Shortlisted</span>
            <h2>{statistics.shortlisted}</h2>
          </div>
        </div>

        <div className="application-stat-card">
          <div className="application-stat-icon green">
            <CheckCircle size={21} />
          </div>
          <div>
            <span>Selected</span>
            <h2>{statistics.selected}</h2>
          </div>
        </div>
      </div>

      <div className="applications-toolbar">
        <div className="applications-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search candidate, email or job title..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="applications-filter">
          <Filter size={17} />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="APPLIED">Applied</option>
            <option value="SHORTLISTED">Shortlisted</option>
            <option value="INTERVIEW">Interview</option>
            <option value="SELECTED">Selected</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        <div className="applications-filter">
          <BriefcaseBusiness size={17} />
          <select
            value={jobFilter}
            onChange={(event) => setJobFilter(event.target.value)}
          >
            <option value="ALL">All Jobs</option>
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.jobTitle}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="applications-list-header">
        <h2>Applications</h2>
        <span>{applications.length} result(s)</span>
      </div>

      {loading ? (
        <div className="applications-empty">
          <RefreshCw className="applications-loading-icon" size={28} />
          <p>Loading applications...</p>
        </div>
      ) : applications.length === 0 ? (
        <div className="applications-empty">
          <Users size={38} />
          <h3>No applications found</h3>
          <p>
            Applications submitted for your job openings will appear here.
          </p>
        </div>
      ) : (
        <div className="applications-table-wrapper">
          <table className="applications-table">
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Job Details</th>
                <th>ATS Score</th>
                <th>Applied On</th>
                <th>Status</th>
                <th>Update Status</th>
              </tr>
            </thead>

            <tbody>
              {applications.map((application) => {
                const currentStatus = application.applicationStatus;
                const nextStatuses =
                  STATUS_OPTIONS[currentStatus] || [];

                return (
                  <tr key={application.id}>
                    <td>
                      <div className="application-candidate">
                        <div className="candidate-avatar">
                          {application.candidateName
                            ?.charAt(0)
                            ?.toUpperCase() || "C"}
                        </div>

                        <div>
                          <strong>
                            {application.candidateName || "Unknown"}
                          </strong>
                          <span>
                            <Mail size={13} />
                            {application.candidateEmail}
                          </span>
                          <span>
                            <Phone size={13} />
                            {application.candidatePhone || "Not provided"}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="application-job">
                        <strong>{application.jobTitle}</strong>
                        <span>
                          Application ID: #{application.id}
                        </span>
                      </div>
                    </td>

                    <td>
                      <span className="application-ats-score">
                        {application.atsScore ?? "N/A"}
                        {application.atsScore != null ? "%" : ""}
                      </span>
                    </td>

                    <td>
                      <span className="application-date">
                        <CalendarDays size={14} />
                        {formatDate(application.appliedAt)}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`application-status ${currentStatus?.toLowerCase()}`}
                      >
                        {STATUS_LABELS[currentStatus] || currentStatus}
                      </span>
                    </td>

                    <td>
                      {nextStatuses.length > 0 ? (
                        <select
                          className="application-status-select"
                          value=""
                          disabled={updatingId === application.id}
                          onChange={(event) => {
                            if (event.target.value) {
                              updateStatus(
                                application.id,
                                event.target.value
                              );
                            }
                          }}
                        >
                          <option value="">
                            {updatingId === application.id
                              ? "Updating..."
                              : "Change status"}
                          </option>

                          {nextStatuses.map((status) => (
                            <option key={status} value={status}>
                              {STATUS_LABELS[status]}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="application-final-status">
                          No further action
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
