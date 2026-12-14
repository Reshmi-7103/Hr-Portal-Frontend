
import api from "./api";

// Fetches all pending HR registration applications.
export const getPendingHrApplications = async () => {
  const response = await api.get("/admin/hr-applications/pending");
  return response.data;
};

// Approves an HR registration application.
export const approveHrApplication = async (id) => {
  const response = await api.patch(`/admin/hr-applications/${id}/approve`);
  return response.data;
};

// Rejects an HR registration application.
export const rejectHrApplication = async (id) => {
  const response = await api.patch(`/admin/hr-applications/${id}/reject`);
  return response.data;
};

// Deletes an HR registration application.
export const deleteHrApplication = async (id) => {
  const response = await api.delete(`/admin/hr-applications/${id}`);
  return response.data;
};

// Fetches HR statistics from the backend.
export const getHrStatistics = async () => {
  const response = await api.get("/admin/hr-applications/statistics");
  return response.data;
};

// Fetches all HR accounts for Super Admin management.
export const getAllHrAccounts = async () => {
  const response = await api.get("/admin/hr-applications/all");
  return response.data;
};

// Deactivates an approved HR account.
export const deactivateHrAccount = async (id) => {
  const response = await api.patch(
    `/admin/hr-applications/${id}/deactivate`
  );
  return response.data;
};

// Reactivates a deactivated HR account.
export const reactivateHrAccount = async (id) => {
  const response = await api.patch(
    `/admin/hr-applications/${id}/reactivate`
  );
  return response.data;
};
