import axios from 'axios';

const rawBase = import.meta.env.VITE_API_BASE_URL || '';
const baseURL = rawBase
  ? (rawBase.endsWith('/api') ? rawBase : `${rawBase.replace(/\/+$/, '')}/api`)
  : '/api';

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Inject auth token from localStorage if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pranav_admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Response interceptor to handle session expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      if (window.location.pathname.startsWith('/admin') && window.location.pathname !== '/admin/login') {
        localStorage.removeItem('pranav_admin_token');
        localStorage.removeItem('pranav_admin_user');
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(error);
  }
);

// Public API endpoints
export const getProfile = () => api.get('/profile');
export const getExperiences = () => api.get('/experiences');
export const getProjects = (params) => api.get('/projects', { params });
export const getProjectBySlug = (slug) => api.get(`/projects/${slug}`);
export const getSkills = () => api.get('/skills');
export const getCertifications = () => api.get('/certifications');
export const getSocials = () => api.get('/socials');
export const getActiveResume = () => api.get('/resume');
export const getSettings = () => api.get('/settings');
export const sendMessage = (data) => api.post('/contact', data);
export const getTerminalContext = () => api.get('/terminal/context');
export const askAIChat = (prompt) => api.post('/ai/chat', { prompt });

// Admin Auth endpoints
export const loginAdmin = (credentials) => api.post('/auth/login', credentials);
export const getMe = () => api.get('/auth/me');
export const changePassword = (data) => api.put('/auth/change-password', data);
export const devUnlock = () => api.post('/auth/dev-unlock');

// Admin Resource endpoints
export const updateProfile = (data) => api.put('/profile', data);

export const createExperience = (data) => api.post('/experiences', data);
export const updateExperience = (id, data) => api.put(`/experiences/${id}`, data);
export const deleteExperience = (id) => api.delete(`/experiences/${id}`);
export const reorderExperiences = (items) => api.put('/experiences/reorder', { items });

export const createProject = (data) => api.post('/projects', data);
export const updateProject = (id, data) => api.put(`/projects/${id}`, data);
export const deleteProject = (id) => api.delete(`/projects/${id}`);
export const reorderProjects = (items) => api.put('/projects/reorder', { items });

export const createSkill = (data) => api.post('/skills', data);
export const updateSkill = (id, data) => api.put(`/skills/${id}`, data);
export const deleteSkill = (id) => api.delete(`/skills/${id}`);
export const reorderSkills = (items) => api.put('/skills/reorder', { items });

export const createCertification = (data) => api.post('/certifications', data);
export const updateCertification = (id, data) => api.put(`/certifications/${id}`, data);
export const deleteCertification = (id) => api.delete(`/certifications/${id}`);
export const reorderCertifications = (items) => api.put('/certifications/reorder', { items });

export const createSocial = (data) => api.post('/socials', data);
export const updateSocial = (id, data) => api.put(`/socials/${id}`, data);
export const deleteSocial = (id) => api.delete(`/socials/${id}`);
export const reorderSocials = (items) => api.put('/socials/reorder', { items });

export const setResume = (data) => api.post('/resume', data);
export const getAllResumes = () => api.get('/resume/all');

export const updateSettings = (data) => api.put('/settings', data);

export const getMessages = () => api.get('/contact');
export const toggleMessageRead = (id) => api.put(`/contact/${id}/read`);
export const deleteMessage = (id) => api.delete(`/contact/${id}`);

// Custom Terminal Commands endpoints
export const getCustomCommands = () => api.get('/commands');
export const getAdminCommands = () => api.get('/commands/admin');
export const createCustomCommand = (data) => api.post('/commands', data);
export const updateCustomCommand = (id, data) => api.put(`/commands/${id}`, data);
export const deleteCustomCommand = (id) => api.delete(`/commands/${id}`);

export const uploadFile = (file, folder = 'general') => {
  const formData = new FormData();
  formData.append('file', file);
  if (folder) {
    formData.append('folder', folder);
  }
  return api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export default api;
