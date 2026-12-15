
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  UserRound,
  CalendarDays,
  ClipboardList,
  Wallet,
  LogOut,
  Menu,
  X,
  BriefcaseBusiness,
  Building2,
  IndianRupee,
  UserCircle,
  Camera,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Check,
  MapPin,
  Clock,
  RefreshCw,
  LogIn,
  LogOut as LogOutIcon,
} from "lucide-react";

import api from "../services/api";
import EmployeeLeaves from "./EmployeeLeaves";
import "./EmployeeDashboard.css";

const CROP_SIZE = 320;
const OUTPUT_SIZE = 512;

// ----------------------------------------------------
// ATTENDANCE SECTION
// ----------------------------------------------------

function EmployeeAttendance() {
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [attendanceHistory, setAttendanceHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [pageError, setPageError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [locationMessage, setLocationMessage] = useState(
    "Location permission is required to mark attendance."
  );

  const getErrorMessage = (err, fallback) => {
    const data = err.response?.data;

    if (typeof data === "string" && data.trim()) return data;
    if (data?.message) return data.message;
    if (data?.error) return data.error;

    return err.message || fallback;
  };

  const formatAttendanceDate = (date) => {
    if (!date) return "—";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      weekday: "short",
    });
  };

  const formatTime = (dateTime) => {
    if (!dateTime) return "—";

    return new Date(dateTime).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatWorkingTime = (minutes) => {
    if (minutes === null || minutes === undefined) return "—";

    const total = Number(minutes);
    const hours = Math.floor(total / 60);
    const remainingMinutes = total % 60;

    return `${hours}h ${remainingMinutes}m`;
  };

  const loadAttendance = async () => {
    try {
      setLoading(true);
      setPageError("");

      // Today's attendance
      try {
        const todayResponse = await api.get(
          "/employee/attendance/today"
        );

        setTodayAttendance(todayResponse.data || null);
      } catch (err) {
        // No attendance record for today is a normal first-time state.
        if (
          err.response?.status === 400 ||
          err.response?.status === 404
        ) {
          setTodayAttendance(null);
        } else {
          throw err;
        }
      }

      // Employee attendance history
      const historyResponse = await api.get(
        "/employee/attendance/history"
      );

      setAttendanceHistory(
        Array.isArray(historyResponse.data)
          ? historyResponse.data
          : []
      );
    } catch (err) {
      setPageError(
        getErrorMessage(
          err,
          "Unable to load attendance details. Please try again."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAttendance();
  }, []);

  const getCurrentLocation = () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(
          new Error("Your browser does not support GPS location.")
        );
        return;
      }

      setLocationMessage("Getting your current GPS location...");

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const latitude = position.coords.latitude;
          const longitude = position.coords.longitude;
          const accuracy = position.coords.accuracy;

          // Diagnostic details: check these values in Edge DevTools Console (F12).
          console.log("GPS Latitude:", latitude);
          console.log("GPS Longitude:", longitude);
          console.log("GPS Accuracy:", accuracy, "metres");

          setLocationMessage(
            `GPS accuracy: ${Math.round(accuracy)} metres. Verifying office location...`
          );

          resolve({
            latitude,
            longitude,
            locationAccuracy: accuracy,
          });
        },
        (error) => {
          let message =
            "Unable to get your location. Please enable location access.";

          if (error.code === error.PERMISSION_DENIED) {
            message =
              "Location permission denied. Please allow location access in your browser settings.";
          } else if (error.code === error.POSITION_UNAVAILABLE) {
            message =
              "Your current location is unavailable. Please check your GPS.";
          } else if (error.code === error.TIMEOUT) {
            message =
              "Location request timed out. Please try again.";
          }

          reject(new Error(message));
        },
        {
          enableHighAccuracy: true,
          timeout: 30000,
          maximumAge: 0,
        }
      );
    });
  };

  const handleAttendanceAction = async (action) => {
    if (actionLoading) return;

    try {
      setActionLoading(true);
      setPageError("");
      setSuccessMessage("");

      const locationData = await getCurrentLocation();

      setLocationMessage("Verifying your office location...");

      const endpoint =
        action === "check-in"
          ? "/employee/attendance/check-in"
          : "/employee/attendance/check-out";

      await api.post(endpoint, locationData);

      setSuccessMessage(
        action === "check-in"
          ? "Your check-in has been recorded successfully."
          : "Your check-out has been recorded successfully."
      );

      setLocationMessage(
        "Your location was verified successfully."
      );

      await loadAttendance();
    } catch (err) {
      setPageError(
        getErrorMessage(
          err,
          "Unable to mark attendance. Please try again."
        )
      );
      setLocationMessage(
        "Please check your location permission and try again."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const hasCheckedIn = Boolean(todayAttendance?.checkInAt);
  const hasCheckedOut = Boolean(todayAttendance?.checkOutAt);

  if (loading) {
    return (
      <div className="employee-attendance-loading">
        <RefreshCw size={22} className="employee-attendance-spin" />
        <p>Loading attendance details...</p>
      </div>
    );
  }

  return (
    <div className="employee-attendance-page">
      <div className="employee-attendance-heading">
        <div>
          <h3>My Attendance</h3>
          <p>
            Mark your attendance from your office location and view
            your attendance records.
          </p>
        </div>

        <button
          className="employee-attendance-refresh"
          onClick={loadAttendance}
          disabled={actionLoading || loading}
          type="button"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {pageError && (
        <div className="employee-attendance-alert error">
          <X size={18} />
          <span>{pageError}</span>
        </div>
      )}

      {successMessage && (
        <div className="employee-attendance-alert success">
          <Check size={18} />
          <span>{successMessage}</span>
        </div>
      )}

      <div className="employee-attendance-location-card">
        <div className="employee-attendance-location-icon">
          <MapPin size={23} />
        </div>

        <div className="employee-attendance-location-text">
          <strong>GPS Location Verification</strong>
          <p>{locationMessage}</p>
          <span>
            You must be physically present inside your configured
            office premises. Allow location access when your browser
            asks for permission.
          </span>
        </div>
      </div>

      <div className="employee-attendance-today-card">
        <div className="employee-attendance-card-heading">
          <div>
            <span className="employee-attendance-eyebrow">
              TODAY'S ATTENDANCE
            </span>
            <h3>
              {formatAttendanceDate(
                todayAttendance?.attendanceDate ||
                  new Date().toISOString().slice(0, 10)
              )}
            </h3>
          </div>

          <span
            className={`employee-attendance-status ${
              hasCheckedOut
                ? "completed"
                : hasCheckedIn
                ? "in-progress"
                : "not-marked"
            }`}
          >
            {todayAttendance?.attendanceStatus || "NOT MARKED"}
          </span>
        </div>

        <div className="employee-attendance-time-grid">
          <div className="employee-attendance-time-box">
            <div className="employee-attendance-time-icon check-in">
              <LogIn size={20} />
            </div>
            <div>
              <span>Check In</span>
              <strong>
                {formatTime(todayAttendance?.checkInAt)}
              </strong>
            </div>
          </div>

          <div className="employee-attendance-time-box">
            <div className="employee-attendance-time-icon check-out">
              <LogOutIcon size={20} />
            </div>
            <div>
              <span>Check Out</span>
              <strong>
                {formatTime(todayAttendance?.checkOutAt)}
              </strong>
            </div>
          </div>

          <div className="employee-attendance-time-box">
            <div className="employee-attendance-time-icon working">
              <Clock size={20} />
            </div>
            <div>
              <span>Working Hours</span>
              <strong>
                {formatWorkingTime(
                  todayAttendance?.totalWorkingMinutes
                )}
              </strong>
            </div>
          </div>
        </div>

        <div className="employee-attendance-actions">
          {!hasCheckedIn && (
            <button
              type="button"
              className="employee-attendance-checkin"
              onClick={() => handleAttendanceAction("check-in")}
              disabled={actionLoading}
            >
              <LogIn size={18} />
              {actionLoading ? "Verifying Location..." : "Check In"}
            </button>
          )}

          {hasCheckedIn && !hasCheckedOut && (
            <button
              type="button"
              className="employee-attendance-checkout"
              onClick={() => handleAttendanceAction("check-out")}
              disabled={actionLoading}
            >
              <LogOutIcon size={18} />
              {actionLoading ? "Verifying Location..." : "Check Out"}
            </button>
          )}

          {hasCheckedIn && hasCheckedOut && (
            <div className="employee-attendance-completed">
              <Check size={18} />
              Today's attendance is completed.
            </div>
          )}
        </div>

        <p className="employee-attendance-note">
          Attendance time is recorded by the server. Your device
          time is not used. Check-in and check-out are subject to
          office GPS verification.
        </p>
      </div>

      <div className="employee-attendance-history-card">
        <div className="employee-attendance-history-heading">
          <div>
            <h3>Attendance History</h3>
            <p>Your previously recorded attendance details.</p>
          </div>
          <span>{attendanceHistory.length} Records</span>
        </div>

        {attendanceHistory.length === 0 ? (
          <div className="employee-attendance-empty">
            <CalendarDays size={34} />
            <strong>No attendance records found</strong>
            <p>Your attendance history will appear here.</p>
          </div>
        ) : (
          <div className="employee-attendance-table-wrap">
            <table className="employee-attendance-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Working Hours</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {attendanceHistory.map((record) => (
                  <tr key={record.id}>
                    <td>
                      {formatAttendanceDate(record.attendanceDate)}
                    </td>
                    <td>{formatTime(record.checkInAt)}</td>
                    <td>{formatTime(record.checkOutAt)}</td>
                    <td>
                      {formatWorkingTime(record.totalWorkingMinutes)}
                    </td>
                    <td>
                      <span
                        className={`employee-attendance-table-status ${
                          String(record.attendanceStatus || "")
                            .toLowerCase()
                            .replaceAll("_", "-")
                        }`}
                      >
                        {record.attendanceStatus || "—"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ----------------------------------------------------
// EMPLOYEE DASHBOARD
// ----------------------------------------------------

function EmployeeDashboard() {
  const navigate = useNavigate();
  const photoInputRef = useRef(null);
  const cropViewportRef = useRef(null);
  const dragRef = useRef(null);

  const [activeSection, setActiveSection] = useState("Overview");
  const [profile, setProfile] = useState(null);
  const [profilePhoto, setProfilePhoto] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [photoMessage, setPhotoMessage] = useState("");

  const [cropImage, setCropImage] = useState(null);
  const [cropUrl, setCropUrl] = useState("");
  const [zoom, setZoom] = useState(1);
  const [cropPosition, setCropPosition] = useState({ x: 0, y: 0 });

  const menuItems = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "My Profile", icon: UserRound },
    { name: "My Attendance", icon: CalendarDays },
    { name: "Apply for Leave", icon: ClipboardList },
    { name: "Leave History", icon: ClipboardList },
    { name: "My Salary", icon: Wallet },
  ];

  const baseScale = cropImage
    ? Math.max(
        CROP_SIZE / cropImage.width,
        CROP_SIZE / cropImage.height
      )
    : 1;

  const currentScale = baseScale * zoom;

  const getCenteredPosition = (scale) => ({
    x: (CROP_SIZE - cropImage.width * scale) / 2,
    y: (CROP_SIZE - cropImage.height * scale) / 2,
  });

  const clampPosition = (position, scale) => {
    const width = cropImage.width * scale;
    const height = cropImage.height * scale;

    return {
      x: Math.min(0, Math.max(CROP_SIZE - width, position.x)),
      y: Math.min(0, Math.max(CROP_SIZE - height, position.y)),
    };
  };

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/employee/dashboard/profile");
      setProfile(response.data);
    } catch (err) {
      const data = err.response?.data;

      setError(
        typeof data === "string"
          ? data
          : data?.message ||
              "Unable to load employee profile. Please login again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // Load saved profile photo securely with JWT
  useEffect(() => {
    let cancelled = false;
    let objectUrl = null;

    const loadPhoto = async () => {
      if (!profile?.profilePhotoUrl) {
        setProfilePhoto("");
        return;
      }

      try {
        const photoPath = profile.profilePhotoUrl.replace(/^\/api/, "");

        const response = await api.get(photoPath, {
          responseType: "blob",
        });

        objectUrl = URL.createObjectURL(response.data);

        if (!cancelled) {
          setProfilePhoto(objectUrl);
        } else {
          URL.revokeObjectURL(objectUrl);
        }
      } catch (err) {
        if (!cancelled) {
          setProfilePhoto("");
          console.error("Unable to load profile photo:", err);
        }
      }
    };

    loadPhoto();

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [profile?.profilePhotoUrl]);

  // Clean up temporary crop image
  useEffect(() => {
    return () => {
      if (cropUrl) URL.revokeObjectURL(cropUrl);
    };
  }, [cropUrl]);

  const closeCropEditor = () => {
    setCropImage(null);
    setZoom(1);
    setCropPosition({ x: 0, y: 0 });
    dragRef.current = null;
  };

  const handlePhotoSelect = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setPhotoError("");
    setPhotoMessage("");

    const allowedTypes = ["image/jpeg", "image/png"];

    if (!allowedTypes.includes(file.type)) {
      setPhotoError("Please select a JPG, JPEG or PNG image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("Photo size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    const temporaryUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      if (!image.naturalWidth || !image.naturalHeight) {
        URL.revokeObjectURL(temporaryUrl);
        setPhotoError("Unable to read this image.");
        return;
      }

      setCropImage({
        file,
        width: image.naturalWidth,
        height: image.naturalHeight,
      });

      setCropUrl(temporaryUrl);
      setZoom(1);

      const scale = Math.max(
        CROP_SIZE / image.naturalWidth,
        CROP_SIZE / image.naturalHeight
      );

      setCropPosition({
        x: (CROP_SIZE - image.naturalWidth * scale) / 2,
        y: (CROP_SIZE - image.naturalHeight * scale) / 2,
      });
    };

    image.onerror = () => {
      URL.revokeObjectURL(temporaryUrl);
      setPhotoError("Unable to open this image. Please try another photo.");
    };

    image.src = temporaryUrl;
    event.target.value = "";
  };

  const handleZoomChange = (value) => {
    if (!cropImage) return;

    const nextZoom = Number(value);
    const nextScale = baseScale * nextZoom;

    const centerPreservedPosition = {
      x:
        CROP_SIZE / 2 -
        (CROP_SIZE / 2 - cropPosition.x) *
          (nextScale / currentScale),
      y:
        CROP_SIZE / 2 -
        (CROP_SIZE / 2 - cropPosition.y) *
          (nextScale / currentScale),
    };

    setZoom(nextZoom);
    setCropPosition(clampPosition(centerPreservedPosition, nextScale));
  };

  const handleCropReset = () => {
    if (!cropImage) return;

    setZoom(1);
    setCropPosition(getCenteredPosition(baseScale));
  };

  const handlePointerDown = (event) => {
    if (!cropImage) return;

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originalX: cropPosition.x,
      originalY: cropPosition.y,
    };
  };

  const handlePointerMove = (event) => {
    if (!dragRef.current || !cropImage) return;

    const deltaX = event.clientX - dragRef.current.startX;
    const deltaY = event.clientY - dragRef.current.startY;

    const nextPosition = {
      x: dragRef.current.originalX + deltaX,
      y: dragRef.current.originalY + deltaY,
    };

    setCropPosition(clampPosition(nextPosition, currentScale));
  };

  const handlePointerUp = (event) => {
    if (dragRef.current?.pointerId === event.pointerId) {
      dragRef.current = null;
    }
  };

  const handleSavePhoto = async () => {
    if (!cropImage || photoLoading) return;

    try {
      setPhotoLoading(true);
      setPhotoError("");
      setPhotoMessage("");

      const image = new Image();
      image.src = cropUrl;

      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = reject;
      });

      const canvas = document.createElement("canvas");
      canvas.width = OUTPUT_SIZE;
      canvas.height = OUTPUT_SIZE;

      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Unable to process the selected photo.");
      }

      const outputScale = OUTPUT_SIZE / CROP_SIZE;

      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);

      context.drawImage(
        image,
        cropPosition.x * outputScale,
        cropPosition.y * outputScale,
        cropImage.width * currentScale * outputScale,
        cropImage.height * currentScale * outputScale
      );

      const blob = await new Promise((resolve) => {
        canvas.toBlob(resolve, "image/jpeg", 0.92);
      });

      if (!blob) {
        throw new Error("Unable to create the cropped photo.");
      }

      const formData = new FormData();
      formData.append("file", blob, "employee-profile.jpg");

      await api.post(
        "/employee/dashboard/profile/photo",
        formData
      );

      closeCropEditor();
      await fetchProfile();

      setPhotoMessage("Profile photo updated successfully.");
    } catch (err) {
      const data = err.response?.data;

      setPhotoError(
        typeof data === "string"
          ? data
          : data?.message ||
              err.message ||
              "Unable to save profile photo."
      );
    } finally {
      setPhotoLoading(false);
    }
  };

  const handleLogout = () => {
    closeCropEditor();
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("userRole");
    navigate("/login");
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatSalary = (salary) => {
    if (salary === null || salary === undefined) return "Not updated";

    return Number(salary).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });
  };

  const renderProfileDetails = () => (
    <div className="employee-profile-grid">
      <div className="employee-detail-card">
        <span>Employee Code</span>
        <strong>{profile.employeeCode || "—"}</strong>
      </div>

      <div className="employee-detail-card">
        <span>Full Name</span>
        <strong>{profile.name || "—"}</strong>
      </div>

      <div className="employee-detail-card">
        <span>Email Address</span>
        <strong>{profile.email || "—"}</strong>
      </div>

      <div className="employee-detail-card">
        <span>Phone Number</span>
        <strong>{profile.phone || "—"}</strong>
      </div>

      <div className="employee-detail-card">
        <span>Department</span>
        <strong>{profile.department || "—"}</strong>
      </div>

      <div className="employee-detail-card">
        <span>Designation</span>
        <strong>{profile.designation || "—"}</strong>
      </div>

      <div className="employee-detail-card">
        <span>Date of Joining</span>
        <strong>{formatDate(profile.dateOfJoining)}</strong>
      </div>

      <div className="employee-detail-card">
        <span>Account Status</span>
        <strong className="employee-status-active">
          {profile.status || "—"}
        </strong>
      </div>
    </div>
  );

  const renderContent = () => {
    if (loading) {
      return (
        <div className="employee-loading">
          Loading your dashboard...
        </div>
      );
    }

    if (error) {
      return (
        <div className="employee-error">
          <p>{typeof error === "string" ? error : "Something went wrong."}</p>
          <button onClick={fetchProfile}>Try Again</button>
        </div>
      );
    }

    if (!profile) return null;

    if (activeSection === "My Attendance") {
      return <EmployeeAttendance />;
    }

    // ------------------------------------------------
    // LEAVE MANAGEMENT INTEGRATION
    // ------------------------------------------------

    if (activeSection === "Apply for Leave") {
      return <EmployeeLeaves view="apply" />;
    }

    if (activeSection === "Leave History") {
      return <EmployeeLeaves view="history" />;
    }

    // ------------------------------------------------
    // OVERVIEW
    // ------------------------------------------------

    if (activeSection === "Overview") {
      return (
        <>
          <div className="employee-welcome-card">
            <div>
              <p>Welcome back,</p>
              <h2>{profile.name}!</h2>
              <span>
                Here's your employee dashboard and latest information.
              </span>
            </div>

            <div className="employee-welcome-icon">
              <UserRound size={38} />
            </div>
          </div>

          <div className="employee-summary-grid">
            <div className="employee-summary-card">
              <div className="employee-summary-icon blue">
                <UserRound />
              </div>
              <div>
                <span>Employee Code</span>
                <h3>{profile.employeeCode || "—"}</h3>
              </div>
            </div>

            <div className="employee-summary-card">
              <div className="employee-summary-icon purple">
                <BriefcaseBusiness />
              </div>
              <div>
                <span>Designation</span>
                <h3>{profile.designation || "—"}</h3>
              </div>
            </div>

            <div className="employee-summary-card">
              <div className="employee-summary-icon green">
                <Building2 />
              </div>
              <div>
                <span>Department</span>
                <h3>{profile.department || "—"}</h3>
              </div>
            </div>

            <div className="employee-summary-card">
              <div className="employee-summary-icon orange">
                <IndianRupee />
              </div>
              <div>
                <span>Current Salary</span>
                <h3>{formatSalary(profile.salary)}</h3>
              </div>
            </div>
          </div>

          <div className="employee-content-card">
            <div className="employee-section-heading">
              <h3>My Information</h3>
              <button onClick={() => setActiveSection("My Profile")}>
                View Profile
              </button>
            </div>

            {renderProfileDetails()}
          </div>
        </>
      );
    }

    // ------------------------------------------------
    // MY PROFILE
    // ------------------------------------------------

    if (activeSection === "My Profile") {
      return (
        <div className="employee-content-card">
          <div className="employee-section-heading">
            <h3>My Profile</h3>
          </div>

          <div className="employee-profile-header">
            <div className="employee-profile-photo-wrapper">
              {profilePhoto ? (
                <img src={profilePhoto} alt="Employee" />
              ) : (
                <div className="employee-profile-placeholder">
                  <UserCircle size={54} />
                </div>
              )}
            </div>

            <div className="employee-profile-heading-info">
              <h2>{profile.name}</h2>
              <p>{profile.designation || "Employee"}</p>
              <span>{profile.employeeCode}</span>

              <input
                type="file"
                accept="image/jpeg,image/png"
                ref={photoInputRef}
                onChange={handlePhotoSelect}
                hidden
              />

              <button
                className="employee-photo-button"
                onClick={() => photoInputRef.current?.click()}
                disabled={photoLoading}
              >
                <Camera size={17} />
                Change Photo
              </button>

              <small className="employee-photo-hint">
                JPG or PNG, maximum 5 MB
              </small>

              {photoError && (
                <p className="employee-photo-error">{photoError}</p>
              )}

              {photoMessage && (
                <p className="employee-photo-success">{photoMessage}</p>
              )}
            </div>
          </div>

          {renderProfileDetails()}
        </div>
      );
    }

    // ------------------------------------------------
    // MY SALARY
    // ------------------------------------------------

    if (activeSection === "My Salary") {
      return (
        <div className="employee-content-card">
          <div className="employee-section-heading">
            <h3>My Salary</h3>
          </div>

          <div className="employee-salary-card">
            <div className="employee-salary-icon">
              <IndianRupee size={28} />
            </div>
            <span>Current Salary</span>
            <h2>{formatSalary(profile.salary)}</h2>
            <p>
              This amount reflects your latest salary record maintained by HR.
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="employee-content-card employee-coming-soon">
        <div className="employee-coming-icon">
          <CalendarDays size={34} />
        </div>
        <h3>{activeSection}</h3>
        <p>
          This section will be connected to the backend in the next steps.
        </p>
      </div>
    );
  };

  return (
    <div className="employee-dashboard">
      {sidebarOpen && (
        <div
          className="employee-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`employee-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="employee-sidebar-brand">
          <div className="employee-brand-icon">H</div>
          <div>
            <h2>HR Portal</h2>
            <span>Employee Workspace</span>
          </div>

          <button
            className="employee-mobile-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={21} />
          </button>
        </div>

        <div className="employee-sidebar-label">MENU</div>

        <nav className="employee-sidebar-menu">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={activeSection === item.name ? "active" : ""}
                onClick={() => {
                  setActiveSection(item.name);
                  setSidebarOpen(false);
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <button className="employee-logout-button" onClick={handleLogout}>
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </aside>

      <main className="employee-main">
        <header className="employee-topbar">
          <div className="employee-topbar-left">
            <button
              className="employee-mobile-menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={23} />
            </button>

            <div>
              <h2>{activeSection}</h2>
              <p>HR Portal / {activeSection}</p>
            </div>
          </div>

          <div className="employee-topbar-profile">
            <div className="employee-topbar-avatar">
              {profilePhoto ? (
                <img src={profilePhoto} alt="Profile" />
              ) : (
                <UserCircle size={30} />
              )}
            </div>

            <div>
              <strong>{profile?.name || "Employee"}</strong>
              <span>Employee</span>
            </div>
          </div>
        </header>

        <section className="employee-page-content">
          {renderContent()}
        </section>
      </main>

      {cropImage && (
        <div className="employee-crop-overlay">
          <div className="employee-crop-modal">
            <div className="employee-crop-header">
              <div>
                <h2>Adjust Profile Photo</h2>
                <p>Drag the photo to position your face.</p>
              </div>

              <button
                className="employee-crop-close"
                onClick={closeCropEditor}
                disabled={photoLoading}
                aria-label="Close crop editor"
              >
                <X size={21} />
              </button>
            </div>

            <p className="employee-crop-instruction">
              The circular area is how your profile photo will appear.
            </p>

            <div
              className="employee-crop-viewport"
              ref={cropViewportRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{ touchAction: "none" }}
            >
              <img
                src={cropUrl}
                alt="Crop preview"
                draggable="false"
                style={{
                  position: "absolute",
                  width: cropImage.width * currentScale,
                  height: cropImage.height * currentScale,
                  left: cropPosition.x,
                  top: cropPosition.y,
                  maxWidth: "none",
                  pointerEvents: "none",
                  userSelect: "none",
                }}
              />
            </div>

            <p className="employee-crop-help">
              Drag to adjust the photo inside the circle.
            </p>

            <div className="employee-zoom-control">
              <ZoomOut size={19} />

              <input
                type="range"
                min="1"
                max="3"
                step="0.05"
                value={zoom}
                onChange={(event) => handleZoomChange(event.target.value)}
                disabled={photoLoading}
              />

              <ZoomIn size={19} />

              <span>{zoom.toFixed(2)}x</span>
            </div>

            <div className="employee-crop-actions">
              <button
                className="employee-crop-reset"
                onClick={handleCropReset}
                disabled={photoLoading}
              >
                <RotateCcw size={16} />
                Reset
              </button>

              <div className="employee-crop-right-actions">
                <button
                  className="employee-crop-cancel"
                  onClick={closeCropEditor}
                  disabled={photoLoading}
                >
                  Cancel
                </button>

                <button
                  className="employee-crop-save"
                  onClick={handleSavePhoto}
                  disabled={photoLoading}
                >
                  <Check size={17} />
                  {photoLoading ? "Saving..." : "Save Photo"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmployeeDashboard;
