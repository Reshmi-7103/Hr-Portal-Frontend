
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  UserRound,
  Users,
  BriefcaseBusiness,
  CalendarDays,
  ClipboardList,
  LogOut,
  Camera,
  Menu,
  X,
  Mail,
  Phone,
  Calendar,
  UserCircle,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Check,
  ClipboardCheck,
} from "lucide-react";

import api from "../services/api";
import Employees from "./Employees";
import Jobs from "./Jobs";
import "./HRDashboard.css";
import Applications from "./Applications";
import HRAttendance from "./HRAttendance";
import HRLeaves from "./HRLeaves";

const CROP_SIZE = 320;
const OUTPUT_SIZE = 512;

function HRDashboard() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeSection, setActiveSection] = useState("Overview");
  const [error, setError] = useState("");

  const [cropImage, setCropImage] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [cropPosition, setCropPosition] = useState({ x: 0, y: 0 });

  const imageRef = useRef(null);
  const photoUrlRef = useRef(null);
  const cropUrlRef = useRef(null);
  const dragRef = useRef(null);

  const updatePhoto = (newPhoto) => {
    if (photoUrlRef.current) {
      URL.revokeObjectURL(photoUrlRef.current);
    }

    photoUrlRef.current = newPhoto;
    setPhoto(newPhoto);
  };

  const getPhotoApiPath = (photoUrl) => {
    if (!photoUrl) return "";

    if (photoUrl.startsWith("/api/")) {
      return photoUrl.substring(4);
    }

    return photoUrl;
  };

  const fetchProfilePhoto = async (photoUrl) => {
    try {
      const response = await api.get(getPhotoApiPath(photoUrl), {
        responseType: "blob",
        params: { t: Date.now() },
      });

      const imageUrl = URL.createObjectURL(response.data);
      updatePhoto(imageUrl);
    } catch (err) {
      console.error("Unable to load profile photo:", err);
      updatePhoto(null);
    }
  };

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/hr/dashboard/profile");
      setProfile(response.data);

      if (response.data.profilePhotoUrl) {
        await fetchProfilePhoto(response.data.profilePhotoUrl);
      } else {
        updatePhoto(null);
      }
    } catch (err) {
      console.error("Profile loading error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load your profile. Please login again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();

    return () => {
      if (photoUrlRef.current) {
        URL.revokeObjectURL(photoUrlRef.current);
        photoUrlRef.current = null;
      }

      if (cropUrlRef.current) {
        URL.revokeObjectURL(cropUrlRef.current);
        cropUrlRef.current = null;
      }
    };
  }, []);

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png"].includes(file.type)) {
      alert("Please select a JPG or PNG image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Photo size must not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    if (cropUrlRef.current) {
      URL.revokeObjectURL(cropUrlRef.current);
    }

    const previewUrl = URL.createObjectURL(file);
    cropUrlRef.current = previewUrl;

    const image = new Image();

    image.onload = () => {
      imageRef.current = image;

      const baseScale = Math.max(
        CROP_SIZE / image.naturalWidth,
        CROP_SIZE / image.naturalHeight
      );

      const renderedWidth = image.naturalWidth * baseScale;
      const renderedHeight = image.naturalHeight * baseScale;

      setZoom(1);
      setCropPosition({
        x: (CROP_SIZE - renderedWidth) / 2,
        y: (CROP_SIZE - renderedHeight) / 2,
      });

      setCropImage({
        url: previewUrl,
        width: image.naturalWidth,
        height: image.naturalHeight,
        baseScale,
      });
    };

    image.onerror = () => {
      alert("Unable to open this image. Please select another photo.");
      URL.revokeObjectURL(previewUrl);
      cropUrlRef.current = null;
    };

    image.src = previewUrl;
    event.target.value = "";
  };

  const handleZoomChange = (nextZoom) => {
    const safeZoom = Math.min(3, Math.max(1, Number(nextZoom)));
    const factor = safeZoom / zoom;
    const center = CROP_SIZE / 2;

    setCropPosition((previous) => ({
      x: center - (center - previous.x) * factor,
      y: center - (center - previous.y) * factor,
    }));

    setZoom(safeZoom);
  };

  const handlePointerDown = (event) => {
    event.currentTarget.setPointerCapture(event.pointerId);

    dragRef.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      imageX: cropPosition.x,
      imageY: cropPosition.y,
    };
  };

  const handlePointerMove = (event) => {
    if (!dragRef.current) return;

    const deltaX = event.clientX - dragRef.current.pointerX;
    const deltaY = event.clientY - dragRef.current.pointerY;

    setCropPosition({
      x: dragRef.current.imageX + deltaX,
      y: dragRef.current.imageY + deltaY,
    });
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const resetCrop = () => {
    if (!cropImage) return;

    const renderedWidth = cropImage.width * cropImage.baseScale;
    const renderedHeight = cropImage.height * cropImage.baseScale;

    setZoom(1);
    setCropPosition({
      x: (CROP_SIZE - renderedWidth) / 2,
      y: (CROP_SIZE - renderedHeight) / 2,
    });
  };

  const saveCroppedPhoto = async () => {
    if (!imageRef.current || !cropImage) return;

    try {
      setUploading(true);

      const canvas = document.createElement("canvas");
      canvas.width = OUTPUT_SIZE;
      canvas.height = OUTPUT_SIZE;

      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Unable to process this image.");
      }

      const outputScale = OUTPUT_SIZE / CROP_SIZE;

      const renderedWidth =
        cropImage.width * cropImage.baseScale * zoom;

      const renderedHeight =
        cropImage.height * cropImage.baseScale * zoom;

      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);

      context.drawImage(
        imageRef.current,
        cropPosition.x * outputScale,
        cropPosition.y * outputScale,
        renderedWidth * outputScale,
        renderedHeight * outputScale
      );

      const croppedBlob = await new Promise((resolve, reject) => {
        canvas.toBlob(
          (blob) => {
            if (blob) resolve(blob);
            else reject(new Error("Unable to crop this photo."));
          },
          "image/jpeg",
          0.92
        );
      });

      const formData = new FormData();
      formData.append("file", croppedBlob, "hr-profile.jpg");

      await api.post("/hr/dashboard/profile/photo", formData);

      setCropImage(null);
      imageRef.current = null;

      if (cropUrlRef.current) {
        URL.revokeObjectURL(cropUrlRef.current);
        cropUrlRef.current = null;
      }

      await fetchProfile();

      alert("Your profile photo has been updated successfully.");
    } catch (err) {
      console.error("Photo save error:", err);

      alert(
        err.response?.data?.message ||
        err.message ||
        "Unable to save profile photo."
      );
    } finally {
      setUploading(false);
    }
  };

  const cancelCrop = () => {
    setCropImage(null);
    imageRef.current = null;

    if (cropUrlRef.current) {
      URL.revokeObjectURL(cropUrlRef.current);
      cropUrlRef.current = null;
    }
  };

  const handleLogout = () => {
    if (photoUrlRef.current) {
      URL.revokeObjectURL(photoUrlRef.current);
      photoUrlRef.current = null;
    }

    if (cropUrlRef.current) {
      URL.revokeObjectURL(cropUrlRef.current);
      cropUrlRef.current = null;
    }

    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    localStorage.removeItem("user");

    navigate("/login");
  };

  if (loading) {
    return (
      <div className="hr-loading">
        <div className="hr-loader"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="hr-error">
        <h2>Unable to load dashboard</h2>
        <p>{error}</p>
        <button onClick={handleLogout}>Back to Login</button>
      </div>
    );
  }

  const menuItems = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "My Profile", icon: UserRound },
    { name: "Employees", icon: Users },
    { name: "Jobs", icon: BriefcaseBusiness },
    { name: "Applications", icon: ClipboardList },
    { name: "Attendance", icon: CalendarDays },
    { name: "Leave Management", icon: ClipboardCheck },
  ];

  const initials = profile?.name
    ?.split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const avatarImageStyle = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    borderRadius: "50%",
    display: "block",
  };

  const renderedCropWidth = cropImage
    ? cropImage.width * cropImage.baseScale * zoom
    : 0;

  const renderedCropHeight = cropImage
    ? cropImage.height * cropImage.baseScale * zoom
    : 0;

  return (
    <div className="hr-dashboard">
      <aside className={`hr-sidebar ${sidebarOpen ? "" : "collapsed"}`}>
        <div className="hr-brand">
          <div className="hr-brand-icon">H</div>
          {sidebarOpen && <span>HR Portal</span>}
        </div>

        <div className="hr-menu-heading">
          {sidebarOpen && "MAIN MENU"}
        </div>

        <nav className="hr-navigation">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`hr-nav-item ${
                  activeSection === item.name ? "active" : ""
                }`}
                onClick={() => setActiveSection(item.name)}
                title={!sidebarOpen ? item.name : ""}
              >
                <Icon size={19} />
                {sidebarOpen && <span>{item.name}</span>}
              </button>
            );
          })}
        </nav>

        <button className="hr-logout" onClick={handleLogout}>
          <LogOut size={19} />
          {sidebarOpen && <span>Logout</span>}
        </button>
      </aside>

      <main className="hr-main">
        <header className="hr-topbar">
          <div className="hr-topbar-left">
            <button
              className="hr-menu-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? <X size={21} /> : <Menu size={21} />}
            </button>

            <div>
              <h2>{activeSection}</h2>
              <p>Welcome to your HR workspace</p>
            </div>
          </div>

          <div className="hr-topbar-profile">
            <div className="hr-topbar-user">
              <strong>{profile?.name}</strong>
              <span>HR Manager</span>
            </div>

            <div className="hr-avatar">
              {photo ? (
                <img src={photo} alt="HR Profile" style={avatarImageStyle} />
              ) : (
                <span>{initials || "HR"}</span>
              )}
            </div>
          </div>
        </header>

        <div className="hr-content">
          {activeSection === "Overview" && (
            <>
              <div className="hr-welcome">
                <div>
                  <h1>Hello, {profile?.name?.split(" ")[0]}!</h1>
                  <p>Here's your HR workspace overview.</p>
                </div>

                <span className="hr-status">{profile?.status}</span>
              </div>

              <div className="hr-overview-grid">
                <div className="hr-overview-card">
                  <div className="hr-overview-icon blue">
                    <Users size={23} />
                  </div>
                  <div>
                    <h3>Employees</h3>
                    <p>Manage employee records</p>
                  </div>
                </div>

                <div className="hr-overview-card">
                  <div className="hr-overview-icon purple">
                    <BriefcaseBusiness size={23} />
                  </div>
                  <div>
                    <h3>Jobs</h3>
                    <p>Manage job openings</p>
                  </div>
                </div>

                <div className="hr-overview-card">
                  <div className="hr-overview-icon orange">
                    <ClipboardList size={23} />
                  </div>
                  <div>
                    <h3>Applications</h3>
                    <p>Review candidate applications</p>
                  </div>
                </div>

                <div className="hr-overview-card">
                  <div className="hr-overview-icon green">
                    <CalendarDays size={23} />
                  </div>
                  <div>
                    <h3>Attendance</h3>
                    <p>Monitor attendance records</p>
                  </div>
                </div>

                <div
                  className="hr-overview-card"
                  onClick={() => setActiveSection("Leave Management")}
                  style={{ cursor: "pointer" }}
                >
                  <div className="hr-overview-icon blue">
                    <ClipboardCheck size={23} />
                  </div>
                  <div>
                    <h3>Leave Management</h3>
                    <p>Review and manage employee leaves</p>
                  </div>
                </div>
              </div>

              <section className="hr-profile-preview">
                <div className="hr-section-heading">
                  <div>
                    <h2>My Profile</h2>
                    <p>Your registered account information</p>
                  </div>

                  <button onClick={() => setActiveSection("My Profile")}>
                    View Profile
                  </button>
                </div>

                <div className="hr-profile-summary">
                  <div className="hr-profile-photo">
                    {photo ? (
                      <img src={photo} alt="Profile" style={avatarImageStyle} />
                    ) : (
                      <span>{initials || "HR"}</span>
                    )}
                  </div>

                  <div>
                    <h3>{profile?.name}</h3>
                    <p>{profile?.email}</p>
                    <span className="hr-profile-role">HR Manager</span>
                  </div>
                </div>
              </section>
            </>
          )}

          {activeSection === "My Profile" && (
            <section className="hr-profile-page">
              <div className="hr-section-heading">
                <div>
                  <h2>Personal Profile</h2>
                  <p>View and manage your registered details.</p>
                </div>
              </div>

              <div className="hr-profile-card">
                <div className="hr-profile-card-header">
                  <div className="hr-large-avatar">
                    {photo ? (
                      <img src={photo} alt="HR Profile" style={avatarImageStyle} />
                    ) : (
                      <span>{initials || "HR"}</span>
                    )}
                  </div>

                  <div className="hr-photo-actions">
                    <h2>{profile?.name}</h2>
                    <p>HR Manager</p>

                    <label className="hr-upload-button">
                      <Camera size={17} />
                      Change Photo
                      <input
                        type="file"
                        accept="image/jpeg,image/png"
                        onChange={handlePhotoChange}
                        disabled={uploading}
                        hidden
                      />
                    </label>

                    <small>JPG or PNG, maximum 5 MB</small>
                  </div>
                </div>

                <div className="hr-details-grid">
                  <div className="hr-detail-item">
                    <Mail size={19} />
                    <div>
                      <span>Email Address</span>
                      <strong>{profile?.email || "—"}</strong>
                    </div>
                  </div>

                  <div className="hr-detail-item">
                    <Phone size={19} />
                    <div>
                      <span>Phone Number</span>
                      <strong>{profile?.phone || "—"}</strong>
                    </div>
                  </div>

                  <div className="hr-detail-item">
                    <Calendar size={19} />
                    <div>
                      <span>Date of Birth</span>
                      <strong>{profile?.dateOfBirth || "—"}</strong>
                    </div>
                  </div>

                  <div className="hr-detail-item">
                    <CalendarDays size={19} />
                    <div>
                      <span>Date of Joining</span>
                      <strong>{profile?.dateOfJoining || "—"}</strong>
                    </div>
                  </div>

                  <div className="hr-detail-item">
                    <UserCircle size={19} />
                    <div>
                      <span>Account Status</span>
                      <strong>{profile?.status || "—"}</strong>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {activeSection === "Employees" && <Employees />}

          {activeSection === "Jobs" && <Jobs />}

          {activeSection === "Applications" && <Applications />}

          {activeSection === "Attendance" && <HRAttendance />}

          {activeSection === "Leave Management" && <HRLeaves />}
        </div>
      </main>

      {cropImage && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(15, 23, 42, 0.72)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: 460,
              background: "#ffffff",
              borderRadius: 18,
              padding: 24,
              boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
              color: "#172554",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <div>
                <h2 style={{ margin: 0, fontSize: 21 }}>
                  Adjust Profile Photo
                </h2>
                <p style={{ margin: "6px 0 0", color: "#64748b", fontSize: 13 }}>
                  Drag the photo to position your face.
                </p>
              </div>

              <button
                type="button"
                onClick={cancelCrop}
                disabled={uploading}
                style={{
                  border: 0,
                  background: "#f1f5f9",
                  borderRadius: 50,
                  width: 36,
                  height: 36,
                  cursor: "pointer",
                }}
              >
                <X size={19} />
              </button>
            </div>

            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{
                width: CROP_SIZE,
                height: CROP_SIZE,
                maxWidth: "100%",
                aspectRatio: "1 / 1",
                margin: "22px auto",
                position: "relative",
                overflow: "hidden",
                borderRadius: "50%",
                background: "#e2e8f0",
                cursor: "grab",
                touchAction: "none",
                border: "3px solid #2563eb",
              }}
            >
              <img
                src={cropImage.url}
                alt="Crop preview"
                draggable="false"
                style={{
                  position: "absolute",
                  maxWidth: "none",
                  width: renderedCropWidth,
                  height: renderedCropHeight,
                  left: cropPosition.x,
                  top: cropPosition.y,
                  pointerEvents: "none",
                  userSelect: "none",
                }}
              />
            </div>

            <p
              style={{
                textAlign: "center",
                fontSize: 12,
                color: "#64748b",
                marginTop: -8,
              }}
            >
              The circular area is how your profile photo will appear.
            </p>

            <div style={{ marginTop: 20 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 10,
                }}
              >
                <span style={{ display: "flex", gap: 7, alignItems: "center", fontSize: 14 }}>
                  <ZoomOut size={17} />
                  Zoom
                </span>

                <strong style={{ fontSize: 13 }}>
                  {Math.round(zoom * 100)}%
                </strong>

                <ZoomIn size={17} />
              </div>

              <input
                type="range"
                min="1"
                max="3"
                step="0.05"
                value={zoom}
                onChange={(event) => handleZoomChange(event.target.value)}
                style={{
                  width: "100%",
                  accentColor: "#2563eb",
                  cursor: "pointer",
                }}
              />
            </div>

            <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
              <button
                type="button"
                onClick={resetCrop}
                disabled={uploading}
                style={{
                  flex: 1,
                  padding: "12px 10px",
                  border: "1px solid #cbd5e1",
                  background: "#ffffff",
                  color: "#334155",
                  borderRadius: 9,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 7,
                }}
              >
                <RotateCcw size={16} />
                Reset
              </button>

              <button
                type="button"
                onClick={saveCroppedPhoto}
                disabled={uploading}
                style={{
                  flex: 1.4,
                  padding: "12px 10px",
                  border: 0,
                  background: uploading ? "#94a3b8" : "#2563eb",
                  color: "#ffffff",
                  borderRadius: 9,
                  cursor: uploading ? "not-allowed" : "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 7,
                }}
              >
                <Check size={17} />
                {uploading ? "Saving..." : "Save Photo"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default HRDashboard;
