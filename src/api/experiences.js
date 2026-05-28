import { authRequest } from './client.js';

export function listExperiences(size = 100) {
  return authRequest(`/api/experiences?size=${size}`);
}

export function getExperience(id) {
  return authRequest(`/api/experiences/${id}`);
}

export function createExperience(body) {
  return authRequest('/api/experiences', { method: 'POST', body: JSON.stringify(body) });
}

export function updateExperience(id, body) {
  return authRequest(`/api/experiences/${id}`, { method: 'PUT', body: JSON.stringify(body) });
}

export function deleteExperience(id) {
  return authRequest(`/api/experiences/${id}`, { method: 'DELETE' });
}
