
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  BriefcaseBusiness,
  MapPin,
  CalendarDays,
  Users,
  Pencil,
  XCircle,
  X,
  ChevronDown,
  IndianRupee,
  Filter,
} from "lucide-react";

import api from "../services/api";
import "./Jobs.css";

const initialForm = {
  jobTitle: "",
  department: "",
  description: "",
  location: "",
  minSalary: "",
  maxSalary: "",
  employmentType: "Full Time",
  vacancies: "1",
  applicationDeadline: "",
  experienceRequired: "",
  requiredSkills: [],
};

const employmentTypes = [
  "Full Time",
  "Part Time",
  "Internship",
  "Contract",
  "Remote",
];

function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showForm, setShowForm] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [skillInput, setSkillInput] = useState("");

  const loadJobs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/jobs/my-jobs");
      setJobs(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Jobs loading error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load jobs. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openAddForm = () => {
    setEditingJob(null);
    setForm(initialForm);
    setSkillInput("");
    setShowForm(true);
  };

  const openEditForm = (job) => {
    setEditingJob(job);

    setForm({
      jobTitle: job.jobTitle || "",
      department: job.department || "",
      description: job.description || "",
      location: job.location || "",
      minSalary: job.minSalary ?? "",
      maxSalary: job.maxSalary ?? "",
      employmentType: job.employmentType || "Full Time",
      vacancies: job.vacancies ?? "1",
      applicationDeadline: job.applicationDeadline || "",
      experienceRequired: job.experienceRequired || "",
      requiredSkills: Array.isArray(job.requiredSkills)
        ? job.requiredSkills
        : [],
    });

    setSkillInput("");
    setShowForm(true);
  };

  const addSkill = () => {
    const skill = skillInput.trim();

    if (
      skill &&
      !form.requiredSkills.some(
        (item) => item.toLowerCase() === skill.toLowerCase()
      )
    ) {
      setForm((previous) => ({
        ...previous,
        requiredSkills: [...previous.requiredSkills, skill],
      }));
    }

    setSkillInput("");
  };

  const removeSkill = (skillToRemove) => {
    setForm((previous) => ({
      ...previous,
      requiredSkills: previous.requiredSkills.filter(
        (skill) => skill !== skillToRemove
      ),
    }));
  };

  const handleSkillKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addSkill();
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.jobTitle.trim()) {
      alert("Please enter a job title.");
      return;
    }

    if (!form.applicationDeadline) {
      alert("Please select an application deadline.");
      return;
    }

    const minSalary = form.minSalary === ""
      ? null
      : Number(form.minSalary);

    const maxSalary = form.maxSalary === ""
      ? null
      : Number(form.maxSalary);

    if (
      minSalary !== null &&
      maxSalary !== null &&
      minSalary > maxSalary
    ) {
      alert("Minimum salary cannot exceed maximum salary.");
      return;
    }

    const payload = {
      ...form,
      jobTitle: form.jobTitle.trim(),
      minSalary,
      maxSalary,
      vacancies: form.vacancies === ""
        ? null
        : Number(form.vacancies),
      requiredSkills: form.requiredSkills,
    };

    try {
      setSaving(true);

      if (editingJob) {
        await api.put(`/jobs/${editingJob.id}`, payload);
        alert("Job updated successfully.");
      } else {
        await api.post("/jobs", payload);
        alert("Job posted successfully.");
      }

      setShowForm(false);
      setEditingJob(null);
      setForm(initialForm);

      await loadJobs();
    } catch (err) {
      console.error("Job save error:", err);

      alert(
        err.response?.data?.message ||
        err.response?.data ||
        "Unable to save job. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCloseJob = async (job) => {
    const confirmed = window.confirm(
      `Are you sure you want to close "${job.jobTitle}"?`
    );

    if (!confirmed) return;

    try {
      await api.patch(`/jobs/${job.id}/close`);
      alert("Job closed successfully.");
      await loadJobs();
    } catch (err) {
      console.error("Close job error:", err);

      alert(
        err.response?.data?.message ||
        err.response?.data ||
        "Unable to close this job."
      );
    }
  };

  const filteredJobs = jobs.filter((job) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (job.jobTitle || "").toLowerCase().includes(searchText) ||
      (job.department || "").toLowerCase().includes(searchText) ||
      (job.location || "").toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "ALL" ||
      (job.status || "").toUpperCase() === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const openCount = jobs.filter(
    (job) => job.status?.toUpperCase() === "OPEN"
  ).length;

  const closedCount = jobs.filter(
    (job) => job.status?.toUpperCase() === "CLOSED"
  ).length;

  const formatSalary = (min, max) => {
    if (min == null && max == null) return "Not specified";

    const format = (value) =>
      `₹${Number(value).toLocaleString("en-IN")}`;

    if (min != null && max != null) {
      return `${format(min)} - ${format(max)}`;
    }

    return min != null
      ? `${format(min)} onwards`
      : `Up to ${format(max)}`;
  };

  if (loading) {
    return (
      <div className="jobs-loading">
        <div className="jobs-spinner"></div>
        <p>Loading jobs...</p>
      </div>
    );
  }

  return (
    <div className="jobs-page">
      <div className="jobs-page-header">
        <div>
          <h1>Job Management</h1>
          <p>Create, manage and track your job openings.</p>
        </div>

        <button className="jobs-primary-btn" onClick={openAddForm}>
          <Plus size={18} />
          Post New Job
        </button>
      </div>

      {error && (
        <div className="jobs-error">
          <span>{error}</span>
          <button onClick={loadJobs}>Retry</button>
        </div>
      )}

      <div className="jobs-stats">
        <div className="jobs-stat-card">
          <div className="jobs-stat-icon blue">
            <BriefcaseBusiness size={22} />
          </div>
          <div>
            <span>Total Jobs</span>
            <h2>{jobs.length}</h2>
          </div>
        </div>

        <div className="jobs-stat-card">
          <div className="jobs-stat-icon green">
            <BriefcaseBusiness size={22} />
          </div>
          <div>
            <span>Open Jobs</span>
            <h2>{openCount}</h2>
          </div>
        </div>

        <div className="jobs-stat-card">
          <div className="jobs-stat-icon orange">
            <XCircle size={22} />
          </div>
          <div>
            <span>Closed Jobs</span>
            <h2>{closedCount}</h2>
          </div>
        </div>
      </div>

      <div className="jobs-toolbar">
        <div className="jobs-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search by title, department or location..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="jobs-filter">
          <Filter size={17} />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="ALL">All Status</option>
            <option value="OPEN">Open</option>
            <option value="CLOSED">Closed</option>
          </select>
          <ChevronDown size={15} />
        </div>
      </div>

      <div className="jobs-list-heading">
        <h2>My Job Postings</h2>
        <span>{filteredJobs.length} jobs found</span>
      </div>

      {filteredJobs.length === 0 ? (
        <div className="jobs-empty">
          <BriefcaseBusiness size={42} />
          <h3>No jobs found</h3>
          <p>
            {jobs.length === 0
              ? "You haven't posted any jobs yet. Create your first job opening."
              : "Try changing your search or status filter."}
          </p>

          {jobs.length === 0 && (
            <button className="jobs-primary-btn" onClick={openAddForm}>
              <Plus size={17} />
              Post Your First Job
            </button>
          )}
        </div>
      ) : (
        <div className="jobs-grid">
          {filteredJobs.map((job) => (
            <article className="jobs-card" key={job.id}>
              <div className="jobs-card-top">
                <div className="jobs-card-icon">
                  <BriefcaseBusiness size={22} />
                </div>

                <span
                  className={`jobs-status ${
                    job.status?.toLowerCase() === "open"
                      ? "open"
                      : "closed"
                  }`}
                >
                  {job.status || "Unknown"}
                </span>
              </div>

              <h3>{job.jobTitle}</h3>
              <p className="jobs-department">{job.department || "Department not specified"}</p>

              <div className="jobs-card-details">
                <span>
                  <MapPin size={16} />
                  {job.location || "Location not specified"}
                </span>

                <span>
                  <Users size={16} />
                  {job.vacancies ?? "—"} Vacancies
                </span>

                <span>
                  <IndianRupee size={16} />
                  {formatSalary(job.minSalary, job.maxSalary)}
                </span>

                <span>
                  <CalendarDays size={16} />
                  Deadline: {job.applicationDeadline || "—"}
                </span>
              </div>

              {job.employmentType && (
                <span className="jobs-type">{job.employmentType}</span>
              )}

              {Array.isArray(job.requiredSkills) &&
                job.requiredSkills.length > 0 && (
                  <div className="jobs-skills">
                    {job.requiredSkills.map((skill) => (
                      <span key={skill}>{skill}</span>
                    ))}
                  </div>
                )}

              <div className="jobs-card-actions">
                <button
                  className="jobs-edit-btn"
                  onClick={() => openEditForm(job)}
                  disabled={job.status?.toUpperCase() !== "OPEN"}
                  title={
                    job.status?.toUpperCase() !== "OPEN"
                      ? "Closed jobs cannot be edited"
                      : "Edit job"
                  }
                >
                  <Pencil size={16} />
                  Edit
                </button>

                {job.status?.toUpperCase() === "OPEN" && (
                  <button
                    className="jobs-close-btn"
                    onClick={() => handleCloseJob(job)}
                  >
                    <XCircle size={16} />
                    Close Job
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {showForm && (
        <div
          className="jobs-modal-overlay"
          onClick={() => !saving && setShowForm(false)}
        >
          <div
            className="jobs-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="jobs-modal-header">
              <div>
                <h2>{editingJob ? "Edit Job" : "Post New Job"}</h2>
                <p>
                  {editingJob
                    ? "Update the job posting details."
                    : "Fill in the details to create a new job opening."}
                </p>
              </div>

              <button
                className="jobs-modal-close"
                type="button"
                onClick={() => setShowForm(false)}
                disabled={saving}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="jobs-form-grid">
                <label>
                  Job Title *
                  <input
                    name="jobTitle"
                    value={form.jobTitle}
                    onChange={handleChange}
                    placeholder="e.g. Java Developer"
                    required
                  />
                </label>

                <label>
                  Department
                  <input
                    name="department"
                    value={form.department}
                    onChange={handleChange}
                    placeholder="e.g. Engineering"
                  />
                </label>

                <label>
                  Location
                  <input
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="e.g. Mumbai"
                  />
                </label>

                <label>
                  Employment Type
                  <select
                    name="employmentType"
                    value={form.employmentType}
                    onChange={handleChange}
                  >
                    {employmentTypes.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Minimum Salary (₹)
                  <input
                    type="number"
                    name="minSalary"
                    min="0"
                    value={form.minSalary}
                    onChange={handleChange}
                    placeholder="e.g. 300000"
                  />
                </label>

                <label>
                  Maximum Salary (₹)
                  <input
                    type="number"
                    name="maxSalary"
                    min="0"
                    value={form.maxSalary}
                    onChange={handleChange}
                    placeholder="e.g. 500000"
                  />
                </label>

                <label>
                  Number of Vacancies
                  <input
                    type="number"
                    name="vacancies"
                    min="1"
                    value={form.vacancies}
                    onChange={handleChange}
                  />
                </label>

                <label>
                  Experience Required
                  <input
                    name="experienceRequired"
                    value={form.experienceRequired}
                    onChange={handleChange}
                    placeholder="e.g. Fresher / 1-2 years"
                  />
                </label>

                <label>
                  Application Deadline *
                  <input
                    type="date"
                    name="applicationDeadline"
                    min={new Date().toISOString().split("T")[0]}
                    value={form.applicationDeadline}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label className="jobs-full-width">
                  Job Description
                  <textarea
                    name="description"
                    rows="5"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe the role, responsibilities and qualifications..."
                  />
                </label>

                <div className="jobs-full-width">
                  <label className="jobs-skill-label">
                    Required Skills
                  </label>

                  <div className="jobs-skill-input">
                    <input
                      value={skillInput}
                      onChange={(event) => setSkillInput(event.target.value)}
                      onKeyDown={handleSkillKeyDown}
                      placeholder="Enter a skill and press Enter"
                    />
                    <button type="button" onClick={addSkill}>
                      Add
                    </button>
                  </div>

                  <div className="jobs-selected-skills">
                    {form.requiredSkills.map((skill) => (
                      <span key={skill}>
                        {skill}
                        <button
                          type="button"
                          onClick={() => removeSkill(skill)}
                        >
                          <X size={13} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="jobs-modal-footer">
                <button
                  type="button"
                  className="jobs-cancel-btn"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="jobs-primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingJob
                      ? "Update Job"
                      : "Publish Job"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Jobs;
