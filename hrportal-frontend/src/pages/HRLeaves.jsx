
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Search,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  Users,
  Wallet,
  Eye,
  X,
  Check,
  ChevronDown,
  Calendar,
  UserRound,
  FileText,
  AlertCircle,
  Save,
} from "lucide-react";

import api from "../services/api";
import "./HRLeaves.css";

const LEAVE_TYPES = [
  { value: "CASUAL_LEAVE", label: "Casual Leave" },
  { value: "SICK_LEAVE", label: "Sick Leave" },
  { value: "EARNED_LEAVE", label: "Earned Leave" },
];

const STATUSES = [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "CANCELLED",
];

const CURRENT_YEAR = new Date().getFullYear();

const getArray = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.content)) return data.content;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

const getError = (err, fallback) => {
  const data = err.response?.data;

  if (typeof data === "string" && data.trim()) return data;
  if (data?.message) return data.message;
  if (data?.error) return data.error;

  return fallback;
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

const getLeaveLabel = (type) =>
  LEAVE_TYPES.find((item) => item.value === type)?.label ||
  String(type || "").replaceAll("_", " ");

const getStatusClass = (status) =>
  String(status || "pending").toLowerCase();

function HRLeaves() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [pageError, setPageError] = useState("");

  const [activeTab, setActiveTab] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [reviewAction, setReviewAction] = useState("");
  const [reviewRemarks, setReviewRemarks] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);

  const [balanceEmployee, setBalanceEmployee] = useState("");
  const [balanceYear, setBalanceYear] = useState(CURRENT_YEAR);
  const [balances, setBalances] = useState([]);
  const [balanceLoading, setBalanceLoading] = useState(false);
  const [balanceSaving, setBalanceSaving] = useState(false);
  const [balanceError, setBalanceError] = useState("");

  const [balanceForm, setBalanceForm] = useState({
    leaveType: "CASUAL_LEAVE",
    allocatedDays: "12",
  });

  const [detailRequest, setDetailRequest] = useState(null);

  const [toast, setToast] = useState({
    type: "",
    message: "",
  });

  const showToast = (type, message) => {
    setToast({ type, message });

    window.setTimeout(() => {
      setToast({ type: "", message: "" });
    }, 3500);
  };

  const loadRequests = async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      else setRefreshing(true);

      setPageError("");

      const response = await api.get("/hr/leaves/");
      const list = getArray(response.data);

      setRequests(list);
    } catch (err) {
      setPageError(
        getError(err, "Unable to load employee leave requests.")
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const employees = useMemo(() => {
    const map = new Map();

    requests.forEach((request) => {
      if (request.employeeId === null || request.employeeId === undefined) {
        return;
      }

      const id = String(request.employeeId);

      if (!map.has(id)) {
        map.set(id, {
          id,
          name: request.employeeName || "Employee",
          code: request.employeeCode || "",
        });
      }
    });

    return Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [requests]);

  const pendingCount = requests.filter(
    (request) => request.status === "PENDING"
  ).length;

  const approvedCount = requests.filter(
    (request) => request.status === "APPROVED"
  ).length;

  const rejectedCount = requests.filter(
    (request) => request.status === "REJECTED"
  ).length;

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const search = searchTerm.trim().toLowerCase();

      const matchesSearch =
        !search ||
        request.employeeName?.toLowerCase().includes(search) ||
        request.employeeCode?.toLowerCase().includes(search) ||
        request.reason?.toLowerCase().includes(search);

      const matchesTab =
        activeTab === "ALL" || request.status === activeTab;

      const matchesStatus =
        statusFilter === "ALL" || request.status === statusFilter;

      const matchesType =
        typeFilter === "ALL" || request.leaveType === typeFilter;

      return (
        matchesSearch &&
        matchesTab &&
        matchesStatus &&
        matchesType
      );
    });
  }, [requests, searchTerm, activeTab, statusFilter, typeFilter]);

  const openReview = (request, action) => {
    setSelectedRequest(request);
    setReviewAction(action);
    setReviewRemarks("");
  };

  const closeReview = () => {
    if (reviewLoading) return;

    setSelectedRequest(null);
    setReviewAction("");
    setReviewRemarks("");
  };

  const submitReview = async () => {
    if (!selectedRequest || reviewLoading) return;

    const remarks = reviewRemarks.trim();

    if (!remarks) {
      showToast("error", "Review remarks are required.");
      return;
    }

    if (remarks.length > 1000) {
      showToast("error", "Remarks cannot exceed 1000 characters.");
      return;
    }

    try {
      setReviewLoading(true);

      const endpoint =
        reviewAction === "APPROVE"
          ? `/hr/leaves/${selectedRequest.id}/approve`
          : `/hr/leaves/${selectedRequest.id}/reject`;

      await api.patch(endpoint, { remarks });

      closeReview();
      showToast(
        "success",
        reviewAction === "APPROVE"
          ? "Leave application approved successfully."
          : "Leave application rejected successfully."
      );

      await loadRequests(false);
    } catch (err) {
      showToast(
        "error",
        getError(err, "Unable to review this leave application.")
      );
    } finally {
      setReviewLoading(false);
    }
  };

  const openBalanceSection = (employeeId) => {
    setBalanceEmployee(String(employeeId));
    setBalanceError("");
    setBalances([]);
  };

  const loadEmployeeBalances = async () => {
    if (!balanceEmployee) {
      setBalanceError("Please select an employee.");
      return;
    }

    try {
      setBalanceLoading(true);
      setBalanceError("");

      const response = await api.get(
        `/hr/leaves/employee/${balanceEmployee}/balance`,
        {
          params: { year: balanceYear },
        }
      );

      setBalances(getArray(response.data));
    } catch (err) {
      setBalances([]);
      setBalanceError(
        getError(err, "Unable to load employee leave balance.")
      );
    } finally {
      setBalanceLoading(false);
    }
  };

  useEffect(() => {
    if (balanceEmployee) {
      loadEmployeeBalances();
    }
  }, [balanceEmployee, balanceYear]);

  const handleBalanceUpdate = async (event) => {
    event.preventDefault();

    if (!balanceEmployee || balanceSaving) return;

    const allocatedDays = Number(balanceForm.allocatedDays);

    if (
      !Number.isInteger(allocatedDays) ||
      allocatedDays < 1 ||
      allocatedDays > 365
    ) {
      setBalanceError("Allocation must be between 1 and 365 days.");
      return;
    }

    try {
      setBalanceSaving(true);
      setBalanceError("");

      await api.put(
        `/hr/leaves/employee/${balanceEmployee}/balance`,
        {
          leaveType: balanceForm.leaveType,
          leaveYear: Number(balanceYear),
          allocatedDays,
        }
      );

      showToast("success", "Leave allocation updated successfully.");

      await loadEmployeeBalances();
    } catch (err) {
      setBalanceError(
        getError(err, "Unable to update leave allocation.")
      );
    } finally {
      setBalanceSaving(false);
    }
  };

  const getSelectedEmployee = () =>
    employees.find((employee) => employee.id === balanceEmployee);

  const selectedEmployee = getSelectedEmployee();

  const renderRequestTable = () => {
    if (filteredRequests.length === 0) {
      return (
        <div className="hr-leave-empty">
          <CalendarDays size={38} />
          <h3>No leave requests found</h3>
          <p>
            Leave applications matching your selected filters will appear here.
          </p>
        </div>
      );
    }

    return (
      <div className="hr-leave-table-wrapper">
        <table className="hr-leave-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Leave Type</th>
              <th>Duration</th>
              <th>Days</th>
              <th>Applied On</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredRequests.map((request) => (
              <tr key={request.id}>
                <td>
                  <div className="hr-leave-employee">
                    <div className="hr-leave-employee-avatar">
                      <UserRound size={18} />
                    </div>

                    <div>
                      <strong>{request.employeeName || "Employee"}</strong>
                      <span>{request.employeeCode || "—"}</span>
                    </div>
                  </div>
                </td>

                <td>{getLeaveLabel(request.leaveType)}</td>

                <td>
                  <div className="hr-leave-date-range">
                    <span>{formatDate(request.startDate)}</span>
                    <span>to {formatDate(request.endDate)}</span>
                  </div>
                </td>

                <td>
                  <strong>{request.totalLeaveDays ?? "—"}</strong>
                </td>

                <td>{formatDateTime(request.appliedAt)}</td>

                <td>
                  <span
                    className={`hr-leave-status ${getStatusClass(
                      request.status
                    )}`}
                  >
                    {request.status || "—"}
                  </span>
                </td>

                <td>
                  <div className="hr-leave-actions">
                    <button
                      type="button"
                      className="hr-leave-icon-button view"
                      title="View details"
                      onClick={() => setDetailRequest(request)}
                    >
                      <Eye size={17} />
                    </button>

                    {request.status === "PENDING" && (
                      <>
                        <button
                          type="button"
                          className="hr-leave-icon-button approve"
                          title="Approve"
                          onClick={() => openReview(request, "APPROVE")}
                        >
                          <Check size={17} />
                        </button>

                        <button
                          type="button"
                          className="hr-leave-icon-button reject"
                          title="Reject"
                          onClick={() => openReview(request, "REJECT")}
                        >
                          <X size={17} />
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      className="hr-leave-icon-button balance"
                      title="View employee leave balance"
                      onClick={() => openBalanceSection(request.employeeId)}
                    >
                      <Wallet size={17} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="hr-leaves-page">
      <div className="hr-leaves-heading">
        <div>
          <h2>Leave Management</h2>
          <p>
            Review employee leave requests and manage yearly leave allocations.
          </p>
        </div>

        <button
          type="button"
          className="hr-leave-refresh-button"
          onClick={() => loadRequests(false)}
          disabled={refreshing}
        >
          <RefreshCw
            size={17}
            className={refreshing ? "hr-leave-spinning" : ""}
          />
          Refresh
        </button>
      </div>

      {pageError && (
        <div className="hr-leave-alert error">
          <AlertCircle size={18} />
          <span>{pageError}</span>
          <button type="button" onClick={() => loadRequests()}>
            Try Again
          </button>
        </div>
      )}

      <div className="hr-leave-stat-grid">
        <div className="hr-leave-stat-card">
          <div className="hr-leave-stat-icon blue">
            <Users size={22} />
          </div>
          <div>
            <span>Total Applications</span>
            <strong>{requests.length}</strong>
          </div>
        </div>

        <div className="hr-leave-stat-card">
          <div className="hr-leave-stat-icon orange">
            <Clock size={22} />
          </div>
          <div>
            <span>Pending Requests</span>
            <strong>{pendingCount}</strong>
          </div>
        </div>

        <div className="hr-leave-stat-card">
          <div className="hr-leave-stat-icon green">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <span>Approved</span>
            <strong>{approvedCount}</strong>
          </div>
        </div>

        <div className="hr-leave-stat-card">
          <div className="hr-leave-stat-icon red">
            <XCircle size={22} />
          </div>
          <div>
            <span>Rejected</span>
            <strong>{rejectedCount}</strong>
          </div>
        </div>
      </div>

      <div className="hr-leave-main-card">
        <div className="hr-leave-card-heading">
          <div>
            <h3>Employee Leave Requests</h3>
            <p>Applications submitted by employees.</p>
          </div>
        </div>

        <div className="hr-leave-tabs">
          {[
            { value: "ALL", label: "All Requests" },
            { value: "PENDING", label: "Pending" },
            { value: "APPROVED", label: "Approved" },
            { value: "REJECTED", label: "Rejected" },
            { value: "CANCELLED", label: "Cancelled" },
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              className={activeTab === tab.value ? "active" : ""}
              onClick={() => {
                setActiveTab(tab.value);
                setStatusFilter("ALL");
              }}
            >
              {tab.label}
              {tab.value === "PENDING" && pendingCount > 0 && (
                <span>{pendingCount}</span>
              )}
            </button>
          ))}
        </div>

        <div className="hr-leave-filters">
          <div className="hr-leave-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search employee, code or reason..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <div className="hr-leave-select">
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="ALL">All Statuses</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            <ChevronDown size={16} />
          </div>

          <div className="hr-leave-select">
            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
            >
              <option value="ALL">All Leave Types</option>
              {LEAVE_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
            <ChevronDown size={16} />
          </div>
        </div>

        {loading ? (
          <div className="hr-leave-loading">
            <RefreshCw size={22} className="hr-leave-spinning" />
            <p>Loading leave applications...</p>
          </div>
        ) : (
          renderRequestTable()
        )}
      </div>

      <div className="hr-leave-main-card hr-leave-balance-card">
        <div className="hr-leave-card-heading">
          <div>
            <h3>Employee Leave Balance</h3>
            <p>
              View yearly leave balances and update employee allocations.
            </p>
          </div>
          <Wallet size={23} />
        </div>

        <div className="hr-leave-balance-select-row">
          <div className="hr-leave-field">
            <label>Select Employee</label>
            <select
              value={balanceEmployee}
              onChange={(event) => setBalanceEmployee(event.target.value)}
            >
              <option value="">Choose an employee</option>
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.name}
                  {employee.code ? ` (${employee.code})` : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="hr-leave-field">
            <label>Leave Year</label>
            <select
              value={balanceYear}
              onChange={(event) => setBalanceYear(Number(event.target.value))}
            >
              {[CURRENT_YEAR - 1, CURRENT_YEAR, CURRENT_YEAR + 1].map(
                (year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                )
              )}
            </select>
          </div>
        </div>

        {!balanceEmployee ? (
          <div className="hr-leave-balance-empty">
            <Users size={30} />
            <p>Select an employee to view their leave balance.</p>
            <span>
              The employee list here is populated from leave applications.
            </span>
          </div>
        ) : (
          <>
            {selectedEmployee && (
              <div className="hr-leave-selected-employee">
                <div className="hr-leave-employee-avatar">
                  <UserRound size={20} />
                </div>
                <div>
                  <strong>{selectedEmployee.name}</strong>
                  <span>
                    {selectedEmployee.code || "Employee"} · Leave year{" "}
                    {balanceYear}
                  </span>
                </div>
              </div>
            )}

            {balanceError && (
              <div className="hr-leave-alert error">
                <AlertCircle size={17} />
                <span>{balanceError}</span>
              </div>
            )}

            {balanceLoading ? (
              <div className="hr-leave-loading">
                <RefreshCw size={20} className="hr-leave-spinning" />
                <p>Loading leave balance...</p>
              </div>
            ) : (
              <div className="hr-leave-balance-grid">
                {balances.map((balance) => (
                  <div
                    className="hr-leave-balance-item"
                    key={`${balance.leaveType}-${balance.leaveYear}`}
                  >
                    <span>{getLeaveLabel(balance.leaveType)}</span>
                    <div className="hr-leave-balance-numbers">
                      <div>
                        <strong>{balance.remainingDays ?? 0}</strong>
                        <small>Remaining</small>
                      </div>
                      <div>
                        <strong>{balance.allocatedDays ?? 0}</strong>
                        <small>Allocated</small>
                      </div>
                      <div>
                        <strong>{balance.usedDays ?? 0}</strong>
                        <small>Used</small>
                      </div>
                    </div>
                  </div>
                ))}

                {balances.length === 0 && !balanceError && (
                  <div className="hr-leave-balance-empty">
                    <Calendar size={28} />
                    <p>No leave balance records returned for this year.</p>
                  </div>
                )}
              </div>
            )}

            <form
              className="hr-leave-update-form"
              onSubmit={handleBalanceUpdate}
            >
              <div className="hr-leave-update-heading">
                <div>
                  <h4>Update Leave Allocation</h4>
                  <p>
                    Set the total allocated days for the selected leave type.
                  </p>
                </div>
              </div>

              <div className="hr-leave-update-fields">
                <div className="hr-leave-field">
                  <label>Leave Type</label>
                  <select
                    value={balanceForm.leaveType}
                    onChange={(event) =>
                      setBalanceForm((previous) => ({
                        ...previous,
                        leaveType: event.target.value,
                      }))
                    }
                  >
                    {LEAVE_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="hr-leave-field">
                  <label>New Allocated Days</label>
                  <input
                    type="number"
                    min="1"
                    max="365"
                    step="1"
                    required
                    value={balanceForm.allocatedDays}
                    onChange={(event) =>
                      setBalanceForm((previous) => ({
                        ...previous,
                        allocatedDays: event.target.value,
                      }))
                    }
                    placeholder="Enter days"
                  />
                </div>

                <button
                  type="submit"
                  className="hr-leave-save-button"
                  disabled={balanceSaving}
                >
                  <Save size={17} />
                  {balanceSaving ? "Updating..." : "Update Allocation"}
                </button>
              </div>
            </form>
          </>
        )}
      </div>

      {detailRequest && (
        <div
          className="hr-leave-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setDetailRequest(null);
            }
          }}
        >
          <div className="hr-leave-modal">
            <div className="hr-leave-modal-header">
              <div>
                <h3>Leave Application Details</h3>
                <p>Application #{detailRequest.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setDetailRequest(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="hr-leave-detail-grid">
              <div>
                <span>Employee</span>
                <strong>{detailRequest.employeeName || "—"}</strong>
              </div>
              <div>
                <span>Employee Code</span>
                <strong>{detailRequest.employeeCode || "—"}</strong>
              </div>
              <div>
                <span>Leave Type</span>
                <strong>{getLeaveLabel(detailRequest.leaveType)}</strong>
              </div>
              <div>
                <span>Total Leave Days</span>
                <strong>{detailRequest.totalLeaveDays ?? "—"}</strong>
              </div>
              <div>
                <span>Start Date</span>
                <strong>{formatDate(detailRequest.startDate)}</strong>
              </div>
              <div>
                <span>End Date</span>
                <strong>{formatDate(detailRequest.endDate)}</strong>
              </div>
              <div>
                <span>Applied At</span>
                <strong>{formatDateTime(detailRequest.appliedAt)}</strong>
              </div>
              <div>
                <span>Status</span>
                <strong>
                  <span
                    className={`hr-leave-status ${getStatusClass(
                      detailRequest.status
                    )}`}
                  >
                    {detailRequest.status}
                  </span>
                </strong>
              </div>
            </div>

            <div className="hr-leave-detail-block">
              <span>Employee Reason</span>
              <p>{detailRequest.reason || "No reason provided."}</p>
            </div>

            <div className="hr-leave-detail-block">
              <span>HR Remarks</span>
              <p>{detailRequest.hrRemarks || "No HR remarks available."}</p>
            </div>

            <div className="hr-leave-detail-footer">
              <span>
                Reviewed by: {detailRequest.reviewedByEmail || "Not reviewed"}
              </span>
              <span>
                {detailRequest.reviewedAt
                  ? formatDateTime(detailRequest.reviewedAt)
                  : ""}
              </span>
            </div>

            {detailRequest.status === "PENDING" && (
              <div className="hr-leave-modal-actions">
                <button
                  type="button"
                  className="hr-leave-reject-button"
                  onClick={() => {
                    setDetailRequest(null);
                    openReview(detailRequest, "REJECT");
                  }}
                >
                  <X size={17} />
                  Reject
                </button>
                <button
                  type="button"
                  className="hr-leave-approve-button"
                  onClick={() => {
                    setDetailRequest(null);
                    openReview(detailRequest, "APPROVE");
                  }}
                >
                  <Check size={17} />
                  Approve
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {selectedRequest && (
        <div className="hr-leave-modal-overlay">
          <div className="hr-leave-modal hr-leave-review-modal">
            <div className="hr-leave-modal-header">
              <div>
                <h3>
                  {reviewAction === "APPROVE"
                    ? "Approve Leave Application"
                    : "Reject Leave Application"}
                </h3>
                <p>
                  {selectedRequest.employeeName} ·{" "}
                  {getLeaveLabel(selectedRequest.leaveType)}
                </p>
              </div>

              <button
                type="button"
                onClick={closeReview}
                disabled={reviewLoading}
              >
                <X size={20} />
              </button>
            </div>

            <div className="hr-leave-review-summary">
              <div>
                <span>Leave Duration</span>
                <strong>
                  {formatDate(selectedRequest.startDate)} –{" "}
                  {formatDate(selectedRequest.endDate)}
                </strong>
              </div>
              <div>
                <span>Total Days</span>
                <strong>{selectedRequest.totalLeaveDays ?? "—"}</strong>
              </div>
            </div>

            <div className="hr-leave-field">
              <label>
                HR Remarks <span>*</span>
              </label>
              <textarea
                rows="4"
                maxLength="1000"
                value={reviewRemarks}
                onChange={(event) => setReviewRemarks(event.target.value)}
                placeholder="Enter your review remarks..."
              />
              <small>{reviewRemarks.length}/1000 characters · Required</small>
            </div>

            <div className="hr-leave-modal-actions">
              <button
                type="button"
                className="hr-leave-cancel-button"
                onClick={closeReview}
                disabled={reviewLoading}
              >
                Cancel
              </button>

              <button
                type="button"
                className={
                  reviewAction === "APPROVE"
                    ? "hr-leave-approve-button"
                    : "hr-leave-reject-button"
                }
                onClick={submitReview}
                disabled={reviewLoading || !reviewRemarks.trim()}
              >
                {reviewAction === "APPROVE" ? (
                  <Check size={17} />
                ) : (
                  <X size={17} />
                )}
                {reviewLoading
                  ? "Submitting..."
                  : reviewAction === "APPROVE"
                  ? "Confirm Approval"
                  : "Confirm Rejection"}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast.message && (
        <div className={`hr-leave-toast ${toast.type}`}>
          {toast.type === "success" ? (
            <CheckCircle2 size={19} />
          ) : (
            <AlertCircle size={19} />
          )}
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast({ type: "", message: "" })}
          >
            <X size={17} />
          </button>
        </div>
      )}
    </div>
  );
}

export default HRLeaves;
