
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  UserRound,
  BriefcaseBusiness,
  FileText,
  ClipboardList,
  LogOut,
  Search,
  Upload,
  Download,
  Trash2,
  Camera,
  MapPin,
  Building2,
  GraduationCap,
  CalendarDays,
  IndianRupee,
  CheckCircle,
  Clock,
  XCircle,
  Menu,
  X,
  RefreshCw,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Pencil,
  Save,
} from "lucide-react";
import api from "../services/api";
import "./CandidateDashboard.css";

function CandidateDashboard() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [profile, setProfile] = useState(null);
  const [profilePhoto, setProfilePhoto] = useState("");

  // Profile editing states
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const [profileForm, setProfileForm] = useState({
    fullName: "",
    phone: "",
    dateOfBirth: "",
    address: "",
    city: "",
    highestQualification: "",
    collegeName: "",
    passingYear: "",
    skills: "",
    experienceLevel: "",
  });

  // Crop editor states
  const [cropImage, setCropImage] = useState("");
  const [cropZoom, setCropZoom] = useState(1);
  const [cropPosition, setCropPosition] = useState({ x: 0, y: 0 });
  const [savingCrop, setSavingCrop] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const cropCanvasRef = useRef(null);
  const cropImageRef = useRef(null);

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [resumes, setResumes] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [searchKeyword, setSearchKeyword] = useState("");
  const [selectedResume, setSelectedResume] = useState({});
  const [applyingJobId, setApplyingJobId] = useState(null);

  const [resumeFile, setResumeFile] = useState(null);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Resume deletion states
  const [deletingResumeId, setDeletingResumeId] = useState(null);
  const [resumeToDelete, setResumeToDelete] = useState(null);

  const menuItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "profile", label: "My Profile", icon: UserRound },
    { id: "jobs", label: "Find Jobs", icon: BriefcaseBusiness },
    { id: "applications", label: "My Applications", icon: ClipboardList },
    { id: "resumes", label: "My Resume", icon: FileText },
  ];

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    if (!profile?.profilePhotoUrl) {
      setProfilePhoto("");
      return;
    }

    let imageUrl;

    const loadPhoto = async () => {
      try {
        const photoPath = profile.profilePhotoUrl.replace(/^\/api/, "");

        const response = await api.get(photoPath, {
          responseType: "blob",
        });

        imageUrl = URL.createObjectURL(response.data);
        setProfilePhoto(imageUrl);
      } catch (err) {
        console.error("Unable to load profile photo:", err);
        setProfilePhoto("");
      }
    };

    loadPhoto();

    return () => {
      if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
      }
    };
  }, [profile?.profilePhotoUrl]);

  // Draw crop preview
  useEffect(() => {
    const canvas = cropCanvasRef.current;
    const image = cropImageRef.current;

    if (!canvas || !image) return;

    const context = canvas.getContext("2d");
    const size = 320;

    canvas.width = size;
    canvas.height = size;

    context.clearRect(0, 0, size, size);

    const scale =
      Math.max(size / image.naturalWidth, size / image.naturalHeight) *
      cropZoom;

    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;

    const x = (size - width) / 2 + cropPosition.x;
    const y = (size - height) / 2 + cropPosition.y;

    context.save();
    context.beginPath();
    context.rect(0, 0, size, size);
    context.clip();
    context.drawImage(image, x, y, width, height);
    context.restore();
  }, [cropImage, cropZoom, cropPosition]);

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const [
        profileResponse,
        jobsResponse,
        applicationsResponse,
        resumesResponse,
      ] = await Promise.all([
        api.get("/candidates/dashboard/profile"),
        api.get("/jobs"),
        api.get("/candidates/applications/my-applications"),
        api.get("/candidates/resumes/"),
      ]);

      setProfile(profileResponse.data);
      setJobs(Array.isArray(jobsResponse.data) ? jobsResponse.data : []);
      setApplications(
        Array.isArray(applicationsResponse.data)
          ? applicationsResponse.data
          : []
      );
      setResumes(
        Array.isArray(resumesResponse.data) ? resumesResponse.data : []
      );
    } catch (err) {
      console.error("Dashboard loading error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Unable to load dashboard data. Please refresh the page."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleNavigation = (tab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
    setError("");
    setSuccess("");

    if (tab !== "profile") {
      setIsEditingProfile(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // Start editing candidate profile
  const handleEditProfile = () => {
    setProfileForm({
      fullName: profile?.fullName || "",
      phone: profile?.phone || "",
      dateOfBirth: profile?.dateOfBirth || "",
      address: profile?.address || "",
      city: profile?.city || "",
      highestQualification: profile?.highestQualification || "",
      collegeName: profile?.collegeName || "",
      passingYear: profile?.passingYear ?? "",
      skills: profile?.skills || "",
      experienceLevel: profile?.experienceLevel || "",
    });

    setIsEditingProfile(true);
    setError("");
    setSuccess("");
  };

  // Handle profile form input changes
  const handleProfileFormChange = (event) => {
    const { name, value } = event.target;

    setProfileForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Cancel profile editing
  const handleCancelProfileEdit = () => {
    setIsEditingProfile(false);
    setError("");
    setSuccess("");
  };

  // Save updated candidate profile
  const handleProfileSave = async (event) => {
    event.preventDefault();

    if (!profileForm.fullName.trim()) {
      setError("Full name is required.");
      return;
    }

    if (!/^\d{10}$/.test(profileForm.phone.trim())) {
      setError("Phone number must contain exactly 10 digits.");
      return;
    }

    if (
      profileForm.dateOfBirth &&
      profileForm.dateOfBirth >= new Date().toISOString().split("T")[0]
    ) {
      setError("Date of birth must be in the past.");
      return;
    }

    const passingYear =
      profileForm.passingYear === ""
        ? null
        : Number(profileForm.passingYear);

    if (
      passingYear !== null &&
      (!Number.isInteger(passingYear) ||
        passingYear < 1950 ||
        passingYear > new Date().getFullYear() + 5)
    ) {
      setError("Please enter a valid passing year.");
      return;
    }

    const payload = {
      ...profileForm,
      fullName: profileForm.fullName.trim(),
      phone: profileForm.phone.trim(),
      dateOfBirth: profileForm.dateOfBirth || null,
      passingYear,
    };

    setSavingProfile(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.put(
        "/candidates/dashboard/profile",
        payload
      );

      setProfile(response.data);
      setIsEditingProfile(false);
      setSuccess("Your profile has been updated successfully.");
    } catch (err) {
      console.error("Profile update error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Unable to update profile. Please try again."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  // Select photo and open crop editor
  const handlePhotoUpload = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/jpg"].includes(file.type)) {
      setError("Please select a JPG or PNG image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Profile photo must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    const imageUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      cropImageRef.current = image;
      setCropImage(imageUrl);
      setCropZoom(1);
      setCropPosition({ x: 0, y: 0 });
      setError("");
      event.target.value = "";
    };

    image.onerror = () => {
      URL.revokeObjectURL(imageUrl);
      setError("Unable to open this image. Please try another photo.");
      event.target.value = "";
    };

    image.src = imageUrl;
  };

  const closeCropEditor = () => {
    if (cropImage) {
      URL.revokeObjectURL(cropImage);
    }

    setCropImage("");
    cropImageRef.current = null;
    setCropZoom(1);
    setCropPosition({ x: 0, y: 0 });
    setIsDragging(false);
  };

  const resetCrop = () => {
    setCropZoom(1);
    setCropPosition({ x: 0, y: 0 });
  };

  const handleCropMouseDown = (event) => {
    event.preventDefault();
    setIsDragging(true);

    setDragStart({
      x: event.clientX - cropPosition.x,
      y: event.clientY - cropPosition.y,
    });
  };

  const handleCropMouseMove = (event) => {
    if (!isDragging) return;

    setCropPosition({
      x: event.clientX - dragStart.x,
      y: event.clientY - dragStart.y,
    });
  };

  const handleCropMouseUp = () => {
    setIsDragging(false);
  };

  const handleCropTouchStart = (event) => {
    const touch = event.touches[0];

    setIsDragging(true);

    setDragStart({
      x: touch.clientX - cropPosition.x,
      y: touch.clientY - cropPosition.y,
    });
  };

  const handleCropTouchMove = (event) => {
    if (!isDragging) return;

    const touch = event.touches[0];

    setCropPosition({
      x: touch.clientX - dragStart.x,
      y: touch.clientY - dragStart.y,
    });
  };

  const handleCropTouchEnd = () => {
    setIsDragging(false);
  };

  // Export a 512 x 512 cropped JPEG and upload it
  const saveCroppedPhoto = async () => {
    const image = cropImageRef.current;

    if (!image) {
      setError("Please select a photo first.");
      return;
    }

    setSavingCrop(true);
    setUploadingPhoto(true);
    setError("");
    setSuccess("");

    try {
      const outputSize = 512;
      const previewSize = 320;
      const ratio = outputSize / previewSize;

      const canvas = document.createElement("canvas");
      canvas.width = outputSize;
      canvas.height = outputSize;

      const context = canvas.getContext("2d");

      const scale =
        Math.max(
          previewSize / image.naturalWidth,
          previewSize / image.naturalHeight
        ) * cropZoom;

      const width = image.naturalWidth * scale;
      const height = image.naturalHeight * scale;

      const x = (previewSize - width) / 2 + cropPosition.x;
      const y = (previewSize - height) / 2 + cropPosition.y;

      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, outputSize, outputSize);

      context.drawImage(
        image,
        x * ratio,
        y * ratio,
        width * ratio,
        height * ratio
      );

      const blob = await new Promise((resolve) => {
        canvas.toBlob(resolve, "image/jpeg", 0.9);
      });

      if (!blob) {
        throw new Error("Unable to process the cropped photo.");
      }

      const formData = new FormData();
      formData.append("file", blob, "profile-photo.jpg");

      const response = await api.post(
        "/candidates/dashboard/profile/photo",
        formData
      );

      setProfile((previous) => ({
        ...previous,
        profilePhotoUrl: response.data.profilePhotoUrl,
      }));

      closeCropEditor();
      setSuccess("Profile photo updated successfully.");
    } catch (err) {
      console.error("Photo upload error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data ||
          err.message ||
          "Unable to upload profile photo."
      );
    } finally {
      setSavingCrop(false);
      setUploadingPhoto(false);
    }
  };

  const handleResumeUpload = async () => {
    if (!resumeFile) {
      setError("Please select a resume PDF first.");
      return;
    }

    if (resumeFile.type !== "application/pdf") {
      setError("Only PDF resumes are allowed.");
      return;
    }

    const formData = new FormData();
    formData.append("file", resumeFile);

    setUploadingResume(true);
    setError("");
    setSuccess("");

    try {
      await api.post("/candidates/resumes/upload", formData);

      setResumeFile(null);
      await loadResumes();

      setSuccess("Resume uploaded successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Unable to upload resume."
      );
    } finally {
      setUploadingResume(false);
    }
  };

  const loadResumes = async () => {
    try {
      const response = await api.get("/candidates/resumes/");
      setResumes(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Resume loading error:", err);
    }
  };

  const handleResumeDownload = async (resumeId, fileName) => {
    try {
      const response = await api.get(
        `/candidates/resumes/${resumeId}/download`,
        { responseType: "blob" }
      );

      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a");

      link.href = url;
      link.download = fileName || "resume.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch (err) {
      setError("Unable to download resume.");
    }
  };

  // Open custom delete confirmation modal
  const handleResumeDelete = (resumeId, fileName) => {
    setResumeToDelete({
      id: resumeId,
      name: fileName,
    });
  };

  // Confirm and delete resume
  const confirmResumeDelete = async () => {
    if (!resumeToDelete) return;

    const resumeId = resumeToDelete.id;

    setDeletingResumeId(resumeId);
    setError("");
    setSuccess("");

    try {
      await api.delete(`/candidates/resumes/${resumeId}`);

      await loadResumes();

      // Remove deleted resume from job selection
      setSelectedResume((previous) => {
        const updated = { ...previous };

        Object.keys(updated).forEach((jobId) => {
          if (Number(updated[jobId]) === Number(resumeId)) {
            delete updated[jobId];
          }
        });

        return updated;
      });

      setResumeToDelete(null);
      setSuccess("Resume deleted successfully.");
    } catch (err) {
      console.error("Resume deletion error:", err);

      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Unable to delete resume. Please try again."
      );
    } finally {
      setDeletingResumeId(null);
    }
  };

  const handleJobSearch = async () => {
    setError("");

    try {
      if (!searchKeyword.trim()) {
        const response = await api.get("/jobs");
        setJobs(Array.isArray(response.data) ? response.data : []);
        return;
      }

      const response = await api.get("/jobs/search", {
        params: { keyword: searchKeyword.trim() },
      });

      setJobs(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError("Unable to search jobs.");
    }
  };

  const handleApply = async (jobId) => {
    const resumeId = selectedResume[jobId];

    if (!resumeId) {
      setError("Please select a resume before applying.");
      return;
    }

    setApplyingJobId(jobId);
    setError("");
    setSuccess("");

    try {
      await api.post("/candidates/applications/apply", null, {
        params: {
          jobId,
          resumeId,
        },
      });

      setSuccess("Your job application has been submitted successfully.");

      const response = await api.get(
        "/candidates/applications/my-applications"
      );

      setApplications(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data ||
          "Unable to submit application."
      );
    } finally {
      setApplyingJobId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatSalary = (min, max) => {
    if (min == null && max == null) return "Not disclosed";

    const format = (value) =>
      Number(value).toLocaleString("en-IN");

    if (min != null && max != null) {
      return `₹${format(min)} - ₹${format(max)}`;
    }

    return min != null
      ? `From ₹${format(min)}`
      : `Up to ₹${format(max)}`;
  };

  const getStatusIcon = (status) => {
    const value = (status || "").toUpperCase();

    if (value.includes("REJECT")) return <XCircle size={16} />;

    if (value.includes("SELECT") || value.includes("ACCEPT")) {
      return <CheckCircle size={16} />;
    }

    return <Clock size={16} />;
  };

  const getStatusClass = (status) => {
    const value = (status || "").toUpperCase();

    if (value.includes("REJECT")) return "status-rejected";

    if (value.includes("SELECT") || value.includes("ACCEPT")) {
      return "status-success";
    }

    return "status-pending";
  };

  const renderOverview = () => (
    <>
      <div className="candidate-welcome">
        <div>
          <p className="candidate-eyebrow">CANDIDATE DASHBOARD</p>
          <h1>Welcome, {profile?.fullName || "Candidate"}!</h1>
          <p>Track your applications and discover your next opportunity.</p>
        </div>

        <button
          className="candidate-primary-btn"
          onClick={() => handleNavigation("jobs")}
        >
          <Search size={17} /> Explore Jobs
        </button>
      </div>

      <div className="candidate-stats-grid">
        <div className="candidate-stat-card">
          <div className="candidate-stat-icon blue">
            <BriefcaseBusiness size={22} />
          </div>
          <div>
            <span>Total Applications</span>
            <h2>{applications.length}</h2>
          </div>
        </div>

        <div className="candidate-stat-card">
          <div className="candidate-stat-icon orange">
            <Clock size={22} />
          </div>
          <div>
            <span>Pending Applications</span>
            <h2>
              {
                applications.filter((item) =>
                  (item.applicationStatus || "")
                    .toUpperCase()
                    .includes("PENDING")
                ).length
              }
            </h2>
          </div>
        </div>

        <div className="candidate-stat-card">
          <div className="candidate-stat-icon green">
            <CheckCircle size={22} />
          </div>
          <div>
            <span>Selected</span>
            <h2>
              {
                applications.filter((item) => {
                  const status = (item.applicationStatus || "").toUpperCase();
                  return (
                    status.includes("SELECT") ||
                    status.includes("ACCEPT")
                  );
                }).length
              }
            </h2>
          </div>
        </div>

        <div className="candidate-stat-card">
          <div className="candidate-stat-icon purple">
            <FileText size={22} />
          </div>
          <div>
            <span>Uploaded Resumes</span>
            <h2>{resumes.length}</h2>
          </div>
        </div>
      </div>

      <div className="candidate-content-grid">
        <section className="candidate-panel">
          <div className="candidate-panel-heading">
            <h2>Recent Applications</h2>
            <button onClick={() => handleNavigation("applications")}>
              View All
            </button>
          </div>

          {applications.length === 0 ? (
            <div className="candidate-empty">
              <BriefcaseBusiness size={30} />
              <p>You haven't applied for any jobs yet.</p>
            </div>
          ) : (
            <div className="candidate-table-wrap">
              <table className="candidate-table">
                <thead>
                  <tr>
                    <th>Job</th>
                    <th>Applied On</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.slice(0, 5).map((application) => (
                    <tr key={application.applicationId}>
                      <td>
                        <strong>{application.jobTitle}</strong>
                        <small>{application.department}</small>
                      </td>
                      <td>{formatDate(application.appliedAt)}</td>
                      <td>
                        <span
                          className={`candidate-status ${getStatusClass(
                            application.applicationStatus
                          )}`}
                        >
                          {getStatusIcon(application.applicationStatus)}
                          {application.applicationStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="candidate-panel candidate-profile-summary">
          <div className="candidate-panel-heading">
            <h2>Profile Summary</h2>
            <button onClick={() => handleNavigation("profile")}>
              View Profile
            </button>
          </div>

          <div className="candidate-summary-user">
            {profilePhoto ? (
              <img src={profilePhoto} alt="Candidate profile" />
            ) : (
              <div className="candidate-avatar-placeholder">
                <UserRound size={30} />
              </div>
            )}

            <div>
              <h3>{profile?.fullName}</h3>
              <p>{profile?.email}</p>
            </div>
          </div>

          <div className="candidate-summary-row">
            <GraduationCap size={17} />
            <span>
              {profile?.highestQualification || "Qualification not added"}
            </span>
          </div>

          <div className="candidate-summary-row">
            <MapPin size={17} />
            <span>{profile?.city || "City not added"}</span>
          </div>

          <div className="candidate-summary-row">
            <FileText size={17} />
            <span>
              {profile?.experienceLevel || "Experience not added"}
            </span>
          </div>
        </section>
      </div>
    </>
  );

  // Candidate Profile with Edit and View modes
  const renderProfile = () => (
    <section className="candidate-panel candidate-profile-page">
      <div className="candidate-section-heading">
        <div>
          <h1>My Profile</h1>
          <p>
            {isEditingProfile
              ? "Update your personal, educational and professional details."
              : "Your registered account information."}
          </p>
        </div>

        {!isEditingProfile && (
          <button
            type="button"
            className="candidate-primary-btn"
            onClick={handleEditProfile}
          >
            <Pencil size={16} />
            Edit Profile
          </button>
        )}
      </div>

      <div className="candidate-profile-photo-section">
        <div className="candidate-large-avatar">
          {profilePhoto ? (
            <img src={profilePhoto} alt="Candidate profile" />
          ) : (
            <UserRound size={45} />
          )}
        </div>

        <div>
          <h2>{profile?.fullName}</h2>
          <p>{profile?.email}</p>

          <label className="candidate-upload-photo-btn">
            <Camera size={16} />
            {uploadingPhoto ? "Uploading..." : "Change Photo"}
            <input
              type="file"
              accept="image/png,image/jpeg"
              onChange={handlePhotoUpload}
              disabled={uploadingPhoto || savingCrop}
              hidden
            />
          </label>

          <small>JPG or PNG, maximum 5 MB.</small>
        </div>
      </div>

      {isEditingProfile ? (
        <form
          className="candidate-profile-edit-form"
          onSubmit={handleProfileSave}
        >
          <div className="candidate-details-grid">
            <div className="candidate-detail-item">
              <label>Full Name *</label>
              <input
                type="text"
                name="fullName"
                value={profileForm.fullName}
                onChange={handleProfileFormChange}
                required
                maxLength={150}
                placeholder="Enter full name"
              />
            </div>

            <div className="candidate-detail-item">
              <label>Email Address</label>
              <input
                type="email"
                value={profile?.email || ""}
                disabled
                readOnly
              />
            </div>

            <div className="candidate-detail-item">
              <label>Phone Number *</label>
              <input
                type="tel"
                name="phone"
                value={profileForm.phone}
                onChange={handleProfileFormChange}
                required
                maxLength={10}
                pattern="[0-9]{10}"
                placeholder="Enter 10 digit phone number"
              />
            </div>

            <div className="candidate-detail-item">
              <label>Date of Birth</label>
              <input
                type="date"
                name="dateOfBirth"
                value={profileForm.dateOfBirth}
                onChange={handleProfileFormChange}
                max={new Date().toISOString().split("T")[0]}
              />
            </div>

            <div className="candidate-detail-item">
              <label>Address</label>
              <input
                type="text"
                name="address"
                value={profileForm.address}
                onChange={handleProfileFormChange}
                placeholder="Enter address"
              />
            </div>

            <div className="candidate-detail-item">
              <label>City</label>
              <input
                type="text"
                name="city"
                value={profileForm.city}
                onChange={handleProfileFormChange}
                placeholder="Enter city"
              />
            </div>

            <div className="candidate-detail-item">
              <label>Highest Qualification</label>
              <input
                type="text"
                name="highestQualification"
                value={profileForm.highestQualification}
                onChange={handleProfileFormChange}
                placeholder="e.g. BE, BTech, MCA"
              />
            </div>

            <div className="candidate-detail-item">
              <label>College Name</label>
              <input
                type="text"
                name="collegeName"
                value={profileForm.collegeName}
                onChange={handleProfileFormChange}
                placeholder="Enter college name"
              />
            </div>

            <div className="candidate-detail-item">
              <label>Passing Year</label>
              <input
                type="number"
                name="passingYear"
                value={profileForm.passingYear}
                onChange={handleProfileFormChange}
                min="1950"
                max={new Date().getFullYear() + 5}
                placeholder="e.g. 2026"
              />
            </div>

            <div className="candidate-detail-item">
              <label>Skills</label>
              <textarea
                name="skills"
                value={profileForm.skills}
                onChange={handleProfileFormChange}
                placeholder="Java, Spring Boot, React, SQL..."
                rows={3}
              />
            </div>

            <div className="candidate-detail-item">
              <label>Experience Level</label>
              <input
                type="text"
                name="experienceLevel"
                value={profileForm.experienceLevel}
                onChange={handleProfileFormChange}
                placeholder="e.g. Fresher, 1 Year"
              />
            </div>

            <div className="candidate-detail-item">
              <label>Account Status</label>
              <input
                type="text"
                value={profile?.accountStatus || ""}
                disabled
                readOnly
              />
            </div>
          </div>

          <div className="candidate-profile-form-actions">
            <button
              type="button"
              className="candidate-secondary-btn"
              onClick={handleCancelProfileEdit}
              disabled={savingProfile}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="candidate-primary-btn"
              disabled={savingProfile}
            >
              <Save size={16} />
              {savingProfile ? "Saving Changes..." : "Save Changes"}
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="candidate-details-grid">
            {[
              ["Full Name", profile?.fullName],
              ["Email Address", profile?.email],
              ["Phone Number", profile?.phone],
              ["Date of Birth", formatDate(profile?.dateOfBirth)],
              ["Address", profile?.address],
              ["City", profile?.city],
              ["Highest Qualification", profile?.highestQualification],
              ["College Name", profile?.collegeName],
              ["Passing Year", profile?.passingYear],
              ["Skills", profile?.skills],
              ["Experience Level", profile?.experienceLevel],
              ["Account Status", profile?.accountStatus],
              ["Joined On", formatDate(profile?.createdAt)],
            ].map(([label, value]) => (
              <div className="candidate-detail-item" key={label}>
                <span>{label}</span>
                <strong>{value || "Not provided"}</strong>
              </div>
            ))}
          </div>

          <p className="candidate-info-note">
            Your profile details are displayed from your registration record.
          </p>
        </>
      )}
    </section>
  );

  const renderJobs = () => (
    <>
      <div className="candidate-section-heading">
        <div>
          <h1>Find Jobs</h1>
          <p>Explore available opportunities and apply with your resume.</p>
        </div>
      </div>

      <div className="candidate-search-bar">
        <Search size={19} />
        <input
          type="text"
          placeholder="Search by job title, department or keyword..."
          value={searchKeyword}
          onChange={(event) => setSearchKeyword(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") handleJobSearch();
          }}
        />
        <button onClick={handleJobSearch}>Search</button>
      </div>

      <div className="candidate-job-list">
        {jobs.length === 0 ? (
          <div className="candidate-panel candidate-empty">
            <BriefcaseBusiness size={35} />
            <p>No jobs found.</p>
          </div>
        ) : (
          jobs.map((job) => (
            <article className="candidate-job-card" key={job.id}>
              <div className="candidate-job-top">
                <div>
                  <h2>{job.jobTitle}</h2>
                  <div className="candidate-job-meta">
                    <span>
                      <Building2 size={15} /> {job.department}
                    </span>
                    <span>
                      <MapPin size={15} /> {job.location}
                    </span>
                    <span>
                      <IndianRupee size={15} />{" "}
                      {formatSalary(job.minSalary, job.maxSalary)}
                    </span>
                  </div>
                </div>

                <span className="candidate-job-type">
                  {job.employmentType}
                </span>
              </div>

              <p className="candidate-job-description">
                {job.description}
              </p>

              <div className="candidate-job-extra">
                <span>
                  <CalendarDays size={15} />
                  Deadline: {formatDate(job.applicationDeadline)}
                </span>
                <span>
                  Experience: {job.experienceRequired || "Not specified"}
                </span>
                <span>
                  Vacancies: {job.vacancies ?? "Not specified"}
                </span>
              </div>

              {Array.isArray(job.requiredSkills) &&
                job.requiredSkills.length > 0 && (
                  <div className="candidate-skill-list">
                    {job.requiredSkills.map((skill, index) => (
                      <span key={`${skill}-${index}`}>{skill}</span>
                    ))}
                  </div>
                )}

              <div className="candidate-apply-row">
                <select
                  value={selectedResume[job.id] || ""}
                  onChange={(event) =>
                    setSelectedResume((previous) => ({
                      ...previous,
                      [job.id]: event.target.value,
                    }))
                  }
                >
                  <option value="">Select Resume</option>

                  {resumes.map((resume) => (
                    <option
                      key={resume.id}
                      value={resume.id}
                      disabled={resume.active === false}
                    >
                      {resume.originalFileName}
                      {resume.active === false ? " (Inactive)" : ""}
                    </option>
                  ))}
                </select>

                <button
                  className="candidate-primary-btn"
                  onClick={() => handleApply(job.id)}
                  disabled={applyingJobId === job.id}
                >
                  {applyingJobId === job.id ? "Applying..." : "Apply Now"}
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </>
  );

  const renderApplications = () => (
    <section className="candidate-panel">
      <div className="candidate-section-heading">
        <div>
          <h1>My Applications</h1>
          <p>Track the status of all your job applications.</p>
        </div>

        <button className="candidate-secondary-btn" onClick={loadDashboard}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {applications.length === 0 ? (
        <div className="candidate-empty">
          <ClipboardList size={35} />
          <p>No applications submitted yet.</p>

          <button
            className="candidate-primary-btn"
            onClick={() => handleNavigation("jobs")}
          >
            Find Jobs
          </button>
        </div>
      ) : (
        <div className="candidate-table-wrap">
          <table className="candidate-table">
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Department</th>
                <th>Location</th>
                <th>Employment Type</th>
                <th>Applied On</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {applications.map((application) => (
                <tr key={application.applicationId}>
                  <td>
                    <strong>{application.jobTitle}</strong>
                  </td>
                  <td>{application.department}</td>
                  <td>{application.location}</td>
                  <td>{application.employmentType}</td>
                  <td>{formatDate(application.appliedAt)}</td>
                  <td>
                    <span
                      className={`candidate-status ${getStatusClass(
                        application.applicationStatus
                      )}`}
                    >
                      {getStatusIcon(application.applicationStatus)}
                      {application.applicationStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );

  const renderResumes = () => (
    <section className="candidate-panel">
      <div className="candidate-section-heading">
        <div>
          <h1>My Resume</h1>
          <p>Upload and manage your resumes for job applications.</p>
        </div>
      </div>

      <div className="candidate-resume-upload">
        <div className="candidate-resume-upload-icon">
          <Upload size={27} />
        </div>

        <div>
          <h3>Upload Your Resume</h3>
          <p>Select your resume in PDF format.</p>

          <input
            type="file"
            accept="application/pdf,.pdf"
            onChange={(event) =>
              setResumeFile(event.target.files[0] || null)
            }
          />

          {resumeFile && (
            <p className="candidate-selected-file">
              Selected: {resumeFile.name}
            </p>
          )}
        </div>

        <button
          className="candidate-primary-btn"
          onClick={handleResumeUpload}
          disabled={uploadingResume}
        >
          {uploadingResume ? "Uploading..." : "Upload Resume"}
        </button>
      </div>

      <div className="candidate-panel-heading candidate-resume-heading">
        <h2>Uploaded Resumes ({resumes.length})</h2>
        <button onClick={loadResumes}>Refresh</button>
      </div>

      {resumes.length === 0 ? (
        <div className="candidate-empty">
          <FileText size={35} />
          <p>You haven't uploaded any resumes yet.</p>
        </div>
      ) : (
        <div className="candidate-resume-list">
          {resumes.map((resume) => (
            <div className="candidate-resume-card" key={resume.id}>
              <div className="candidate-resume-file-icon">
                <FileText size={24} />
              </div>

              <div className="candidate-resume-info">
                <h3>{resume.originalFileName}</h3>

                <p>
                  {(resume.fileSize / 1024).toFixed(1)} KB
                  {" · "}Uploaded {formatDate(resume.uploadedAt)}
                  {" · "}Version {resume.version}
                </p>

                <span
                  className={
                    resume.active ? "resume-active" : "resume-inactive"
                  }
                >
                  {resume.active ? "Active" : "Inactive"}
                </span>
              </div>

              <div className="candidate-resume-actions">
                <button
                  type="button"
                  className="candidate-download-btn"
                  onClick={() =>
                    handleResumeDownload(
                      resume.id,
                      resume.originalFileName
                    )
                  }
                >
                  <Download size={17} /> Download
                </button>

                <button
                  type="button"
                  className="candidate-delete-btn"
                  onClick={() =>
                    handleResumeDelete(
                      resume.id,
                      resume.originalFileName
                    )
                  }
                  disabled={deletingResumeId === resume.id}
                >
                  <Trash2 size={17} />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );

  if (loading) {
    return (
      <div className="candidate-loading">
        <div className="candidate-loader"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="candidate-loading">
        <p>{String(error)}</p>
        <button className="candidate-primary-btn" onClick={loadDashboard}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="candidate-dashboard">
      {sidebarOpen && (
        <div
          className="candidate-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`candidate-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="candidate-brand">
          <div className="candidate-brand-icon">
            <BriefcaseBusiness size={23} />
          </div>

          <div>
            <h2>HR Portal</h2>
            <span>Candidate Workspace</span>
          </div>

          <button
            className="candidate-close-sidebar"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={21} />
          </button>
        </div>

        <div className="candidate-menu-label">MENU</div>

        <nav className="candidate-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`candidate-nav-item ${
                  activeTab === item.id ? "active" : ""
                }`}
                onClick={() => handleNavigation(item.id)}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="candidate-sidebar-bottom">
          <div className="candidate-sidebar-user">
            {profilePhoto ? (
              <img src={profilePhoto} alt="Profile" />
            ) : (
              <div className="candidate-sidebar-avatar">
                <UserRound size={20} />
              </div>
            )}

            <div>
              <strong>{profile?.fullName}</strong>
              <span>Candidate</span>
            </div>
          </div>

          <button className="candidate-logout-btn" onClick={handleLogout}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      <main className="candidate-main">
        <header className="candidate-topbar">
          <button
            className="candidate-menu-toggle"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={22} />
          </button>

          <div className="candidate-breadcrumb">
            <span>Candidate</span>
            <span>/</span>
            <strong>
              {menuItems.find((item) => item.id === activeTab)?.label}
            </strong>
          </div>

          <div className="candidate-topbar-user">
            <div>
              <strong>{profile?.fullName}</strong>
              <span>Candidate</span>
            </div>

            {profilePhoto ? (
              <img src={profilePhoto} alt="Profile" />
            ) : (
              <div className="candidate-topbar-avatar">
                <UserRound size={19} />
              </div>
            )}
          </div>
        </header>

        <div className="candidate-page-content">
          {error && (
            <div className="candidate-alert error">
              {String(error)}
              <button onClick={() => setError("")}>
                <X size={16} />
              </button>
            </div>
          )}

          {success && (
            <div className="candidate-alert success">
              {success}
              <button onClick={() => setSuccess("")}>
                <X size={16} />
              </button>
            </div>
          )}

          {activeTab === "overview" && renderOverview()}
          {activeTab === "profile" && renderProfile()}
          {activeTab === "jobs" && renderJobs()}
          {activeTab === "applications" && renderApplications()}
          {activeTab === "resumes" && renderResumes()}
        </div>
      </main>

      {/* Custom Resume Delete Confirmation Modal */}
      {resumeToDelete && (
        <div
          className="candidate-delete-overlay"
          onClick={() => {
            if (deletingResumeId === null) {
              setResumeToDelete(null);
            }
          }}
        >
          <div
            className="candidate-delete-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="candidate-delete-close"
              onClick={() => setResumeToDelete(null)}
              disabled={deletingResumeId !== null}
              aria-label="Close delete confirmation"
            >
              <X size={20} />
            </button>

            <div className="candidate-delete-icon">
              <Trash2 size={27} />
            </div>

            <h2>Delete Resume?</h2>

            <p className="candidate-delete-description">
              Are you sure you want to delete this resume from your profile?
            </p>

            <div className="candidate-delete-file">
              <FileText size={21} />
              <span>{resumeToDelete.name}</span>
            </div>

            <p className="candidate-delete-warning">
              This resume will no longer appear in your resume list.
              Existing job applications will remain unaffected.
            </p>

            <div className="candidate-delete-modal-actions">
              <button
                type="button"
                className="candidate-delete-cancel"
                onClick={() => setResumeToDelete(null)}
                disabled={deletingResumeId !== null}
              >
                Cancel
              </button>

              <button
                type="button"
                className="candidate-delete-confirm"
                onClick={confirmResumeDelete}
                disabled={deletingResumeId !== null}
              >
                <Trash2 size={16} />
                {deletingResumeId !== null ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Profile Photo Crop Editor */}
      {cropImage && (
        <div className="candidate-crop-overlay">
          <div className="candidate-crop-modal">
            <div className="candidate-crop-header">
              <div>
                <h2>Adjust Profile Photo</h2>
                <p>Drag the photo to reposition it.</p>
              </div>

              <button
                type="button"
                className="candidate-crop-close"
                onClick={closeCropEditor}
                disabled={savingCrop}
              >
                <X size={21} />
              </button>
            </div>

            <div className="candidate-crop-body">
              <div
                className={`candidate-crop-canvas-wrap ${
                  isDragging ? "dragging" : ""
                }`}
                onMouseDown={handleCropMouseDown}
                onMouseMove={handleCropMouseMove}
                onMouseUp={handleCropMouseUp}
                onMouseLeave={handleCropMouseUp}
                onTouchStart={handleCropTouchStart}
                onTouchMove={handleCropTouchMove}
                onTouchEnd={handleCropTouchEnd}
              >
                <canvas
                  ref={cropCanvasRef}
                  className="candidate-crop-canvas"
                />
                <div className="candidate-crop-guide" />
              </div>

              <p className="candidate-crop-hint">
                Move your photo inside the square to adjust the crop.
              </p>

              <div className="candidate-crop-zoom">
                <ZoomOut size={19} />

                <input
                  type="range"
                  min="1"
                  max="3"
                  step="0.05"
                  value={cropZoom}
                  onChange={(event) =>
                    setCropZoom(Number(event.target.value))
                  }
                />

                <ZoomIn size={19} />
              </div>

              <div className="candidate-crop-zoom-label">
                Zoom: {Math.round(cropZoom * 100)}%
              </div>

              <button
                type="button"
                className="candidate-crop-reset"
                onClick={resetCrop}
                disabled={savingCrop}
              >
                <RotateCcw size={16} /> Reset Position
              </button>
            </div>

            <div className="candidate-crop-footer">
              <button
                type="button"
                className="candidate-crop-cancel"
                onClick={closeCropEditor}
                disabled={savingCrop}
              >
                Cancel
              </button>

              <button
                type="button"
                className="candidate-crop-save"
                onClick={saveCroppedPhoto}
                disabled={savingCrop}
              >
                {savingCrop ? "Saving Photo..." : "Save Photo"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CandidateDashboard;
