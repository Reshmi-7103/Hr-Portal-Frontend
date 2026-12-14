
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Users,
  Clock,
  RefreshCw,
  Search,
  Edit3,
  X,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
} from "lucide-react";
import api from "../services/api";
import "./HRAttendance.css";

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const toDateTimeInput = (value) => {
  if (!value) return "";
  return String(value).slice(0, 16);
};

const formatDateTime = (value) => {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatWorkingTime = (minutes) => {
  if (minutes === null || minutes === undefined) return "—";

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  return `${hours}h ${remainingMinutes}m`;
};

function HRAttendance() {
  const [selectedDate, setSelectedDate] = useState(getToday());
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [view, setView] = useState("daily");

  const [history, setHistory] = useState([]);
  const [monthlyRecords, setMonthlyRecords] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [correctionRecord, setCorrectionRecord] = useState(null);
  const [correctionForm, setCorrectionForm] = useState({
    checkInAt: "",
    checkOutAt: "",
    reason: "",
  });
  const [savingCorrection, setSavingCorrection] = useState(false);

  const [notice, setNotice] = useState({
    type: "",
    message: "",
  });

  const showNotice = (type, message) => {
    setNotice({ type, message });
  };

  const fetchDailyAttendance = async () => {
    try {
      setLoading(true);
      setNotice({ type: "", message: "" });

      const response = await api.get("/hr/attendance", {
        params: { date: selectedDate },
      });

      setRecords(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Attendance loading error:", error);
      setRecords([]);
      showNotice(
        "error",
        error.response?.data?.message ||
          "Unable to load attendance records. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDailyAttendance();
  }, [selectedDate]);

  const fetchEmployeeHistory = async (employeeId) => {
    if (!employeeId) return;

    try {
      setHistoryLoading(true);
      const response = await api.get(
        `/hr/attendance/employee/${employeeId}`
      );

      setHistory(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Employee attendance history error:", error);
      setHistory([]);
      showNotice(
        "error",
        error.response?.data?.message ||
          "Unable to load employee attendance history."
      );
    } finally {
      setHistoryLoading(false);
    }
  };

  const fetchMonthlyAttendance = async (employeeId) => {
    if (!employeeId) return;

    try {
      setHistoryLoading(true);

      const date = new Date(`${selectedDate}T00:00:00`);

      const response = await api.get("/hr/attendance/monthly", {
        params: {
          employeeId,
          year: date.getFullYear(),
          month: date.getMonth() + 1,
        },
      });

      setMonthlyRecords(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Monthly attendance error:", error);
      setMonthlyRecords([]);
      showNotice(
        "error",
        error.response?.data?.message ||
          "Unable to load monthly attendance."
      );
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleEmployeeSelect = async (employeeId) => {
    setSelectedEmployee(employeeId);
    setHistory([]);
    setMonthlyRecords([]);

    if (!employeeId) return;

    if (view === "history") {
      await fetchEmployeeHistory(employeeId);
    } else if (view === "monthly") {
      await fetchMonthlyAttendance(employeeId);
    }
  };

  const handleViewChange = async (nextView) => {
    setView(nextView);
    setHistory([]);
    setMonthlyRecords([]);

    if (!selectedEmployee) return;

    if (nextView === "history") {
      await fetchEmployeeHistory(selectedEmployee);
    } else if (nextView === "monthly") {
      await fetchMonthlyAttendance(selectedEmployee);
    }
  };

  const openCorrection = (record) => {
    setCorrectionRecord(record);
    setCorrectionForm({
      checkInAt: toDateTimeInput(record.checkInAt),
      checkOutAt: toDateTimeInput(record.checkOutAt),
      reason: "",
    });
  };

  const closeCorrection = () => {
    if (savingCorrection) return;

    setCorrectionRecord(null);
    setCorrectionForm({
      checkInAt: "",
      checkOutAt: "",
      reason: "",
    });
  };

  const handleCorrectionSubmit = async (event) => {
    event.preventDefault();

    if (!correctionRecord) return;

    if (!correctionForm.checkInAt) {
      showNotice("error", "Please enter the check-in time.");
      return;
    }

    if (!correctionForm.reason.trim()) {
      showNotice("error", "Please enter a correction reason.");
      return;
    }

    if (
      correctionForm.checkOutAt &&
      new Date(correctionForm.checkOutAt) <
        new Date(correctionForm.checkInAt)
    ) {
      showNotice(
        "error",
        "Check-out time cannot be earlier than check-in time."
      );
      return;
    }

    try {
      setSavingCorrection(true);

      await api.patch(
        `/hr/attendance/${correctionRecord.id}/correction`,
        {
          checkInAt: correctionForm.checkInAt,
          checkOutAt: correctionForm.checkOutAt || null,
          reason: correctionForm.reason.trim(),
        }
      );

      setCorrectionRecord(null);
      setCorrectionForm({
        checkInAt: "",
        checkOutAt: "",
        reason: "",
      });

      showNotice("success", "Attendance has been corrected successfully.");

      await fetchDailyAttendance();

      if (selectedEmployee) {
        if (view === "history") {
          await fetchEmployeeHistory(selectedEmployee);
        } else if (view === "monthly") {
          await fetchMonthlyAttendance(selectedEmployee);
        }
      }
    } catch (error) {
      console.error("Attendance correction error:", error);
      showNotice(
        "error",
        error.response?.data?.message ||
          "Unable to correct attendance. Please try again."
      );
    } finally {
      setSavingCorrection(false);
    }
  };

  const filteredRecords = records.filter((record) => {
    const searchText = search.trim().toLowerCase();

    if (!searchText) return true;

    return (
      record.employeeName?.toLowerCase().includes(searchText) ||
      record.employeeCode?.toLowerCase().includes(searchText) ||
      String(record.employeeId || "").includes(searchText)
    );
  });

  const presentCount = records.filter((record) =>
    ["PRESENT", "LATE"].includes(record.attendanceStatus)
  ).length;

  const lateCount = records.filter(
    (record) => record.attendanceStatus === "LATE"
  ).length;

  const absentCount = records.filter(
    (record) => record.attendanceStatus === "ABSENT"
  ).length;

  const halfDayCount = records.filter(
    (record) => record.attendanceStatus === "HALF_DAY"
  ).length;

  const getStatusClass = (status) => {
    switch (status) {
      case "PRESENT":
        return "present";
      case "LATE":
        return "late";
      case "HALF_DAY":
        return "half-day";
      case "ABSENT":
        return "absent";
      case "IN_PROGRESS":
        return "in-progress";
      default:
        return "default";
    }
  };

  const renderAttendanceTable = (data, showCorrection = false) => (
    <div className="hra-table-wrapper">
      <table className="hra-table">
        <thead>
          <tr>
            <th>Employee</th>
            <th>Date</th>
            <th>Check In</th>
            <th>Check Out</th>
            <th>Working Hours</th>
            <th>Status</th>
            {showCorrection && <th>Action</th>}
          </tr>
        </thead>

        <tbody>
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={showCorrection ? 7 : 6}
                className="hra-empty-cell"
              >
                No attendance records found.
              </td>
            </tr>
          ) : (
            data.map((record) => (
              <tr key={record.id}>
                <td>
                  <div className="hra-employee-cell">
                    <div className="hra-employee-avatar">
                      {record.employeeName?.charAt(0)?.toUpperCase() || "E"}
                    </div>
                    <div>
                      <strong>{record.employeeName || "—"}</strong>
                      <span>{record.employeeCode || "—"}</span>
                    </div>
                  </div>
                </td>

                <td>{record.attendanceDate || "—"}</td>
                <td>{formatDateTime(record.checkInAt)}</td>
                <td>{formatDateTime(record.checkOutAt)}</td>
                <td>{formatWorkingTime(record.totalWorkingMinutes)}</td>

                <td>
                  <span
                    className={`hra-status ${getStatusClass(
                      record.attendanceStatus
                    )}`}
                  >
                    {(record.attendanceStatus || "UNKNOWN").replaceAll(
                      "_",
                      " "
                    )}
                  </span>
                </td>

                {showCorrection && (
                  <td>
                    <button
                      type="button"
                      className="hra-correct-button"
                      onClick={() => openCorrection(record)}
                    >
                      <Edit3 size={15} />
                      Correct
                    </button>
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  const selectedEmployeeName =
    records.find(
      (record) => String(record.employeeId) === String(selectedEmployee)
    )?.employeeName || `Employee #${selectedEmployee}`;

  return (
    <div className="hra-container">
      <div className="hra-page-heading">
        <div>
          <h2>Attendance Management</h2>
          <p>Monitor employee attendance and manage attendance corrections.</p>
        </div>

        <button
          type="button"
          className="hra-refresh-button"
          onClick={fetchDailyAttendance}
          disabled={loading}
        >
          <RefreshCw size={16} className={loading ? "hra-spinning" : ""} />
          Refresh
        </button>
      </div>

      {notice.message && (
        <div className={`hra-notice ${notice.type}`}>
          {notice.type === "success" ? (
            <CheckCircle2 size={18} />
          ) : (
            <AlertCircle size={18} />
          )}
          <span>{notice.message}</span>
          <button
            type="button"
            onClick={() => setNotice({ type: "", message: "" })}
            aria-label="Dismiss message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="hra-stat-grid">
        <div className="hra-stat-card">
          <div className="hra-stat-icon blue">
            <Users size={21} />
          </div>
          <div>
            <span>Total Records</span>
            <strong>{records.length}</strong>
          </div>
        </div>

        <div className="hra-stat-card">
          <div className="hra-stat-icon green">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Present</span>
            <strong>{presentCount}</strong>
          </div>
        </div>

        <div className="hra-stat-card">
          <div className="hra-stat-icon orange">
            <Clock size={21} />
          </div>
          <div>
            <span>Late</span>
            <strong>{lateCount}</strong>
          </div>
        </div>

        <div className="hra-stat-card">
          <div className="hra-stat-icon red">
            <AlertCircle size={21} />
          </div>
          <div>
            <span>Absent</span>
            <strong>{absentCount}</strong>
          </div>
        </div>

        <div className="hra-stat-card">
          <div className="hra-stat-icon purple">
            <CalendarDays size={21} />
          </div>
          <div>
            <span>Half Day</span>
            <strong>{halfDayCount}</strong>
          </div>
        </div>
      </div>

      <div className="hra-panel">
        <div className="hra-toolbar">
          <div className="hra-date-filter">
            <CalendarDays size={18} />
            <label htmlFor="hra-date">Attendance Date</label>
            <input
              id="hra-date"
              type="date"
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
            />
          </div>

          <div className="hra-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search employee name or code..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        <div className="hra-section-title">
          <div>
            <h3>Daily Attendance</h3>
            <p>Employee attendance records for {selectedDate}</p>
          </div>
          <span>{filteredRecords.length} records</span>
        </div>

        {loading ? (
          <div className="hra-loading">Loading attendance records...</div>
        ) : (
          renderAttendanceTable(filteredRecords, true)
        )}
      </div>

      <div className="hra-panel hra-history-panel">
        <div className="hra-section-title">
          <div>
            <h3>Employee Attendance Details</h3>
            <p>View individual history or monthly attendance.</p>
          </div>
        </div>

        <div className="hra-history-controls">
          <div className="hra-select-wrap">
            <Users size={17} />
            <select
              value={selectedEmployee}
              onChange={(event) => handleEmployeeSelect(event.target.value)}
            >
              <option value="">Select employee from daily records</option>
              {records.map((record) => (
                <option key={record.employeeId} value={record.employeeId}>
                  {record.employeeName} ({record.employeeCode})
                </option>
              ))}
            </select>
            <ChevronDown size={16} />
          </div>

          <div className="hra-view-tabs">
            <button
              type="button"
              className={view === "daily" ? "active" : ""}
              onClick={() => handleViewChange("daily")}
            >
              Daily
            </button>
            <button
              type="button"
              className={view === "history" ? "active" : ""}
              onClick={() => handleViewChange("history")}
            >
              History
            </button>
            <button
              type="button"
              className={view === "monthly" ? "active" : ""}
              onClick={() => handleViewChange("monthly")}
            >
              Monthly
            </button>
          </div>
        </div>

        {view === "daily" ? (
          <p className="hra-helper-text">
            Select History or Monthly after choosing an employee to view
            individual attendance records.
          </p>
        ) : !selectedEmployee ? (
          <div className="hra-empty-state">
            <Users size={28} />
            <p>Select an employee from the list above.</p>
          </div>
        ) : historyLoading ? (
          <div className="hra-loading">Loading {view} attendance...</div>
        ) : (
          <>
            <div className="hra-section-title hra-subtitle">
              <div>
                <h3>{selectedEmployeeName}</h3>
                <p>
                  {view === "history"
                    ? "Attendance history"
                    : `Monthly attendance for ${selectedDate.slice(0, 7)}`}
                </p>
              </div>
            </div>

            {renderAttendanceTable(
              view === "history" ? history : monthlyRecords,
              false
            )}
          </>
        )}
      </div>

      {correctionRecord && (
        <div className="hra-modal-overlay">
          <div className="hra-correction-modal">
            <div className="hra-modal-header">
              <div>
                <h3>Correct Attendance</h3>
                <p>
                  {correctionRecord.employeeName} ·{" "}
                  {correctionRecord.attendanceDate}
                </p>
              </div>

              <button
                type="button"
                onClick={closeCorrection}
                disabled={savingCorrection}
                aria-label="Close correction form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCorrectionSubmit}>
              <label htmlFor="hra-checkin">Correct Check-in Time</label>
              <input
                id="hra-checkin"
                type="datetime-local"
                value={correctionForm.checkInAt}
                onChange={(event) =>
                  setCorrectionForm((previous) => ({
                    ...previous,
                    checkInAt: event.target.value,
                  }))
                }
                required
              />

              <label htmlFor="hra-checkout">Correct Check-out Time</label>
              <input
                id="hra-checkout"
                type="datetime-local"
                value={correctionForm.checkOutAt}
                onChange={(event) =>
                  setCorrectionForm((previous) => ({
                    ...previous,
                    checkOutAt: event.target.value,
                  }))
                }
              />

              <label htmlFor="hra-reason">Reason for Correction</label>
              <textarea
                id="hra-reason"
                rows="4"
                maxLength="1000"
                placeholder="Explain why this attendance record needs correction..."
                value={correctionForm.reason}
                onChange={(event) =>
                  setCorrectionForm((previous) => ({
                    ...previous,
                    reason: event.target.value,
                  }))
                }
                required
              />

              <div className="hra-modal-note">
                The correction will be saved with an audit record.
              </div>

              <div className="hra-modal-actions">
                <button
                  type="button"
                  className="hra-cancel-button"
                  onClick={closeCorrection}
                  disabled={savingCorrection}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="hra-save-button"
                  disabled={savingCorrection}
                >
                  {savingCorrection ? "Saving..." : "Save Correction"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default HRAttendance;
