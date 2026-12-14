
import { useEffect, useMemo, useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  Edit,
  UserX,
  X,
  IndianRupee,
  Mail,
  Phone,
  Building2,
  CalendarDays,
  BriefcaseBusiness,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";

import api from "../services/api";
import "./Employees.css";

const emptyForm = {
  employeeCode: "",
  name: "",
  email: "",
  phone: "",
  department: "",
  designation: "",
  dateOfJoining: "",
  salary: "",
};

const PAGE_SIZE = 8;

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortDirection, setSortDirection] = useState("asc");
  const [currentPage, setCurrentPage] = useState(1);

  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const loadEmployees = async () => {
    try {
      setLoading(true);
      setError("");

      const [activeResponse, inactiveResponse] = await Promise.all([
        api.get("/employees"),
        api.get("/employees/filter/status", {
          params: { status: "INACTIVE" },
        }),
      ]);

      const activeEmployees = Array.isArray(activeResponse.data)
        ? activeResponse.data
        : [];

      const inactiveEmployees = Array.isArray(inactiveResponse.data)
        ? inactiveResponse.data
        : [];

      setEmployees([...activeEmployees, ...inactiveEmployees]);
    } catch (err) {
      console.error("Employee loading error:", err);
      setError(
        err.response?.data?.message ||
          (typeof err.response?.data === "string"
            ? err.response.data
            : "Unable to load employees. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  const departments = useMemo(() => {
    return [
      ...new Set(
        employees
          .map((employee) => employee.department)
          .filter(Boolean)
      ),
    ].sort();
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    let result = [...employees];

    const keyword = search.trim().toLowerCase();

    if (keyword) {
      result = result.filter((employee) =>
        [
          employee.name,
          employee.employeeCode,
          employee.email,
          employee.department,
          employee.designation,
        ].some((value) => value?.toLowerCase().includes(keyword))
      );
    }

    if (departmentFilter !== "ALL") {
      result = result.filter(
        (employee) => employee.department === departmentFilter
      );
    }

    if (statusFilter !== "ALL") {
      result = result.filter(
        (employee) => employee.status === statusFilter
      );
    }

    result.sort((a, b) => {
      const comparison = (a.name || "").localeCompare(b.name || "");
      return sortDirection === "asc" ? comparison : -comparison;
    });

    return result;
  }, [
    employees,
    search,
    departmentFilter,
    statusFilter,
    sortDirection,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredEmployees.length / PAGE_SIZE)
  );

  const visibleEmployees = filteredEmployees.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, departmentFilter, statusFilter]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const formatSalary = (salary) => {
    if (salary === null || salary === undefined || salary === "") {
      return "—";
    }

    return Number(salary).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });
  };

  const getErrorMessage = (err, fallback) => {
    const data = err.response?.data;

    if (typeof data === "string") return data;
    if (data?.message) return data.message;

    return err.message || fallback;
  };

  const openAddModal = () => {
    setEditingEmployee(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const openEditModal = (employee) => {
    setEditingEmployee(employee);

    setForm({
      employeeCode: employee.employeeCode || "",
      name: employee.name || "",
      email: employee.email || "",
      phone: employee.phone || "",
      department: employee.department || "",
      designation: employee.designation || "",
      dateOfJoining: employee.dateOfJoining || "",
      salary: employee.salary ?? "",
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingEmployee(null);
    setForm(emptyForm);
    setError("");
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (
      !form.employeeCode.trim() ||
      !form.name.trim() ||
      !form.email.trim() ||
      !form.dateOfJoining
    ) {
      setError(
        "Employee Code, Name, Email and Date of Joining are required."
      );
      return;
    }

    if (
      form.salary !== "" &&
      (!Number.isFinite(Number(form.salary)) || Number(form.salary) < 0)
    ) {
      setError("Please enter a valid non-negative salary.");
      return;
    }

    const payload = {
      employeeCode: form.employeeCode.trim(),
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      department: form.department.trim(),
      designation: form.designation.trim(),
      dateOfJoining: form.dateOfJoining,
      salary: form.salary === "" ? null : Number(form.salary),
      profilePhotoUrl: editingEmployee?.profilePhotoUrl || null,
    };

    try {
      setSaving(true);

      if (editingEmployee) {
        await api.put(
          `/employees/${editingEmployee.id}`,
          payload
        );
        setSuccess("Employee details updated successfully.");
      } else {
        await api.post("/employees", payload);
        setSuccess("Employee added successfully.");
      }

      setShowModal(false);
      setEditingEmployee(null);
      setForm(emptyForm);

      await loadEmployees();
    } catch (err) {
      console.error("Employee save error:", err);
      setError(
        getErrorMessage(err, "Unable to save employee details.")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (employee) => {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate ${employee.name}?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await api.delete(`/employees/${employee.id}`);

      setSuccess(`${employee.name} has been deactivated.`);
      await loadEmployees();
    } catch (err) {
      console.error("Employee deactivation error:", err);
      setError(
        getErrorMessage(err, "Unable to deactivate employee.")
      );
    }
  };

  const activeCount = employees.filter(
    (employee) => employee.status === "ACTIVE"
  ).length;

  const inactiveCount = employees.filter(
    (employee) => employee.status === "INACTIVE"
  ).length;

  return (
    <div className="employees-page">
      <div className="employees-heading">
        <div>
          <h1>Employee Management</h1>
          <p>Manage employee records, departments and salary details.</p>
        </div>

        <button
          className="employee-add-button"
          onClick={openAddModal}
        >
          <UserPlus size={18} />
          Add Employee
        </button>
      </div>

      {error && !showModal && (
        <div className="employee-alert error">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="employee-alert success">
          <span>{success}</span>
          <button onClick={() => setSuccess("")}>
            <X size={17} />
          </button>
        </div>
      )}

      <div className="employee-stats">
        <div className="employee-stat-card">
          <div className="employee-stat-icon blue">
            <Users size={22} />
          </div>
          <div>
            <span>Total Employees</span>
            <h2>{employees.length}</h2>
          </div>
        </div>

        <div className="employee-stat-card">
          <div className="employee-stat-icon green">
            <BriefcaseBusiness size={22} />
          </div>
          <div>
            <span>Active Employees</span>
            <h2>{activeCount}</h2>
          </div>
        </div>

        <div className="employee-stat-card">
          <div className="employee-stat-icon orange">
            <UserX size={22} />
          </div>
          <div>
            <span>Inactive Employees</span>
            <h2>{inactiveCount}</h2>
          </div>
        </div>
      </div>

      <section className="employee-list-card">
        <div className="employee-list-heading">
          <div>
            <h2>All Employees</h2>
            <p>View and manage your company's employees.</p>
          </div>

          <button
            className="employee-refresh-button"
            onClick={loadEmployees}
            disabled={loading}
            title="Refresh employees"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        <div className="employee-toolbar">
          <div className="employee-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search name, code, email..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            {search && (
              <button onClick={() => setSearch("")} title="Clear search">
                <X size={16} />
              </button>
            )}
          </div>

          <select
            value={departmentFilter}
            onChange={(event) =>
              setDepartmentFilter(event.target.value)
            }
          >
            <option value="ALL">All Departments</option>
            {departments.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="ALL">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>

          <button
            className="employee-sort-button"
            onClick={() =>
              setSortDirection((previous) =>
                previous === "asc" ? "desc" : "asc"
              )
            }
            title="Sort by employee name"
          >
            Name {sortDirection === "asc" ? "↑" : "↓"}
          </button>
        </div>

        {loading ? (
          <div className="employee-loading">
            <div className="employee-spinner"></div>
            <p>Loading employees...</p>
          </div>
        ) : visibleEmployees.length === 0 ? (
          <div className="employee-empty">
            <Users size={38} />
            <h3>No employees found</h3>
            <p>
              {employees.length === 0
                ? "Start by adding your first employee."
                : "Try changing your search or filters."}
            </p>
            {employees.length === 0 && (
              <button onClick={openAddModal}>
                <UserPlus size={17} />
                Add Employee
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="employee-table-wrapper">
              <table className="employee-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Employee Code</th>
                    <th>Department</th>
                    <th>Designation</th>
                    <th>Joining Date</th>
                    <th>Salary</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {visibleEmployees.map((employee) => (
                    <tr key={employee.id}>
                      <td>
                        <div className="employee-name-cell">
                          <div className="employee-initial-avatar">
                            {employee.name
                              ?.split(" ")
                              .map((part) => part[0])
                              .join("")
                              .slice(0, 2)
                              .toUpperCase() || "E"}
                          </div>

                          <div>
                            <strong>{employee.name}</strong>
                            <span>{employee.email}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="employee-code">
                          {employee.employeeCode}
                        </span>
                      </td>

                      <td>{employee.department || "—"}</td>
                      <td>{employee.designation || "—"}</td>
                      <td>{employee.dateOfJoining || "—"}</td>

                      <td>
                        <strong className="employee-salary">
                          {formatSalary(employee.salary)}
                        </strong>
                      </td>

                      <td>
                        <span
                          className={`employee-status ${
                            employee.status === "ACTIVE"
                              ? "active"
                              : "inactive"
                          }`}
                        >
                          {employee.status}
                        </span>
                      </td>

                      <td>
                        <div className="employee-row-actions">
                          <button
                            className="employee-edit-action"
                            onClick={() => openEditModal(employee)}
                            disabled={employee.status !== "ACTIVE"}
                            title="Edit employee"
                          >
                            <Edit size={16} />
                          </button>

                          <button
                            className="employee-deactivate-action"
                            onClick={() => handleDeactivate(employee)}
                            disabled={employee.status !== "ACTIVE"}
                            title="Deactivate employee"
                          >
                            <UserX size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="employee-pagination">
              <span>
                Showing{" "}
                {(currentPage - 1) * PAGE_SIZE + 1}–
                {Math.min(
                  currentPage * PAGE_SIZE,
                  filteredEmployees.length
                )}{" "}
                of {filteredEmployees.length} employees
              </span>

              <div>
                <button
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                  disabled={currentPage === 1}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                </button>

                <span>
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  onClick={() =>
                    setCurrentPage((page) =>
                      Math.min(totalPages, page + 1)
                    )
                  }
                  disabled={currentPage === totalPages}
                  aria-label="Next page"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {showModal && (
        <div className="employee-modal-overlay">
          <div className="employee-modal">
            <div className="employee-modal-header">
              <div>
                <h2>
                  {editingEmployee ? "Edit Employee" : "Add New Employee"}
                </h2>
                <p>
                  {editingEmployee
                    ? "Update employee information and salary."
                    : "Enter the employee's details to create an account."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="employee-modal-close"
              >
                <X size={20} />
              </button>
            </div>

            {error && (
              <div className="employee-alert error">
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="employee-form-grid">
                <label>
                  Employee Code *
                  <input
                    name="employeeCode"
                    value={form.employeeCode}
                    onChange={handleInputChange}
                    placeholder="e.g. EMP001"
                    required
                  />
                </label>

                <label>
                  Full Name *
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleInputChange}
                    placeholder="Employee full name"
                    required
                  />
                </label>

                <label>
                  Official Email *
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleInputChange}
                    placeholder="employee@company.com"
                    required
                  />
                </label>

                <label>
                  Phone Number
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleInputChange}
                    placeholder="Phone number"
                  />
                </label>

                <label>
                  Department
                  <input
                    name="department"
                    value={form.department}
                    onChange={handleInputChange}
                    placeholder="e.g. Engineering"
                  />
                </label>

                <label>
                  Designation
                  <input
                    name="designation"
                    value={form.designation}
                    onChange={handleInputChange}
                    placeholder="e.g. Software Engineer"
                  />
                </label>

                <label>
                  Date of Joining *
                  <input
                    type="date"
                    name="dateOfJoining"
                    value={form.dateOfJoining}
                    onChange={handleInputChange}
                    required
                  />
                </label>

                <label>
                  Monthly Salary (₹)
                  <div className="employee-salary-input">
                    <IndianRupee size={17} />
                    <input
                      type="number"
                      name="salary"
                      value={form.salary}
                      onChange={handleInputChange}
                      placeholder="Enter salary"
                      min="0"
                      step="0.01"
                    />
                  </div>
                </label>
              </div>

              <div className="employee-form-note">
                <Mail size={16} />
                <span>
                  Employee activation will use the employee code and
                  official email entered above.
                </span>
              </div>

              <div className="employee-modal-actions">
                <button
                  type="button"
                  className="employee-cancel-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="employee-save-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingEmployee
                      ? "Save Changes"
                      : "Add Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Employees;
