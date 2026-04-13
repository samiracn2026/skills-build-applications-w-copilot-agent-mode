import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Users
export const getUsers = () => api.get('/users/');
export const getUser = (id) => api.get(`/users/${id}/`);
export const createUser = (data) => api.post('/users/', data);
export const loginUser = (data) => api.post('/users/login/', data);
export const getUserStats = (id) => api.get(`/users/${id}/stats/`);
export const getHealthTips = (id) => api.get(`/users/${id}/health_tips/`);

// Profiles
export const updateProfile = (id, data) => api.patch(`/profiles/${id}/`, data);

// Activities
export const getActivities = (params) => api.get('/activities/', { params });
export const createActivity = (data) => api.post('/activities/', data);
export const deleteActivity = (id) => api.delete(`/activities/${id}/`);

// Teams
export const getTeams = () => api.get('/teams/');
export const createTeam = (data) => api.post('/teams/', data);
export const joinTeam = (teamId, userId) => api.post(`/teams/${teamId}/join/`, { user_id: userId });
export const leaveTeam = (teamId, userId) => api.post(`/teams/${teamId}/leave/`, { user_id: userId });

// Leaderboard
export const getLeaderboard = (params) => api.get('/leaderboard/', { params });
export const getCurrentWeekLeaderboard = () => api.get('/leaderboard/current_week/');

export default api;
