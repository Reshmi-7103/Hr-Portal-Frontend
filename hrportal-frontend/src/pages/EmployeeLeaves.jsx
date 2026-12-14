
import { useEffect, useState, useCallback } from "react";
import {
  CalendarDays,
  ClipboardList,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  RefreshCw,
  Send,
  X,
  CalendarCheck,
  Wallet,
} from "lucide-react";

import api from "../services/api";
import "./EmployeeLeaves.css";

const LEAVE_TYPES = [
  { value: "CASUAL_LEAVE", label: "Casual Leave" },
  { value: "SICK_LEAVE", label: "Sick Leave" },
  { value: "EARNED_LEAVE", label: "Earned Leave" },
];

function EmployeeLeaves({ view = "apply" }) {
  const [balances, setBalances] = useState([]);
  const [requests, setRequests] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);

  const [cancelTarget, setCancelTarget] = useState(null);

  const [form, setForm] = useState({
    leaveType: "CASUAL_LEAVE",
    startDate: "",
    endDate: "",
    reason: "",
  });

  const isHistoryView = view === "history";

  const getErrorMessage = (err, fallback) => {
    const data = err.response?.data;

    if (typeof data === "string" && data.trim()) return data;
    if (data?.message) return data.message;
    if (data?.error) return data.error;

    return err.message || fallback;
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatDateTime = (dateTime) => {
    if (!dateTime) return "—";

    return new Date(dateTime).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getLeaveLabel = (type) => {
    return (
      LEAVE_TYPES.find((item) => item.value === type)?.label ||
      type?.replaceAll("_", " ") ||
      "—"
    );
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "APPROVED":
        return "approved";
      case "REJECTED":
        return "rejected";
      case "CANCELLED":
        return "cancelled";
      default:
        return "pending";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "APPROVED":
        return <CheckCircle2 size={15} />;
      case "REJECTED":
        return <XCircle size={15} />;
      case "CANCELLED":
        return <XCircle size={15} />;
      default:
        return <Clock size={15} />;
    }
  };

  const loadLeaveData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [balanceResponse, requestResponse] = await Promise.all([
        api.get("/employee/leaves/balance"),
        api.get("/employee/leaves/my-requests"),
      ]);

      setBalances(
        Array.isArray(balanceResponse.data)
          ? balanceResponse.data
          : []
      );

      setRequests(
        Array.isArray(requestResponse.data)
          ? requestResponse.data
          : []
      );
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to load leave details. Please try again."
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLeaveData();
  }, [loadLeaveData]);

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleApplyLeave = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setError("");
    setNotice(null);

    if (!form.startDate || !form.endDate) {
      setError("Please select both start date and end date.");
      return;
    }

    if (form.endDate < form.startDate) {
      setError("End date cannot be before start date.");
      return;
    }

    if (!form.reason.trim()) {
      setError("Please enter a reason for your leave.");
      return;
    }

    if (form.reason.trim().length > 1000) {
      setError("Reason cannot exceed 1000 characters.");
      return;
    }

    try {
      setSubmitting(true);

      await api.post("/employee/leaves/apply", {
        leaveType: form.leaveType,
        startDate: form.startDate,
        endDate: form.endDate,
        reason: form.reason.trim(),
      });

      setForm({
        leaveType: "CASUAL_LEAVE",
        startDate: "",
        endDate: "",
        reason: "",
      });

      setNotice({
        type: "success",
        title: "Leave request submitted",
        message:
          "Your leave application has been submitted successfully. You can track its status in Leave History.",
      });

      await loadLeaveData();
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to submit your leave request."
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelLeave = async () => {
    if (!cancelTarget || cancelling) return;

    try {
      setCancelling(true);
      setError("");

      await api.patch(
        `/employee/leaves/${cancelTarget.id}/cancel`
      );

      setCancelTarget(null);

      setNotice({
        type: "success",
        title: "Leave request cancelled",
        message: "Your pending leave request has been cancelled.",
      });

      await loadLeaveData();
    } catch (err) {
      setCancelTarget(null);

      setNotice({
        type: "error",
        title: "Cancellation failed",
        message: getErrorMessage(
          err,
          "Unable to cancel this leave request."
        ),
      });
    } finally {
      setCancelling(false);
    }
  };

  const totalAllocated = balances.reduce(
    (sum, item) => sum + Number(item.allocatedDays || 0),
    0
  );

  const totalUsed = balances.reduce(
    (sum, item) => sum + Number(item.usedDays || 0),
    0
  );

  const totalRemaining = balances.reduce(
    (sum, item) => sum + Number(item.remainingDays || 0),
    0
  );

  const pendingCount = requests.filter(
    (item) => item.status === "PENDING"
  ).length;

  const approvedCount = requests.filter(
    (item) => item.status === "APPROVED"
  ).length;

  const renderBalanceCards = () => (
    <div className="employee-leave-balance-grid">
      {LEAVE_TYPES.map((type) => {
        const balance = balances.find(
          (item) => item.leaveType === type.value
        );

        return (
          <div
            className="employee-leave-balance-card"
            key={type.value}
          >
            <div className="employee-leave-balance-top">
              <div className={`employee-leave-type-icon ${type.value.toLowerCase()}`}>
                <CalendarDays size={21} />
              </div>

              <span>{type.label}</span>
            </div>

            <div className="employee-leave-balance-number">
              <strong>{balance?.remainingDays ?? "—"}</strong>
              <span>days available</span>
            </div>

            <div className="employee-leave-balance-progress">
              <div
                style={{
                  width: `${
                    balance && Number(balance.allocatedDays) > 0
                      ? Math.min(
                          100,
                          Math.max(
                            0,
                            (Number(balance.usedDays || 0) /
                              Number(balance.allocatedDays)) *
                              100
                          )
                        )
                      : 0
                  }%`,
                }}
              />
            </div>

            <div className="employee-leave-balance-footer">
              <span>
                Used: {balance?.usedDays ?? "—"} days
              </span>
              <span>
                Total: {balance?.allocatedDays ?? "—"} days
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderSummary = () => (
    <div className="employee-leave-summary-grid">
      <div className="employee-leave-summary-card">
        <div className="employee-leave-summary-icon blue">
          <Wallet size={21} />
        </div>
        <div>
          <span>Total Allocated</span>
          <strong>{totalAllocated} days</strong>
        </div>
      </div>

      <div className="employee-leave-summary-card">
        <div className="employee-leave-summary-icon orange">
          <CalendarCheck size={21} />
        </div>
        <div>
          <span>Used Leaves</span>
          <strong>{totalUsed} days</strong>
        </div>
      </div>

      <div className="employee-leave-summary-card">
        <div className="employee-leave-summary-icon green">
          <CheckCircle2 size={21} />
        </div>
        <div>
          <span>Remaining Leaves</span>
          <strong>{totalRemaining} days</strong>
        </div>
      </div>
    </div>
  );

  const renderRequestsTable = () => (
    <div className="employee-leave-requests-card">
      <div className="employee-leave-section-heading">
        <div>
          <h3>My Leave Requests</h3>
          <p>Track your submitted leave applications.</p>
        </div>

        <span className="employee-leave-record-count">
          {requests.length} Records
        </span>
      </div>

      {requests.length === 0 ? (
        <div className="employee-leave-empty">
          <ClipboardList size={38} />
          <strong>No leave requests found</strong>
          <p>Your submitted leave applications will appear here.</p>
        </div>
      ) : (
        <div className="employee-leave-table-wrap">
          <table className="employee-leave-table">
            <thead>
              <tr>
                <th>Leave Type</th>
                <th>Duration</th>
                <th>Total Days</th>
                <th>Applied On</th>
                <th>Status</th>
                <th>HR Remarks</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {requests.map((request) => (
                <tr key={request.id}>
                  <td>
                    <strong>
                      {getLeaveLabel(request.leaveType)}
                    </strong>
                    <small className="employee-leave-reason">
                      {request.reason}
                    </small>
                  </td>

                  <td>
                    {formatDate(request.startDate)}
                    <span className="employee-leave-date-separator">
                      to
                    </span>
                    {formatDate(request.endDate)}
                  </td>

                  <td>{request.totalLeaveDays ?? "—"}</td>

                  <td>{formatDateTime(request.appliedAt)}</td>

                  <td>
                    <span
                      className={`employee-leave-status ${getStatusClass(
                        request.status
                      )}`}
                    >
                      {getStatusIcon(request.status)}
                      {request.status || "—"}
                    </span>
                  </td>

                  <td>
                    {request.hrRemarks || "—"}
                  </td>

                  <td>
                    {request.status === "PENDING" ? (
                      <button
                        type="button"
                        className="employee-leave-cancel-button"
                        onClick={() => setCancelTarget(request)}
                      >
                        Cancel
                      </button>
                    ) : (
                      <span className="employee-leave-no-action">
                        —
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  if (loading) {
    return (
      <div className="employee-leave-loading">
        <RefreshCw size={23} className="employee-leave-spin" />
        <p>Loading leave management...</p>
      </div>
    );
  }

  return (
    <div className="employee-leaves-page">
      <div className="employee-leaves-heading">
        <div>
          <span className="employee-leave-eyebrow">
            EMPLOYEE SELF SERVICE
          </span>

          <h3>
            {isHistoryView ? "Leave History" : "Apply for Leave"}
          </h3>

          <p>
            {isHistoryView
              ? "View and track all your leave applications."
              : "Submit a leave request and check your available leave balance."}
          </p>
        </div>

        <button
          type="button"
          className="employee-leave-refresh"
          onClick={loadLeaveData}
          disabled={loading || submitting || cancelling}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="employee-leave-alert error">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {renderBalanceCards()}

      {renderSummary()}

      {isHistoryView ? (
        <>
          <div className="employee-leave-quick-stats">
            <div>
              <Clock size={19} />
              <span>Pending Requests</span>
              <strong>{pendingCount}</strong>
            </div>

            <div>
              <CheckCircle2 size={19} />
              <span>Approved Requests</span>
              <strong>{approvedCount}</strong>
            </div>

            <div>
              <ClipboardList size={19} />
              <span>Total Applications</span>
              <strong>{requests.length}</strong>
            </div>
          </div>

          {renderRequestsTable()}
        </>
      ) : (
        <>
          <div className="employee-leave-form-card">
            <div className="employee-leave-section-heading">
              <div>
                <h3>New Leave Application</h3>
                <p>Fill in the details to submit your leave request.</p>
              </div>
              <div className="employee-leave-form-icon">
                <Send size={20} />
              </div>
            </div>

            <form
              className="employee-leave-form"
              onSubmit={handleApplyLeave}
            >
              <div className="employee-leave-form-grid">
                <div className="employee-leave-field">
                  <label htmlFor="leaveType">Leave Type *</label>

                  <select
                    id="leaveType"
                    name="leaveType"
                    value={form.leaveType}
                    onChange={handleFormChange}
                    required
                  >
                    {LEAVE_TYPES.map((type) => (
                      <option
                        value={type.value}
                        key={type.value}
                      >
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="employee-leave-field">
                  <label htmlFor="startDate">Start Date *</label>

                  <input
                    id="startDate"
                    name="startDate"
                    type="date"
                    value={form.startDate}
                    onChange={handleFormChange}
                    min={new Date().toLocaleDateString("en-CA")}
                    required
                  />
                </div>

                <div className="employee-leave-field">
                  <label htmlFor="endDate">End Date *</label>

                  <input
                    id="endDate"
                    name="endDate"
                    type="date"
                    value={form.endDate}
                    onChange={handleFormChange}
                    min={form.startDate || new Date().toLocaleDateString("en-CA")}
                    required
                  />
                </div>

                <div className="employee-leave-field employee-leave-reason-field">
                  <label htmlFor="reason">Reason for Leave *</label>

                  <textarea
                    id="reason"
                    name="reason"
                    rows="4"
                    maxLength="1000"
                    placeholder="Please explain why you need leave..."
                    value={form.reason}
                    onChange={handleFormChange}
                    required
                  />

                  <span className="employee-leave-character-count">
                    {form.reason.length}/1000 characters
                  </span>
                </div>
              </div>

              <div className="employee-leave-form-footer">
                <p>
                  <AlertCircle size={16} />
                  Leave dates are subject to company policy and HR approval.
                </p>

                <button
                  type="submit"
                  className="employee-leave-submit"
                  disabled={submitting}
                >
                  <Send size={17} />
                  {submitting ? "Submitting..." : "Submit Leave Request"}
                </button>
              </div>
            </form>
          </div>

          {renderRequestsTable()}
        </>
      )}

      {cancelTarget && (
        <div className="employee-leave-modal-overlay">
          <div className="employee-leave-modal">
            <div className="employee-leave-modal-icon warning">
              <AlertCircle size={27} />
            </div>

            <button
              type="button"
              className="employee-leave-modal-close"
              onClick={() => !cancelling && setCancelTarget(null)}
              disabled={cancelling}
            >
              <X size={19} />
            </button>

            <h3>Cancel Leave Request?</h3>

            <p>
              Are you sure you want to cancel your{" "}
              <strong>
                {getLeaveLabel(cancelTarget.leaveType)}
              </strong>{" "}
              request from{" "}
              <strong>{formatDate(cancelTarget.startDate)}</strong> to{" "}
              <strong>{formatDate(cancelTarget.endDate)}</strong>?
            </p>

            <div className="employee-leave-modal-actions">
              <button
                type="button"
                className="employee-leave-modal-secondary"
                onClick={() => setCancelTarget(null)}
                disabled={cancelling}
              >
                Keep Request
              </button>

              <button
                type="button"
                className="employee-leave-modal-danger"
                onClick={handleCancelLeave}
                disabled={cancelling}
              >
                {cancelling ? "Cancelling..." : "Yes, Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}

      {notice && (
        <div className="employee-leave-modal-overlay">
          <div className="employee-leave-modal employee-leave-notice-modal">
            <div
              className={`employee-leave-modal-icon ${
                notice.type === "success" ? "success" : "warning"
              }`}
            >
              {notice.type === "success" ? (
                <CheckCircle2 size={28} />
              ) : (
                <AlertCircle size={28} />
              )}
            </div>

            <h3>{notice.title}</h3>
            <p>{notice.message}</p>

            <div className="employee-leave-modal-actions">
              <button
                type="button"
                className="employee-leave-modal-primary"
                onClick={() => setNotice(null)}
              >
                Okay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmployeeLeaves;
