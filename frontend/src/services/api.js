import axiosInstance from './axiosInstance';

export const authAPI = {
  register: (payload) => axiosInstance.post('/auth/register', payload),
  login: (payload) => axiosInstance.post('/auth/login', payload),
  me: () => axiosInstance.get('/auth/me'),
  forgotPassword: (payload) => axiosInstance.post('/auth/forgot-password', payload),
  resetPassword: (token, payload) => axiosInstance.post(`/auth/reset-password/${token}`, payload),
  updateAvatar: (formData) =>
    axiosInstance.patch('/auth/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

export const candidateAPI = {
  getProfile: () => axiosInstance.get('/candidates/profile'),
  updateProfile: (payload) => axiosInstance.put('/candidates/profile', payload),
  uploadResume: (formData) =>
    axiosInstance.post('/candidates/resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  toggleSavedJob: (jobId) => axiosInstance.post(`/candidates/saved-jobs/${jobId}`),
  getSavedJobs: () => axiosInstance.get('/candidates/saved-jobs'),
};

export const companyAPI = {
  create: (formData) =>
    axiosInstance.post('/companies', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getMy: () => axiosInstance.get('/companies/my'),
  update: (id, formData) =>
    axiosInstance.put(`/companies/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getPublic: (id) => axiosInstance.get(`/companies/${id}`),
};

export const jobAPI = {
  list: (params) => axiosInstance.get('/jobs', { params }),
  getById: (id) => axiosInstance.get(`/jobs/${id}`),
  getMyRecruiterJobs: () => axiosInstance.get('/jobs/recruiter/my'),
  create: (payload) => axiosInstance.post('/jobs', payload),
  update: (id, payload) => axiosInstance.put(`/jobs/${id}`, payload),
  remove: (id) => axiosInstance.delete(`/jobs/${id}`),
};

export const applicationAPI = {
  apply: (formData) =>
    axiosInstance.post('/applications', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getMy: () => axiosInstance.get('/applications/my'),
  getByJob: (jobId, params) => axiosInstance.get(`/applications/job/${jobId}`, { params }),
  updateStatus: (id, payload) => axiosInstance.patch(`/applications/${id}/status`, payload),
  addNote: (id, payload) => axiosInstance.post(`/applications/${id}/notes`, payload),
  downloadOfferLetter: (id) =>
    axiosInstance.get(`/applications/${id}/offer-letter`, { responseType: 'blob' }),
};

export const interviewAPI = {
  schedule: (payload) => axiosInstance.post('/interviews', payload),
  getMy: () => axiosInstance.get('/interviews/my'),
  update: (id, payload) => axiosInstance.patch(`/interviews/${id}`, payload),
};

export const feedbackAPI = {
  submit: (payload) => axiosInstance.post('/feedback', payload),
  getByApplication: (appId) => axiosInstance.get(`/feedback/application/${appId}`),
};

export const notificationAPI = {
  list: (params) => axiosInstance.get('/notifications', { params }),
  markRead: (id) => axiosInstance.patch(`/notifications/${id}/read`),
  markAllRead: () => axiosInstance.patch('/notifications/read-all'),
};

export const reportAPI = {
  create: (payload) => axiosInstance.post('/reports', payload),
};

export const adminAPI = {
  getAnalytics: () => axiosInstance.get('/admin/analytics'),
  getCompanies: (params) => axiosInstance.get('/admin/companies', { params }),
  verifyCompany: (id, payload) => axiosInstance.patch(`/admin/companies/${id}/verify`, payload),
  getUsers: (params) => axiosInstance.get('/admin/users', { params }),
  toggleUserStatus: (id, payload) => axiosInstance.patch(`/admin/users/${id}/status`, payload),
  getReports: (params) => axiosInstance.get('/admin/reports', { params }),
  resolveReport: (id, payload) => axiosInstance.patch(`/admin/reports/${id}`, payload),
};
